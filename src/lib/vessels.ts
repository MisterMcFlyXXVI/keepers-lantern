/**
 * Live Vessel Radar data: one shared store fed only by genuine AIS feeds.
 *
 * - An AIS WebSocket for the area in view: OpenWaters (with or without a
 *   token) or AISStream.io (with the reader's own key). Ships it reports are
 *   kept in memory for 15 minutes after their last message, so a region stays
 *   populated and searchable while the reader pans about it.
 * - Digitraffic Marine: the Finnish Transport Infrastructure Agency's open AIS
 *   feed for the Baltic and northern Europe. Real positions, a minute or so behind.
 *
 * Every vessel in the store is a real AIS transmission; nothing is invented.
 */

import type { Map as MLMap, PointLike } from 'maplibre-gl'
import { fetchWithTimeout } from './net'

export type VesselSource = 'openwaters' | 'aisstream' | 'digitraffic'

export const VESSEL_SOURCES: VesselSource[] = ['openwaters', 'aisstream', 'digitraffic']

/** How long a streamed ship stays on the radar after its last message. */
export const STREAM_CACHE_MS = 15 * 60_000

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
  callSign?: string
  imo?: number
  source: VesselSource
  /** Time of the fix, ms since epoch. */
  time: number
  /** When this browser last heard of it, ms since epoch (for the stream cache). */
  heard?: number
  /** Set by the parser on a static-data message (AIS types 5 and 24): names the ship, never moves it. */
  staticOnly?: boolean
}

// ---- store ------------------------------------------------------------------

const bySource: Record<VesselSource, Map<string, Vessel>> = {
  openwaters: new Map(),
  aisstream: new Map(),
  digitraffic: new Map(),
}

/** Each real vessel's recent fixes ([lon, lat]), oldest first: the wake drawn behind a followed ship. */
const trails = new Map<string, [number, number][]>()
const TRAIL_MAX = 80

function remember(v: Vessel) {
  let t = trails.get(v.id)
  if (!t) {
    // Keep the memory bounded on a busy stream: forget the oldest wakes first.
    if (trails.size > 20_000) trails.delete(trails.keys().next().value!)
    trails.set(v.id, (t = []))
  }
  const last = t[t.length - 1]
  if (last && Math.abs(last[0] - v.lon) < 1e-4 && Math.abs(last[1] - v.lat) < 1e-4) return
  t.push([v.lon, v.lat])
  if (t.length > TRAIL_MAX) t.shift()
}

/** Drops keys whose value is undefined, so a partial message never erases what is known. */
function defined<T extends object>(o: T): Partial<T> {
  const out: Partial<T> = {}
  for (const [k, v] of Object.entries(o)) if (v !== undefined) (out as Record<string, unknown>)[k] = v
  return out
}
const listeners = new Set<() => void>()
let version = 0
let snapshot: Vessel[] = []

function emit() {
  version++
  // One entry per ship: a stream fix (fresher) wins over the Digitraffic copy of the same MMSI.
  const byId = new Map<string, Vessel>()
  for (const s of ['digitraffic', 'openwaters', 'aisstream'] as const) for (const v of bySource[s].values()) byId.set(v.id, v)
  snapshot = [...byId.values()]
  for (const l of listeners) l()
}

export const vesselStore = {
  replace(source: VesselSource, list: Vessel[]) {
    const m = bySource[source]
    m.clear()
    for (const v of list) {
      m.set(v.id, v)
      remember(v)
    }
    emit()
  },
  upsert(source: VesselSource, list: Vessel[]) {
    const m = bySource[source]
    const now = Date.now()
    for (const v of list) {
      const old = m.get(v.id)
      const { staticOnly, ...fix } = v
      // A static-data message names the ship but may not move it: its position, fix time
      // and "last heard" stay those of the last position report.
      const next: Vessel = !old
        ? { ...fix, heard: now }
        : staticOnly
          ? { ...old, ...defined(fix), lat: old.lat, lon: old.lon, time: old.time, heard: old.heard }
          : ({ ...old, ...defined(fix), heard: now } as Vessel)
      if (old && next.name.startsWith('MMSI ') && !old.name.startsWith('MMSI ')) next.name = old.name
      m.set(v.id, next)
      if (!staticOnly || !old) remember(next)
    }
    emit()
  },
  /** Forgets a source's ships not heard from for `maxAgeMs`; returns how many went. */
  prune(source: VesselSource, maxAgeMs: number, now = Date.now()): number {
    const m = bySource[source]
    let n = 0
    for (const [id, v] of m) {
      if (now - (v.heard ?? v.time) > maxAgeMs) {
        m.delete(id)
        n++
      }
    }
    if (n) emit()
    return n
  },
  clear(source?: VesselSource) {
    for (const s of source ? [source] : VESSEL_SOURCES) bySource[s].clear()
    if (!source) trails.clear()
    emit()
  },
  all: () => snapshot,
  get(id: string): Vessel | undefined {
    return bySource.aisstream.get(id) ?? bySource.openwaters.get(id) ?? bySource.digitraffic.get(id)
  },
  count: (source: VesselSource) => bySource[source].size,
  /** How many distinct ships the store holds (a ship in two feeds counts once). */
  total: () => snapshot.length,
  /** A vessel's recent fixes as [lon, lat], oldest first. */
  trail(id: string): [number, number][] {
    return trails.get(id) ?? []
  },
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
  'Reserved (dangerous goods, HSC)',
  'Reserved (dangerous goods, WIG)',
  'Power-driven vessel towing astern',
  'Power-driven vessel pushing ahead or towing alongside',
  'Reserved for future use',
  'AIS-SART, MOB or EPIRB active',
  // 15 is "not defined", the default: shown as nothing.
]
export const navStatusText = (code: number | undefined) =>
  code === undefined || code < 0 ? undefined : (NAV_STATUS[code] ?? undefined)

export function shipTypeText(code: number | undefined): string | undefined {
  if (code === undefined || code <= 0) return undefined
  if (code === 30) return 'Fishing vessel'
  if (code === 31 || code === 32 || code === 52) return 'Tug'
  if (code === 33) return 'Dredging or underwater operations'
  if (code === 34) return 'Diving operations'
  if (code === 35) return 'Military vessel'
  if (code === 36) return 'Sailing vessel'
  if (code === 37) return 'Pleasure craft'
  if (code >= 40 && code < 50) return 'High-speed craft'
  if (code === 50) return 'Pilot vessel'
  if (code === 51) return 'Search & rescue'
  if (code === 53) return 'Port tender'
  if (code === 54) return 'Anti-pollution vessel'
  if (code === 55) return 'Law enforcement'
  if (code === 56 || code === 57) return 'Local vessel'
  if (code === 58) return 'Medical transport'
  if (code === 59) return 'Noncombatant ship'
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
/** Digitraffic asks every client to name itself in this header (it is allowed by their CORS rules). */
const DIGITRAFFIC_HEADERS = { 'Digitraffic-User': 'KeepersLantern/1.0' }
let digitrafficMeta: Promise<Map<number, { name?: string; destination?: string; shipType?: number }>> | null = null

interface DigitrafficFeature {
  mmsi: number
  geometry: { coordinates: [number, number] }
  properties: { sog?: number; cog?: number; heading?: number; navStat?: number; timestampExternal?: number }
}

function loadDigitrafficMeta() {
  digitrafficMeta ??= fetchWithTimeout(`${DIGITRAFFIC}/vessels`, { timeout: 20_000, headers: DIGITRAFFIC_HEADERS })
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
  const [res, meta] = await Promise.all([fetchWithTimeout(`${DIGITRAFFIC}/locations?from=${from}`, { signal, timeout: 15_000, headers: DIGITRAFFIC_HEADERS }), loadDigitrafficMeta()])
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
export function parseAisMessage(raw: unknown, source: 'openwaters' | 'aisstream' = 'openwaters'): Vessel[] {
  const again = (x: unknown) => parseAisMessage(x, source)
  if (Array.isArray(raw)) return raw.flatMap(again)
  if (!raw || typeof raw !== 'object') return []
  const r = raw as Record<string, unknown>
  if (Array.isArray(r.features)) return (r.features as unknown[]).flatMap(again)
  if (Array.isArray(r.vessels)) return (r.vessels as unknown[]).flatMap(again)
  if (Array.isArray(r.data)) return (r.data as unknown[]).flatMap(again)

  const meta = (r.MetaData ?? r.meta ?? {}) as Record<string, unknown>
  const msg = (r.Message ?? {}) as Record<string, Record<string, unknown>>
  const report = msg.PositionReport ?? msg.StandardClassBPositionReport ?? msg.ExtendedClassBPositionReport ?? {}
  // AISStream's static voyage data: name, destination and ship type.
  const stat = msg.ShipStaticData ?? msg.StaticDataReport ?? {}
  const statB = (stat.ReportA ?? {}) as Record<string, unknown>
  const statBType = (stat.ReportB ?? {}) as Record<string, unknown>
  const props = (r.properties ?? {}) as Record<string, unknown>
  const coords = (r.geometry as { coordinates?: [number, number] } | undefined)?.coordinates

  const num = (...vals: unknown[]) => vals.map((v) => (typeof v === 'string' ? Number(v) : v)).find((v) => typeof v === 'number' && Number.isFinite(v)) as number | undefined
  const str = (...vals: unknown[]) => vals.find((v) => typeof v === 'string' && v.trim()) as string | undefined

  const mmsi = num(r.mmsi, r.MMSI, meta.MMSI, meta.mmsi, props.mmsi, report.UserID, stat.UserID)
  const lat = num(r.lat, r.latitude, meta.latitude, meta.Latitude, report.Latitude, props.lat, coords?.[1])
  const lon = num(r.lon, r.lng, r.longitude, meta.longitude, meta.Longitude, report.Longitude, props.lon, coords?.[0])
  if (mmsi === undefined || lat === undefined || lon === undefined || Math.abs(lat) > 90 || Math.abs(lon) > 180) return []
  const status = num(r.navStatus, r.nav_status, report.NavigationalStatus, props.navStat)
  const type = num(r.shipType, r.ship_type, props.shipType, stat.Type, statBType.ShipType)
  const isStatic = !!(msg.ShipStaticData || msg.StaticDataReport)
  return [
    {
      id: `mmsi:${mmsi}`,
      mmsi,
      name: str(r.name, r.shipName, r.ship_name, meta.ShipName, props.name, stat.Name, statB.Name)?.trim() || `MMSI ${mmsi}`,
      lat,
      lon,
      // A static-data message carries no motion: leave speed and course as they were.
      sog: isStatic ? undefined : clean(num(r.sog, r.speed, report.Sog, props.sog), 102.3),
      cog: isStatic ? undefined : clean(num(r.cog, r.course, report.Cog, props.cog), 360),
      heading: isStatic ? undefined : clean(num(r.heading, r.trueHeading, report.TrueHeading, props.heading), 360),
      navStatus: navStatusText(status),
      shipType: shipTypeText(type) ?? str(r.type),
      destination: str(r.destination, props.destination, stat.Destination)?.replace(/@+$/, '').trim() || undefined,
      callSign: str(r.callSign, stat.CallSign, statBType.CallSign)?.trim() || undefined,
      imo: num(r.imo, stat.ImoNumber) || undefined,
      source,
      time: Date.now(),
      ...(isStatic ? { staticOnly: true } : {}),
    },
  ]
}

export type VesselCategory = 'cargo' | 'tanker' | 'passenger' | 'sailing' | 'research' | 'tug' | 'fishing' | 'other'

export const VESSEL_CATEGORY_LABEL: Record<VesselCategory, string> = {
  cargo: 'Cargo',
  tanker: 'Tanker',
  passenger: 'Passenger & Cruise',
  sailing: 'Sailing & Tall Ships',
  research: 'Research',
  tug: 'Tug',
  fishing: 'Fishing',
  other: 'Other',
}

/**
 * A vessel's broad class from its AIS ship type. AIS has no code for research
 * ships, so they are recognised from the name or type ("R/V", "Research").
 */
export function vesselCategory(v: Vessel): VesselCategory {
  const t = (v.shipType ?? '').toLowerCase()
  if (/\bresearch\b|survey/.test(t) || /^(r\/?v|rv)\s|research/i.test(v.name)) return 'research'
  if (/tanker/.test(t)) return 'tanker'
  if (/cargo|container|bulk/.test(t)) return 'cargo'
  if (/passenger|cruise|ferry/.test(t)) return 'passenger'
  if (/sailing/.test(t)) return 'sailing'
  if (/tug/.test(t)) return 'tug'
  if (/fishing/.test(t)) return 'fishing'
  return 'other'
}

const foldText = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/**
 * Vessels on the radar matching a query (name, MMSI, call sign, destination or
 * type words) and a class. Exact MMSI and name starts rank first.
 */
export function searchVessels(query: string, category: VesselCategory | 'all' = 'all', limit = 60, list: Vessel[] = vesselStore.all()): Vessel[] {
  const q = foldText(query.trim())
  const scored: [number, Vessel][] = []
  for (const v of list) {
    if (category !== 'all' && vesselCategory(v) !== category) continue
    if (!q) {
      scored.push([5, v])
      continue
    }
    const name = foldText(v.name)
    const mmsi = v.mmsi ? String(v.mmsi) : ''
    let s = -1
    if (mmsi && mmsi === q) s = 0
    else if (name === q) s = 1
    else if (name.startsWith(q)) s = 2
    else if (mmsi.startsWith(q)) s = 3
    else if (name.includes(q)) s = 4
    else {
      const hay = foldText(`${v.destination ?? ''} ${v.shipType ?? ''} ${v.callSign ?? ''} ${VESSEL_CATEGORY_LABEL[vesselCategory(v)]}`)
      if (q.split(/\s+/).every((w) => hay.includes(w))) s = 6
    }
    if (s >= 0) scored.push([s, v])
  }
  scored.sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name))
  return scored.slice(0, limit).map(([, v]) => v)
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
