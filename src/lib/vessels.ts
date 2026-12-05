/**
 * Live Vessel Radar data: one shared store fed by up to three sources.
 *
 * - OpenWaters AIS WebSocket (zoom ≥ 4.5, bounding-box limited)
 * - Digitraffic Marine: the Finnish Transport Infrastructure Agency's open AIS
 *   feed for the Baltic. Real positions, a minute or so behind.
 * - A simulated fleet on the great shipping lanes, so the radar is never empty.
 *   Simulated ships are always labelled as such.
 */

import type { Map as MLMap, PointLike } from 'maplibre-gl'
import { fetchWithTimeout } from './net'

export type VesselSource = 'openwaters' | 'digitraffic' | 'simulated'

export interface Vessel {
  id: string
  mmsi?: number
  name: string
  lat: number
  lon: number
  /** Speed over ground, knots. */
  sog?: number
  /** Course over ground, degrees true. */
  cog?: number
  heading?: number
  navStatus?: string
  shipType?: string
  destination?: string
  source: VesselSource
  /** Time of the fix, ms since epoch. */
  time: number
}

// ---- store ------------------------------------------------------------------

const bySource: Record<VesselSource, Map<string, Vessel>> = {
  openwaters: new Map(),
  digitraffic: new Map(),
  simulated: new Map(),
}
const listeners = new Set<() => void>()
let version = 0
let snapshot: Vessel[] = []

function emit() {
  version++
  // Real fixes win over a simulated ship of the same id (there are none today, but keep it safe).
  snapshot = [...bySource.simulated.values(), ...bySource.digitraffic.values(), ...bySource.openwaters.values()]
  for (const l of listeners) l()
}

export const vesselStore = {
  replace(source: VesselSource, list: Vessel[]) {
    const m = bySource[source]
    m.clear()
    for (const v of list) m.set(v.id, v)
    emit()
  },
  upsert(source: VesselSource, list: Vessel[]) {
    const m = bySource[source]
    for (const v of list) m.set(v.id, { ...m.get(v.id), ...v })
    emit()
  },
  clear(source?: VesselSource) {
    for (const s of source ? [source] : (Object.keys(bySource) as VesselSource[])) bySource[s].clear()
    emit()
  },
  all: () => snapshot,
  get(id: string): Vessel | undefined {
    return bySource.openwaters.get(id) ?? bySource.digitraffic.get(id) ?? bySource.simulated.get(id)
  },
  count: (source: VesselSource) => bySource[source].size,
  version: () => version,
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => void listeners.delete(fn)
  },
}

// ---- AIS vocabulary -------------------------------------------------------------

const NAV_STATUS = [
  'Under way using engine',
  'At anchor',
  'Not under command',
  'Restricted manoeuvrability',
  'Constrained by draught',
  'Moored',
  'Aground',
  'Engaged in fishing',
  'Under way sailing',
]
export const navStatusText = (code: number | undefined) =>
  code === undefined || code < 0 ? undefined : (NAV_STATUS[code] ?? undefined)

export function shipTypeText(code: number | undefined): string | undefined {
  if (code === undefined || code <= 0) return undefined
  if (code === 30) return 'Fishing vessel'
  if (code === 31 || code === 32 || code === 52) return 'Tug'
  if (code === 35) return 'Military vessel'
  if (code === 36) return 'Sailing vessel'
  if (code === 37) return 'Pleasure craft'
  if (code >= 40 && code < 50) return 'High-speed craft'
  if (code === 50) return 'Pilot vessel'
  if (code === 51) return 'Search & rescue'
  if (code >= 60 && code < 70) return 'Passenger ship'
  if (code >= 70 && code < 80) return 'Cargo ship'
  if (code >= 80 && code < 90) return 'Tanker'
  return undefined
}

/** AIS uses 102.3 kn, 360° and 511° as “not available”. */
const clean = (v: unknown, max: number): number | undefined =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < max ? v : undefined

// ---- Digitraffic -------------------------------------------------------------------

const DIGITRAFFIC = 'https://meri.digitraffic.fi/api/ais/v1'
let digitrafficMeta: Promise<Map<number, { name?: string; destination?: string; shipType?: number }>> | null = null

interface DigitrafficFeature {
  mmsi: number
  geometry: { coordinates: [number, number] }
  properties: { sog?: number; cog?: number; heading?: number; navStat?: number; timestampExternal?: number }
}

function loadDigitrafficMeta() {
  digitrafficMeta ??= fetchWithTimeout(`${DIGITRAFFIC}/vessels`, { timeout: 20_000 })
    .then((r) => (r.ok ? r.json() : []))
    .then((list: { mmsi: number; name?: string; destination?: string; shipType?: number }[]) => {
      const m = new Map<number, { name?: string; destination?: string; shipType?: number }>()
      for (const v of Array.isArray(list) ? list : []) m.set(v.mmsi, v)
      return m
    })
    .catch(() => {
      digitrafficMeta = null // try the vessel list again on the next poll
      return new Map()
    })
  return digitrafficMeta
}

/** Vessels heard in the last 30 minutes around Finland and the northern Baltic. */
export async function fetchDigitraffic(signal?: AbortSignal): Promise<Vessel[]> {
  const from = Date.now() - 30 * 60 * 1000
  const [res, meta] = await Promise.all([fetchWithTimeout(`${DIGITRAFFIC}/locations?from=${from}`, { signal, timeout: 15_000 }), loadDigitrafficMeta()])
  if (!res.ok) throw new Error(`Digitraffic ${res.status}`)
  const json = (await res.json()) as { features?: DigitrafficFeature[] }
  const out: Vessel[] = []
  for (const f of json.features ?? []) {
    const [lon, lat] = f.geometry?.coordinates ?? []
    if (typeof lat !== 'number' || typeof lon !== 'number') continue
    const p = f.properties ?? {}
    const m = meta.get(f.mmsi)
    out.push({
      id: `mmsi:${f.mmsi}`,
      mmsi: f.mmsi,
      name: m?.name?.trim() || `MMSI ${f.mmsi}`,
      lat,
      lon,
      sog: clean(p.sog, 102.3),
      cog: clean(p.cog, 360),
      heading: clean(p.heading, 360),
      navStatus: navStatusText(p.navStat),
      shipType: shipTypeText(m?.shipType),
      destination: m?.destination?.trim() || undefined,
      source: 'digitraffic',
      time: p.timestampExternal ?? Date.now(),
    })
  }
  return out
}

// ---- OpenWaters ---------------------------------------------------------------------

/**
 * Reads one AIS message in whichever common JSON shape it arrives:
 * flat ({ mmsi, lat, lon, sog, … }), nested ({ MetaData, Message.PositionReport })
 * or GeoJSON-like ({ geometry.coordinates, properties }).
 */
export function parseAisMessage(raw: unknown): Vessel[] {
  if (Array.isArray(raw)) return raw.flatMap(parseAisMessage)
  if (!raw || typeof raw !== 'object') return []
  const r = raw as Record<string, unknown>
  if (Array.isArray(r.features)) return (r.features as unknown[]).flatMap(parseAisMessage)
  if (Array.isArray(r.vessels)) return (r.vessels as unknown[]).flatMap(parseAisMessage)
  if (Array.isArray(r.data)) return (r.data as unknown[]).flatMap(parseAisMessage)

  const meta = (r.MetaData ?? r.meta ?? {}) as Record<string, unknown>
  const msg = (r.Message ?? {}) as Record<string, Record<string, unknown>>
  const report = msg.PositionReport ?? msg.StandardClassBPositionReport ?? msg.ExtendedClassBPositionReport ?? {}
  const props = (r.properties ?? {}) as Record<string, unknown>
  const coords = (r.geometry as { coordinates?: [number, number] } | undefined)?.coordinates

  const num = (...vals: unknown[]) => vals.map((v) => (typeof v === 'string' ? Number(v) : v)).find((v) => typeof v === 'number' && Number.isFinite(v)) as number | undefined
  const str = (...vals: unknown[]) => vals.find((v) => typeof v === 'string' && v.trim()) as string | undefined

  const mmsi = num(r.mmsi, r.MMSI, meta.MMSI, meta.mmsi, props.mmsi, report.UserID)
  const lat = num(r.lat, r.latitude, meta.latitude, meta.Latitude, report.Latitude, props.lat, coords?.[1])
  const lon = num(r.lon, r.lng, r.longitude, meta.longitude, meta.Longitude, report.Longitude, props.lon, coords?.[0])
  if (mmsi === undefined || lat === undefined || lon === undefined || Math.abs(lat) > 90 || Math.abs(lon) > 180) return []
  const status = num(r.navStatus, r.nav_status, report.NavigationalStatus, props.navStat)
  const type = num(r.shipType, r.ship_type, props.shipType)
  return [
    {
      id: `mmsi:${mmsi}`,
      mmsi,
      name: str(r.name, r.shipName, r.ship_name, meta.ShipName, props.name)?.trim() || `MMSI ${mmsi}`,
      lat,
      lon,
      sog: clean(num(r.sog, r.speed, report.Sog, props.sog), 102.3),
      cog: clean(num(r.cog, r.course, report.Cog, props.cog), 360),
      heading: clean(num(r.heading, r.trueHeading, report.TrueHeading, props.heading), 360),
      navStatus: navStatusText(status),
      shipType: shipTypeText(type) ?? str(r.type),
      destination: str(r.destination, props.destination),
      source: 'openwaters',
      time: Date.now(),
    },
  ]
}

// ---- simulated fleet ---------------------------------------------------------------

/**
 * Principal shipping lanes as open-water courses ([lon, lat]; longitudes may run
 * past 180° so the Pacific crossing stays continuous).
 */
const LANES: { name: string; kind: string; ships: number; path: [number, number][] }[] = [
  {
    name: 'Asia–Europe via Suez',
    kind: 'Container ship',
    ships: 14,
    path: [
      [103.8, 1.2], [97, 5.6], [88, 6], [80, 5.6], [70, 9], [60, 13], [51, 12.6], [43.4, 12.6], [41, 15],
      [38, 21], [34.6, 27.5], [32.6, 29.8], [32.35, 31.3], [26, 33.6], [20, 35.2], [12, 37.4], [5, 37.6],
      [-5.6, 35.95], [-9.6, 37.5], [-9.7, 43.2], [-6, 48.2], [-1.5, 50], [2, 51.2], [3.9, 52],
    ],
  },
  {
    name: 'North Atlantic',
    kind: 'Container ship',
    ships: 8,
    path: [[-5.5, 49.4], [-15, 48.4], [-30, 46.8], [-45, 43.6], [-58, 41.6], [-68, 40.4], [-73.8, 40.4]],
  },
  {
    name: 'Transpacific',
    kind: 'Container ship',
    ships: 10,
    path: [[121.9, 30.9], [130, 31.5], [141, 35.2], [155, 39.5], [170, 44], [185, 46], [200, 45], [215, 42.5], [228, 38.5], [238, 35], [241.7, 33.7]],
  },
  {
    name: 'Panama to New York',
    kind: 'Bulk carrier',
    ships: 5,
    path: [[-79.9, 9.4], [-77, 13], [-74.2, 18.5], [-73.4, 21.3], [-74.8, 25.5], [-75.6, 31], [-74.6, 35.6], [-73.9, 40.2]],
  },
  {
    name: 'Cape of Good Hope',
    kind: 'Tanker',
    ships: 8,
    path: [
      [103.8, 1.2], [92, -4], [75, -12], [58, -22], [42, -32], [28, -36.2], [19, -36], [15.3, -30], [10, -18],
      [3, -5], [-6, 2.5], [-19, 12], [-20.5, 22], [-15, 31], [-11, 36], [-6, 36],
    ],
  },
  {
    name: 'East Asia coastal',
    kind: 'Container ship',
    ships: 7,
    path: [[103.8, 1.2], [107.5, 6], [112, 12], [115.5, 18], [118.5, 21.6], [122, 25.4], [123, 29], [126.5, 31.4], [129.2, 31.4], [134, 32.6], [139.7, 34.7]],
  },
  {
    name: 'Gulf of Mexico to Atlantic',
    kind: 'Tanker',
    ships: 5,
    path: [[-94.5, 28.9], [-89.5, 28.3], [-85, 25.2], [-81.8, 24.2], [-79.7, 25.6], [-79.6, 29.5], [-77, 33], [-74.6, 35.8], [-73.9, 40.2]],
  },
]

const NM_PER_DEG = 60
const toRad = (d: number) => (d * Math.PI) / 180
const toDeg = (r: number) => (r * 180) / Math.PI

function legNm(a: [number, number], b: [number, number]) {
  const dLat = b[1] - a[1]
  const dLon = (b[0] - a[0]) * Math.cos(toRad((a[1] + b[1]) / 2))
  return Math.hypot(dLat, dLon) * NM_PER_DEG
}

const PREPARED = LANES.map((lane) => {
  const cum = [0]
  for (let i = 1; i < lane.path.length; i++) cum.push(cum[i - 1] + legNm(lane.path[i - 1], lane.path[i]))
  return { ...lane, cum, length: cum[cum.length - 1] }
})

// A deterministic generator: the same fleet on every visit.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}

const SIM_SHIPS = (() => {
  const rand = rng(1857)
  const ships: { id: string; name: string; lane: number; speed: number; phase: number; reverse: boolean; lateral: number }[] = []
  let n = 1
  PREPARED.forEach((lane, li) => {
    for (let i = 0; i < lane.ships; i++, n++) {
      ships.push({
        id: `sim:${n}`,
        name: `Simulated vessel ${String(n).padStart(2, '0')}`,
        lane: li,
        speed: 11 + rand() * 9,
        phase: rand() * lane.length,
        reverse: i % 2 === 1,
        lateral: (rand() - 0.5) * 0.5,
      })
    }
  })
  return ships
})()

/** Positions of the simulated fleet at a moment in time. */
export function simulatedFleet(now = Date.now()): Vessel[] {
  const hours = now / 3_600_000
  return SIM_SHIPS.map((s) => {
    const lane = PREPARED[s.lane]
    let d = (s.phase + s.speed * hours) % lane.length
    if (s.reverse) d = lane.length - d
    let i = 1
    while (i < lane.cum.length - 1 && lane.cum[i] < d) i++
    const a = lane.path[i - 1]
    const b = lane.path[i]
    const t = (d - lane.cum[i - 1]) / (lane.cum[i] - lane.cum[i - 1] || 1)
    // Ships keep to the starboard side of the lane centreline.
    const lat = a[1] + (b[1] - a[1]) * t + (s.reverse ? -1 : 1) * s.lateral * 0.3
    let lon = a[0] + (b[0] - a[0]) * t
    const dir = s.reverse ? [a, b].reverse() : [a, b]
    const course = (toDeg(Math.atan2((dir[1][0] - dir[0][0]) * Math.cos(toRad(lat)), dir[1][1] - dir[0][1])) + 360) % 360
    lon = ((((lon + 180) % 360) + 360) % 360) - 180
    return {
      id: s.id,
      name: s.name,
      lat,
      lon,
      sog: Math.round(s.speed * 10) / 10,
      cog: Math.round(course),
      heading: Math.round(course),
      navStatus: 'Under way using engine',
      shipType: lane.kind,
      destination: `${lane.name} lane`,
      source: 'simulated' as const,
      time: now,
    }
  })
}

// ---- hit testing ------------------------------------------------------------------

export const SHIP_LAYER = 'live-ships'

/** The ship nearest a screen point (within a finger-sized box), if any. */
export function shipAt(map: MLMap, point: { x: number; y: number }): Vessel | undefined {
  if (!map.getLayer(SHIP_LAYER)) return undefined
  const r = 12
  const box: [PointLike, PointLike] = [
    [point.x - r, point.y - r],
    [point.x + r, point.y + r],
  ]
  const f = map.queryRenderedFeatures(box, { layers: [SHIP_LAYER] })[0]
  const id = f?.properties?.id as string | undefined
  return id ? vesselStore.get(id) : undefined
}
