import type { HistoricChart } from '../data/maps/historicCharts'
import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { MARITIME_CATEGORY_LABEL, MARITIME_LANDMARKS, findMaritime } from '../data/places/maritimeLandmarks'
import { LIVESTREAMS } from '../data/places/livestreams'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { THEMES, type ThemeMember } from '../data/places/thematicLinks'
import { AVIATION_STOPS, flightOf } from '../data/voyages/aviationRoutes'
import { TRADE_STOPS, tradeRouteOf } from '../data/voyages/tradeRoutes'
import { RIVER_STOPS, riverOf } from '../data/places/riverSystems'
import { STORM_ENTRIES, findStorm, stormPath } from '../data/wrecks/historicHurricanes'
import { isWaypoint } from '../lib/curves'
import type { OsmFeature } from '../lib/overpass'
import type { Vessel } from '../lib/vessels'
import { selectionKey, type Selection } from '../state'
import { landmarkSubtitle } from './globalNauticalLandmarks'

/**
 * The Spatial Crossover Engine: given any selected place, find every other atlas
 * entry within a radius (60 nautical miles by default) and any antique chart
 * whose footprint reaches it. Distances are great-circle (Haversine) on a
 * sphere of mean Earth radius.
 */

export const EARTH_RADIUS_NM = 3440.065
export const CROSSOVER_RADIUS_NM = 60

export interface GeoPoint {
  lat: number
  lon: number
}

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

export function haversineNm(a: GeoPoint, b: GeoPoint): number {
  const dφ = rad(b.lat - a.lat)
  const dλ = rad(b.lon - a.lon)
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dλ / 2) ** 2
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Initial great-circle bearing from a to b, degrees true. */
export function bearingDeg(a: GeoPoint, b: GeoPoint): number {
  const φ1 = rad(a.lat)
  const φ2 = rad(b.lat)
  const dλ = rad(b.lon - a.lon)
  const y = Math.sin(dλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(dλ)
  return (deg(Math.atan2(y, x)) + 360) % 360
}

export type CrossoverKind = 'lighthouse' | 'wreck' | 'pirate' | 'maritime' | 'waypoint' | 'stream' | 'ship' | 'landmark'

export interface Crossover {
  key: string
  kind: CrossoverKind
  selection: Selection
  title: string
  subtitle: string
  /** Where to fly: the item's own position (for a route, its nearest point). */
  lat: number
  lon: number
  distanceNm: number
  bearing: number
}

export type ChartFootprint = Pick<HistoricChart, 'id' | 'title' | 'subtitle' | 'source'> & {
  displayTitle?: string
  bounds?: [number, number, number, number]
}

export interface ChartCrossover {
  chart: ChartFootprint
  /** 0 when the place lies on the chart. */
  distanceNm: number
}

export interface CrossoverResult {
  items: Crossover[]
  charts: ChartCrossover[]
}

/** Position of any selection, using the live vessel list for ships. */
export function selectionPosition(s: Selection, vessels?: (id: string) => Vessel | undefined): GeoPoint | null {
  switch (s.kind) {
    case 'point':
      return { lat: s.lat, lon: s.lng }
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      return l ? { lat: l.lat, lon: l.lon } : null
    }
    case 'wreck': {
      const w = SHIPWRECKS.find((x) => x.id === s.id)
      return w ? { lat: w.lat, lon: w.lon } : null
    }
    case 'pirate': {
      const p = PIRATE_SITES.find((x) => x.id === s.id)
      return p ? { lat: p.lat, lon: p.lon } : null
    }
    case 'maritime': {
      const m = findMaritime(s.id)
      return m ? { lat: m.lat, lon: m.lon } : null
    }
    case 'waypoint': {
      const v = VOYAGES.find((x) => x.id === s.voyageId)
      const wp = v?.route.filter(isWaypoint)[s.index]
      return wp ? { lat: wp.lat, lon: wp.lon } : null
    }
    case 'stream': {
      const c = LIVESTREAMS.find((x) => x.id === s.id)
      return c ? { lat: c.lat, lon: c.lon } : null
    }
    case 'current':
      return { lat: s.lat, lon: s.lng }
    case 'ship': {
      const v = vessels?.(s.id)
      return v ? { lat: v.lat, lon: v.lon } : { lat: s.lat, lon: s.lng }
    }
    case 'osm':
    case 'aircraft':
    case 'campaign':
    case 'nation':
      return { lat: s.lat, lon: s.lng }
  }
}

/** Nearest point of a route, sampling each leg about every 10 nm. */
export function nearestOnPath(origin: GeoPoint, path: [number, number][]): { point: GeoPoint; nm: number } {
  let best = { point: { lon: path[0][0], lat: path[0][1] }, nm: Infinity }
  for (let i = 0; i < path.length; i++) {
    const a = path[i]
    const b = path[i + 1] ?? a
    const legNm = haversineNm({ lon: a[0], lat: a[1] }, { lon: b[0], lat: b[1] })
    const steps = Math.max(1, Math.ceil(legNm / 10))
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      const p = { lon: a[0] + (b[0] - a[0]) * t, lat: a[1] + (b[1] - a[1]) * t }
      const nm = haversineNm(origin, p)
      if (nm < best.nm) best = { point: p, nm }
    }
  }
  return best
}

/** Great-circle distance from a point to a [w, s, e, n] box: 0 inside. */
export function distanceToBoundsNm(p: GeoPoint, [w, s, e, n]: [number, number, number, number]): number {
  const lat = Math.min(n, Math.max(s, p.lat))
  const lon = Math.min(e, Math.max(w, p.lon))
  if (lat === p.lat && lon === p.lon) return 0
  return haversineNm(p, { lat, lon })
}

const KIND_ORDER: CrossoverKind[] = ['lighthouse', 'wreck', 'pirate', 'maritime', 'waypoint', 'landmark', 'stream', 'ship']
const PIRATE_KIND: Record<string, string> = {
  haven: 'Pirate haven',
  battle: 'Pirate battle',
  treasure: 'Pirate treasure',
  route: 'Sea route',
  justice: 'Trial & pardon',
}

interface Options {
  radiusNm?: number
  /** Selection to leave out (the one being read). */
  exclude?: Selection | null
  vessels?: Vessel[]
  charts?: ChartFootprint[]
  /** At most this many live ships, nearest first, so a busy port does not drown the rest. */
  maxShips?: number
  /** Lights and wrecks streamed from OpenStreetMap for the coast in view. */
  osmLighthouses?: OsmFeature[]
  osmWrecks?: OsmFeature[]
  /** Coastal forts, harbours, locks, lightships, reefs and straits. */
  osmLandmarks?: OsmFeature[]
}

export function findCrossovers(origin: GeoPoint, opts: Options = {}): CrossoverResult {
  const radius = opts.radiusNm ?? CROSSOVER_RADIUS_NM
  const skip = opts.exclude ? (selectionKey(opts.exclude) ?? (opts.exclude.kind === 'ship' ? `ship:${opts.exclude.id}` : null)) : null
  const items: Crossover[] = []

  const consider = (c: Omit<Crossover, 'distanceNm' | 'bearing'>) => {
    if (c.key === skip) return
    const distanceNm = haversineNm(origin, c)
    if (distanceNm > radius) return
    items.push({ ...c, distanceNm, bearing: bearingDeg(origin, c) })
  }

  for (const l of LIGHTHOUSES) {
    consider({ key: `lighthouse:${l.id}`, kind: 'lighthouse', selection: { kind: 'lighthouse', id: l.id }, title: l.name, subtitle: `Lighthouse · ${l.character ?? l.place}`, lat: l.lat, lon: l.lon })
  }
  for (const w of SHIPWRECKS) {
    consider({ key: `wreck:${w.id}`, kind: 'wreck', selection: { kind: 'wreck', id: w.id }, title: w.name, subtitle: `Shipwreck · ${w.date}`, lat: w.lat, lon: w.lon })
  }
  for (const p of PIRATE_SITES) {
    const key = `pirate:${p.id}`
    if (key === skip) continue
    // A route crosses over wherever any part of its course passes close by.
    const at = p.path ? nearestOnPath(origin, p.path).point : { lat: p.lat, lon: p.lon }
    consider({ key, kind: 'pirate', selection: { kind: 'pirate', id: p.id }, title: p.name, subtitle: `${PIRATE_KIND[p.kind] ?? 'Pirate history'} · ${p.era}`, ...at })
  }
  for (const m of MARITIME_LANDMARKS) {
    // Storms cross over along their whole track, below.
    if (m.category === 'hurricane') continue
    consider({ key: `maritime:${m.id}`, kind: 'maritime', selection: { kind: 'maritime', id: m.id }, title: m.name, subtitle: m.myth ? `Sea legend · ${m.myth.figures}` : `${MARITIME_CATEGORY_LABEL[m.category]} · ${m.date}`, lat: m.lat, lon: m.lon })
  }
  // Historic storms: a place near any part of a storm's track crosses over with it.
  for (const e of STORM_ENTRIES) {
    const key = `maritime:${e.id}`
    if (key === skip) continue
    const storm = findStorm(e.stormId)
    if (!storm) continue
    const near = nearestOnPath(origin, stormPath(storm))
    consider({ key, kind: 'maritime', selection: { kind: 'maritime', id: e.id }, title: e.name, subtitle: `Storm track passes · ${e.date}`, ...near.point })
  }
  for (const v of VOYAGES) {
    v.route.filter(isWaypoint).forEach((wp, i) => {
      consider({
        key: `waypoint:${v.id}:${i}`,
        kind: 'waypoint',
        selection: { kind: 'waypoint', voyageId: v.id, index: i },
        title: `${wp.name}`,
        subtitle: `${v.ship} · stop ${i + 1} · ${wp.date}`,
        lat: wp.lat,
        lon: wp.lon,
      })
    })
  }
  for (const c of LIVESTREAMS) {
    consider({ key: `stream:${c.id}`, kind: 'stream', selection: { kind: 'stream', id: c.id }, title: c.name, subtitle: `Livestream · ${c.provider}`, lat: c.lat, lon: c.lon })
  }

  const ships: Crossover[] = []
  for (const v of opts.vessels ?? []) {
    const key = `ship:${v.id}`
    if (key === skip) continue
    const distanceNm = haversineNm(origin, v)
    if (distanceNm > radius) continue
    const label = 'Live ship'
    ships.push({
      key,
      kind: 'ship',
      selection: { kind: 'ship', id: v.id, lng: v.lon, lat: v.lat },
      title: v.name,
      subtitle: `${label}${v.sog !== undefined ? ` · ${v.sog.toFixed(1)} kn` : ''}`,
      lat: v.lat,
      lon: v.lon,
      distanceNm,
      bearing: bearingDeg(origin, v),
    })
  }
  ships.sort((a, b) => a.distanceNm - b.distanceNm)
  items.push(...ships.slice(0, opts.maxShips ?? 6))

  // OpenStreetMap lights and wrecks: the nearest few of each, so a charted coast
  // does not bury the featured entries.
  const osm = (list: OsmFeature[] | undefined, layer: 'lighthouse' | 'wreck' | 'landmark', label: string, fallback: string, max = 8) => {
    const near: Crossover[] = []
    for (const f of list ?? []) {
      const key = `osm:${f.id}`
      if (key === skip) continue
      const distanceNm = haversineNm(origin, f)
      if (distanceNm > radius) continue
      near.push({
        key,
        kind: layer === 'landmark' ? 'landmark' : layer,
        selection: { kind: 'osm', layer, id: f.id, lng: f.lon, lat: f.lat, name: f.name, tags: f.tags },
        title: f.name ?? fallback,
        subtitle: layer === 'landmark' ? `${landmarkSubtitle(f.tags)} · OpenStreetMap` : label,
        lat: f.lat,
        lon: f.lon,
        distanceNm,
        bearing: bearingDeg(origin, f),
      })
    }
    near.sort((a, b) => a.distanceNm - b.distanceNm)
    items.push(...near.slice(0, max))
  }
  osm(opts.osmLighthouses, 'lighthouse', 'Lighthouse · OpenStreetMap', 'Unnamed light')
  osm(opts.osmWrecks, 'wreck', 'Charted wreck · OpenStreetMap', 'Unnamed wreck')
  osm(opts.osmLandmarks, 'landmark', 'Landmark · OpenStreetMap', 'Unnamed landmark', 6)

  items.sort((a, b) => a.distanceNm - b.distanceNm || KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind))

  const charts: ChartCrossover[] = []
  for (const chart of opts.charts ?? []) {
    if (!chart.bounds) continue
    const d = distanceToBoundsNm(origin, chart.bounds)
    if (d <= radius) charts.push({ chart, distanceNm: d })
  }
  charts.sort((a, b) => a.distanceNm - b.distanceNm)

  return { items, charts }
}

export interface ThematicCrossover extends Crossover {
  /** The shared story: a theme title, or the flight or route both stops belong to. */
  theme: string
}

/**
 * Thematic & Route Crossovers: entries linked by story rather than distance.
 * Hand-made themes (data/places/thematicLinks) plus the other stops of the same flight
 * or trade route. Ids that do not resolve are skipped; each entry is listed once.
 */
export function thematicCrossovers(selection: Selection, origin: GeoPoint | null): ThematicCrossover[] {
  const selfKey = selectionKey(selection) ?? ''
  const out: ThematicCrossover[] = []
  const seen = new Set<string>([selfKey])
  const push = (theme: string, c: Omit<Crossover, 'distanceNm' | 'bearing'>) => {
    const k = selectionKey(c.selection) ?? c.key
    if (seen.has(k)) return
    seen.add(k)
    const p = { lat: c.lat, lon: c.lon }
    out.push({ ...c, theme, distanceNm: origin ? haversineNm(origin, p) : 0, bearing: origin ? bearingDeg(origin, p) : 0 })
  }
  const isMember = (mem: ThemeMember) => {
    switch (mem.kind) {
      case 'voyage':
        return selection.kind === 'waypoint' && selection.voyageId === mem.id
      case 'maritime':
      case 'lighthouse':
      case 'wreck':
        return selection.kind === mem.kind && selection.id === mem.id
    }
  }
  const resolve = (theme: string, mem: ThemeMember) => {
    switch (mem.kind) {
      case 'voyage': {
        const v = VOYAGES.find((x) => x.id === mem.id)
        const wp = v?.route.filter(isWaypoint)[0]
        if (!v || !wp) return
        if (selection.kind === 'waypoint' && selection.voyageId === v.id) return
        push(theme, { key: `waypoint:${v.id}:0`, kind: 'waypoint', selection: { kind: 'waypoint', voyageId: v.id, index: 0 }, title: v.name, subtitle: `Voyage · ${v.ship}`, lat: wp.lat, lon: wp.lon })
        return
      }
      case 'maritime': {
        const x = findMaritime(mem.id)
        if (x) push(theme, { key: `maritime:${x.id}`, kind: 'maritime', selection: { kind: 'maritime', id: x.id }, title: x.name, subtitle: `${MARITIME_CATEGORY_LABEL[x.category]} · ${x.date}`, lat: x.lat, lon: x.lon })
        return
      }
      case 'lighthouse': {
        const l = LIGHTHOUSES.find((x) => x.id === mem.id)
        if (l) push(theme, { key: `lighthouse:${l.id}`, kind: 'lighthouse', selection: { kind: 'lighthouse', id: l.id }, title: l.name, subtitle: `Lighthouse · ${l.place}`, lat: l.lat, lon: l.lon })
        return
      }
      case 'wreck': {
        const w = SHIPWRECKS.find((x) => x.id === mem.id)
        if (w) push(theme, { key: `wreck:${w.id}`, kind: 'wreck', selection: { kind: 'wreck', id: w.id }, title: w.name, subtitle: `Shipwreck · ${w.date}`, lat: w.lat, lon: w.lon })
        return
      }
    }
  }
  for (const t of THEMES) {
    if (!t.members.some(isMember)) continue
    for (const mem of t.members) resolve(t.title, mem)
  }
  // Same flight, same trade route: the other stops along it.
  if (selection.kind === 'maritime') {
    const flight = flightOf(selection.id)
    if (flight)
      for (const s of AVIATION_STOPS.filter((x) => x.flightId === flight.id))
        push(flight.name, { key: `maritime:${s.id}`, kind: 'maritime', selection: { kind: 'maritime', id: s.id }, title: s.name, subtitle: `Same flight · ${s.date}`, lat: s.lat, lon: s.lon })
    const route = tradeRouteOf(selection.id)
    if (route)
      for (const s of TRADE_STOPS.filter((x) => x.routeId === route.id))
        push(route.name, { key: `maritime:${s.id}`, kind: 'maritime', selection: { kind: 'maritime', id: s.id }, title: s.name, subtitle: `Same route · ${s.date}`, lat: s.lat, lon: s.lon })
    const river = riverOf(selection.id)
    if (river)
      for (const s of RIVER_STOPS.filter((x) => x.riverId === river.id))
        push(river.name, { key: `maritime:${s.id}`, kind: 'maritime', selection: { kind: 'maritime', id: s.id }, title: s.name, subtitle: `Same river · ${s.role}`, lat: s.lat, lon: s.lon })
    // Linked by the entry itself (quarantine stations, deep-ocean landmarks): its relatedIds.
    const self = findMaritime(selection.id)
    for (const id of self?.relatedIds ?? []) {
      const l = LIGHTHOUSES.find((x) => x.id === id)
      if (l) push('Connected', { key: `lighthouse:${l.id}`, kind: 'lighthouse', selection: { kind: 'lighthouse', id: l.id }, title: l.name, subtitle: `Lighthouse · ${l.place}`, lat: l.lat, lon: l.lon })
      const w = SHIPWRECKS.find((x) => x.id === id)
      if (w) push('Connected', { key: `wreck:${w.id}`, kind: 'wreck', selection: { kind: 'wreck', id: w.id }, title: w.name, subtitle: `Shipwreck · ${w.date}`, lat: w.lat, lon: w.lon })
      const v = VOYAGES.find((x) => x.id === id)
      const wp = v?.route.filter(isWaypoint)[0]
      if (v && wp) push('Connected', { key: `waypoint:${v.id}:0`, kind: 'waypoint', selection: { kind: 'waypoint', voyageId: v.id, index: 0 }, title: v.name, subtitle: `Voyage · ${v.ship}`, lat: wp.lat, lon: wp.lon })
      const x = findMaritime(id)
      if (x) push('Connected', { key: `maritime:${x.id}`, kind: 'maritime', selection: { kind: 'maritime', id: x.id }, title: x.name, subtitle: `${MARITIME_CATEGORY_LABEL[x.category]} · ${x.date}`, lat: x.lat, lon: x.lon })
    }
  }
  return out
}
