import { Body, DefineStar, Equator, Horizon, Observer, SearchRiseSet } from 'astronomy-engine'
import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { NAV_STARS } from '../data/sky/navStars'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { EARTH_RADIUS_NM, bearingDeg, haversineNm, type GeoPoint } from '../utils/crossovers'
import { worldLighthouses } from '../utils/globalLighthouses'
import { worldIslands } from '../utils/globalIslands'
import { worldWrecks } from '../utils/globalShipwrecks'
import type { Selection } from '../state'
import { localSolar } from './sky'

/**
 * "What's on the horizon?": the geometry behind the Horizon Sightline.
 *
 * Distances are great-circle on a sphere of mean Earth radius. The horizon is
 * given two ways: the true geometric horizon, √(2Rh + h²), and the visible
 * horizon with standard atmospheric refraction (k = 0.13), which bends light
 * over the curve and adds about 8%.
 */

export const SIGHTLINE_RANGE_NM = 150
const R_M = 6_371_008.8
const NM = 1852
const REFRACTION_K = 0.13

/** Distance to the sea horizon for an eye `h` metres above the water, nautical miles. */
export function horizonNm(h: number, refraction = false): number {
  if (h <= 0) return 0
  const r = refraction ? R_M / (1 - REFRACTION_K) : R_M
  return Math.sqrt(2 * r * h + h * h) / NM
}

/** The point `distNm` along a great circle leaving `o` on initial bearing `brg`. */
export function destination(o: GeoPoint, brg: number, distNm: number): GeoPoint {
  const δ = distNm / EARTH_RADIUS_NM
  const θ = (brg * Math.PI) / 180
  const φ1 = (o.lat * Math.PI) / 180
  const λ1 = (o.lon * Math.PI) / 180
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ))
  const λ2 = λ1 + Math.atan2(Math.sin(θ) * Math.sin(δ) * Math.cos(φ1), Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2))
  return { lat: (φ2 * 180) / Math.PI, lon: (λ2 * 180) / Math.PI }
}

/** The sightline as [lon, lat] points, unwrapped so it can cross the antimeridian. */
export function sightlinePath(o: GeoPoint, brg: number, fromNm: number, toNm: number, step = 2): [number, number][] {
  const out: [number, number][] = []
  let prev = o.lon
  for (let d = fromNm; d <= toNm + 1e-9; d += step) {
    const p = destination(o, brg, d)
    let lon = p.lon
    while (lon - prev > 180) lon -= 360
    while (lon - prev < -180) lon += 360
    prev = lon
    out.push([lon, p.lat])
  }
  return out
}

/** Signed distance of `p` from the great circle through `o` on bearing `brg`, nautical miles. */
export function crossTrackNm(o: GeoPoint, brg: number, p: GeoPoint): number {
  const d13 = haversineNm(o, p) / EARTH_RADIUS_NM
  const θ13 = (bearingDeg(o, p) * Math.PI) / 180
  const θ12 = (brg * Math.PI) / 180
  return Math.asin(Math.sin(d13) * Math.sin(θ13 - θ12)) * EARTH_RADIUS_NM
}

export const angleDiff = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180)

/* ------------------------------------------------------------ what lies along it */

export interface SightTarget {
  key: string
  kind: 'lighthouse' | 'island' | 'wreck'
  name: string
  distanceNm: number
  offNm: number
  lat: number
  lon: number
  /** Height of the target above the sea, when known (light focal plane, island summit). */
  heightM?: number
  selection: Selection
}

/** Lighthouses, islands and wrecks within `corridorNm` of the bearing, out to the range. */
export function targetsAlong(o: GeoPoint, brg: number, skipKey: string | null, corridorNm = 3): SightTarget[] {
  const out: SightTarget[] = []
  const consider = (t: Omit<SightTarget, 'distanceNm' | 'offNm' | 'lat' | 'lon'>, p: GeoPoint) => {
    if (t.key === skipKey) return
    const d = haversineNm(o, p)
    if (d < 0.3 || d > SIGHTLINE_RANGE_NM) return
    if (angleDiff(bearingDeg(o, p), brg) > 90) return
    const off = Math.abs(crossTrackNm(o, brg, p))
    // Near the observer a few degrees either side still counts as "along".
    if (off > Math.max(corridorNm, d * Math.tan((1.5 * Math.PI) / 180))) return
    out.push({ ...t, distanceNm: d, offNm: off, lat: p.lat, lon: p.lon })
  }
  for (const l of LIGHTHOUSES) {
    consider({ key: `lighthouse:${l.id}`, kind: 'lighthouse', name: l.name, heightM: l.focalPlaneM, selection: { kind: 'lighthouse', id: l.id } }, l)
  }
  for (const w of SHIPWRECKS) consider({ key: `wreck:${w.id}`, kind: 'wreck', name: w.name, selection: { kind: 'wreck', id: w.id } }, w)
  const osm = (layer: 'lighthouse' | 'wreck' | 'island', list: ReturnType<typeof worldLighthouses.features>) => {
    for (const f of list) {
      if (layer === 'wreck' && !f.name) continue
      const h = layer === 'lighthouse' ? parseFloat(f.tags['seamark:light:height'] ?? f.tags.height ?? '') : layer === 'island' ? parseFloat(f.tags.ele ?? '') : NaN
      consider(
        {
          key: `osm:${f.id}`,
          kind: layer,
          name: f.name ?? (layer === 'lighthouse' ? 'Unnamed light' : 'Unnamed'),
          heightM: Number.isFinite(h) ? h : undefined,
          selection: { kind: 'osm', layer, id: f.id, lng: f.lon, lat: f.lat, name: f.name, tags: f.tags },
        },
        f,
      )
    }
  }
  if (worldLighthouses.status().state !== 'off') osm('lighthouse', worldLighthouses.features())
  if (worldWrecks.status().state !== 'off') osm('wreck', worldWrecks.features())
  if (worldIslands.status().state !== 'off') osm('island', worldIslands.features())
  return out.sort((a, b) => a.distanceNm - b.distanceNm).slice(0, 12)
}

/** Whether a target's top can be seen over the curve, with refraction. */
export function aboveHorizon(eyeM: number, t: SightTarget): boolean | undefined {
  if (t.kind === 'wreck') return undefined
  if (t.heightM === undefined) return undefined
  return t.distanceNm <= horizonNm(eyeM, true) + horizonNm(t.heightM, true)
}

/* ------------------------------------------------------------ the sky along it */

export interface SkyEvent {
  name: string
  kind: 'star' | 'planet' | 'moon' | 'sun'
  event: 'rise' | 'set'
  az: number
  time: Date
  mag?: number
}

const sky = new Map<string, SkyEvent[]>()

/**
 * Every rising and setting of the navigational stars, the planets, the Moon and
 * the Sun from 6 pm local mean time tonight (or now, if later) for 24 hours,
 * with the azimuth where each crosses the horizon.
 */
export function horizonEvents(lat: number, lon: number, now = new Date()): SkyEvent[] {
  const startDay = localSolar(now, lon, 18)
  const start = startDay.getTime() > now.getTime() ? startDay : now
  const key = `${lat.toFixed(2)},${lon.toFixed(2)},${Math.floor(start.getTime() / 3_600_000)}`
  const hit = sky.get(key)
  if (hit) return hit
  const observer = new Observer(lat, lon, 0)
  const out: SkyEvent[] = []
  const add = (body: Body, name: string, kind: SkyEvent['kind'], mag?: number) => {
    for (const [dir, event] of [
      [+1, 'rise'],
      [-1, 'set'],
    ] as const) {
      const t = SearchRiseSet(body, observer, dir, start, 1)
      if (!t) continue
      const eq = Equator(body, t.date, observer, true, true)
      out.push({ name, kind, event, az: Horizon(t.date, observer, eq.ra, eq.dec, 'normal').azimuth, time: t.date, mag })
    }
  }
  for (const s of NAV_STARS) {
    DefineStar(Body.Star1, s.ra, s.dec, 1000)
    add(Body.Star1, s.name, 'star', s.mag)
  }
  for (const [b, n] of [
    [Body.Mercury, 'Mercury'],
    [Body.Venus, 'Venus'],
    [Body.Mars, 'Mars'],
    [Body.Jupiter, 'Jupiter'],
    [Body.Saturn, 'Saturn'],
  ] as const)
    add(b, n, 'planet')
  add(Body.Moon, 'The Moon', 'moon')
  add(Body.Sun, 'The Sun', 'sun')
  sky.set(key, out)
  return out
}

/* ------------------------------------------------------------ the ray on the globe */

export interface SightlineState {
  lat: number
  lon: number
  bearing: number
  /** Visible horizon (with refraction) for the observer, nautical miles. */
  horizonNm: number
  targets: { lng: number; lat: number; hidden: boolean }[]
}

let current: SightlineState | null = null
const listeners = new Set<() => void>()

/** What the map draws: set by the open Horizon Sightline panel, cleared when it closes. */
export const sightlineStore = {
  get: () => current,
  set(next: SightlineState | null) {
    current = next
    for (const l of listeners) l()
  },
  subscribe(fn: () => void) {
    listeners.add(fn)
    return () => void listeners.delete(fn)
  },
}
