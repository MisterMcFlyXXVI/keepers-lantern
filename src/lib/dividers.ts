import { memoryStore } from './persisted'

/**
 * Antique Brass Dividers: two-point great-circle measurement. Points are set by
 * tapping the globe or snapped to a pin (lighthouse, port, wreck…); the app
 * routes selections here while the dividers are out.
 */

export interface DividerPoint {
  lat: number
  lon: number
  /** The pin it snapped to, if any. */
  label?: string
}

export interface DividersState {
  active: boolean
  a: DividerPoint | null
  b: DividerPoint | null
}

export const dividers = memoryStore<DividersState>({ active: false, a: null, b: null })

export function toggleDividers(on = !dividers.get().active) {
  dividers.set({ active: on, a: null, b: null })
}

/** Place the next point: A, then B, then start again from A. */
export function placeDividerPoint(p: DividerPoint) {
  const d = dividers.get()
  if (!d.active) return
  if (!d.a || d.b) dividers.set({ ...d, a: p, b: null })
  else dividers.set({ ...d, b: p })
}

/** Mean earth radius in nautical miles (6,371.0088 km / 1.852). */
export const EARTH_RADIUS_NM = 3440.065

const rad = (d: number) => (d * Math.PI) / 180
const deg = (r: number) => (r * 180) / Math.PI

/** Great-circle distance, in nautical miles. */
export function greatCircleNm(a: DividerPoint, b: DividerPoint): number {
  const φ1 = rad(a.lat)
  const φ2 = rad(b.lat)
  const dφ = φ2 - φ1
  const dλ = rad(b.lon - a.lon)
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(dλ / 2) ** 2
  return 2 * EARTH_RADIUS_NM * Math.asin(Math.min(1, Math.sqrt(h)))
}

/** Initial true bearing from a towards b, 0–360°. */
export function initialBearing(a: DividerPoint, b: DividerPoint): number {
  const φ1 = rad(a.lat)
  const φ2 = rad(b.lat)
  const dλ = rad(b.lon - a.lon)
  const y = Math.sin(dλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(dλ)
  return (deg(Math.atan2(y, x)) + 360) % 360
}

/** True bearing on arrival at b along the great circle from a. */
export function finalBearing(a: DividerPoint, b: DividerPoint): number {
  return (initialBearing(b, a) + 180) % 360
}

/**
 * Points along the great circle (lon, lat), with longitudes unwrapped so the
 * line never jumps across the antimeridian.
 */
export function greatCirclePath(a: DividerPoint, b: DividerPoint, steps = 128): [number, number][] {
  const φ1 = rad(a.lat)
  const λ1 = rad(a.lon)
  const φ2 = rad(b.lat)
  const λ2 = rad(b.lon)
  const δ = greatCircleNm(a, b) / EARTH_RADIUS_NM
  if (δ < 1e-9) return [[a.lon, a.lat]]
  const out: [number, number][] = []
  let prev: number | null = null
  for (let i = 0; i <= steps; i++) {
    const f = i / steps
    const A = Math.sin((1 - f) * δ) / Math.sin(δ)
    const B = Math.sin(f * δ) / Math.sin(δ)
    const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2)
    const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2)
    const z = A * Math.sin(φ1) + B * Math.sin(φ2)
    let lon = deg(Math.atan2(y, x))
    const lat = deg(Math.atan2(z, Math.hypot(x, y)))
    if (prev !== null) while (lon - prev > 180) lon -= 360
    if (prev !== null) while (prev - lon > 180) lon += 360
    prev = lon
    out.push([lon, lat])
  }
  return out
}

/** A nautical league is three nautical miles. */
export const NM_PER_LEAGUE = 3
/** One nautical mile (1,852 m) in fathoms (6 ft, 1.8288 m). */
export const FATHOMS_PER_NM = 1852 / 1.8288

export const PASSAGE_SHIPS = [
  { id: 'clipper', name: '19th-Century Tea Clipper', knots: 11 },
  { id: 'steamship', name: 'Early Steamship', knots: 14 },
  { id: 'container', name: 'Modern Container Vessel', knots: 21 },
] as const

/** "12 d 4 h", "7 h 30 m" or "18 m". */
export function passageTime(nm: number, knots: number): string {
  const hours = nm / knots
  const totalMin = Math.round(hours * 60)
  const d = Math.floor(totalMin / 1440)
  const h = Math.floor((totalMin % 1440) / 60)
  const m = totalMin % 60
  if (d > 0) return `${d} d ${h} h`
  if (h > 0) return `${h} h ${m} m`
  return `${m} m`
}
