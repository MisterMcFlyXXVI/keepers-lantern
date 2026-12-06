import type { RoutePoint, Waypoint } from '../data/types'

export const isWaypoint = (p: RoutePoint): p is Waypoint => !Array.isArray(p)

const toLonLat = (p: RoutePoint): [number, number] => (isWaypoint(p) ? [p.lon, p.lat] : p)

/** Unwraps longitudes so consecutive points never jump across the antimeridian. */
export function unwrap(points: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  for (const [lon, lat] of points) {
    let l = lon
    if (out.length) {
      const prev = out[out.length - 1][0]
      while (l - prev > 180) l -= 360
      while (l - prev < -180) l += 360
    }
    out.push([l, lat])
  }
  return out
}

/** Centripetal-ish Catmull–Rom smoothing through every point. */
export function smoothLine(points: [number, number][], steps = 14): [number, number][] {
  const pts = unwrap(points)
  if (pts.length < 3) return pts
  const out: [number, number][] = []
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[Math.min(pts.length - 1, i + 2)]
    for (let s = 0; s < steps; s++) {
      const t = s / steps
      const t2 = t * t
      const t3 = t2 * t
      const f = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])])
    }
  }
  out.push(pts[pts.length - 1])
  return out
}

export function routeLine(route: RoutePoint[]): [number, number][] {
  return smoothLine(route.map(toLonLat))
}

/**
 * True azimuth of the leg at a waypoint: the initial great-circle bearing on to
 * the next point of the route (a control point counts), or, at the last stop,
 * the bearing it was approached on. 0° = north, clockwise.
 */
export function legAzimuth(route: RoutePoint[], wp: Waypoint): number | undefined {
  const i = route.indexOf(wp)
  if (i < 0 || route.length < 2) return undefined
  const [a, b] = i < route.length - 1 ? [route[i], route[i + 1]] : [route[i - 1], route[i]]
  const [lon1, lat1] = toLonLat(a)
  const [lon2, lat2] = toLonLat(b)
  const r = Math.PI / 180
  const dλ = (lon2 - lon1) * r
  const y = Math.sin(dλ) * Math.cos(lat2 * r)
  const x = Math.cos(lat1 * r) * Math.sin(lat2 * r) - Math.sin(lat1 * r) * Math.cos(lat2 * r) * Math.cos(dλ)
  if (x === 0 && y === 0) return undefined
  return ((Math.atan2(y, x) / r) + 360) % 360
}
