import { Body, EquatorFromVector, GeoMoon, MoonPhase, Illumination, Rotation_EQJ_EQD, RotateVector, SiderealTime } from 'astronomy-engine'
import type { Feature, FeatureCollection, LineString, Point } from 'geojson'
import { CONSTELLATIONS, DEEP_SKY, catalogStar, eclipticPoints, equatorPoints } from '../data/sky/starCatalog'
import { moonPhaseName } from './sky'
import { starOfDate } from './sightReduction'
import { subsolarPoint } from './terminator'

/**
 * The sky laid on the globe. Every star, and the Moon, stands in the zenith of
 * exactly one point on Earth at any moment: its geographical position (GP), at
 * latitude = declination and longitude = −GHA. Drawing the GPs of a
 * constellation's stars draws the constellation on the ground beneath it, as a
 * celestial navigator pictures it.
 */

const RAD = Math.PI / 180
const DEG = 180 / Math.PI

const norm180 = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** The GP of a body at (RA hours, Dec degrees) of date. */
export function groundPoint(raH: number, dec: number, date: Date): { lat: number; lon: number } {
  return { lat: dec, lon: norm180((raH - SiderealTime(date)) * 15) }
}

export interface SubLunar {
  lat: number
  lon: number
  phaseAngle: number
  illumination: number
  phaseName: string
  /** Geocentric distance, km. */
  distanceKm: number
}

/** The sub-lunar point: where the Moon stands in the zenith (geocentric). */
export function subLunarPoint(date: Date): SubLunar {
  const v = GeoMoon(date)
  const eq = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(date), v))
  const gp = groundPoint(eq.ra, eq.dec, date)
  const phaseAngle = MoonPhase(date)
  return {
    ...gp,
    phaseAngle,
    illumination: Illumination(Body.Moon, date).phase_fraction,
    phaseName: moonPhaseName(phaseAngle),
    distanceKm: eq.dist * 149_597_870.7,
  }
}

/** The point `dist` degrees of arc from (lat, lon) on initial bearing `brg`. */
function destination(lat: number, lon: number, brg: number, dist: number): [number, number] {
  const φ1 = lat * RAD
  const λ1 = lon * RAD
  const θ = brg * RAD
  const δ = dist * RAD
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(δ) + Math.cos(φ1) * Math.sin(δ) * Math.cos(θ))
  const λ2 = λ1 + Math.atan2(Math.sin(θ) * Math.sin(δ) * Math.cos(φ1), Math.cos(δ) - Math.sin(φ1) * Math.sin(φ2))
  return [norm180(λ2 * DEG), φ2 * DEG]
}

function bearing(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const φ1 = lat1 * RAD
  const φ2 = lat2 * RAD
  const dλ = (lon2 - lon1) * RAD
  const y = Math.sin(dλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(dλ)
  return ((Math.atan2(y, x) * DEG) + 360) % 360
}

/** Angular distance in degrees between two points. */
export function arcDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const φ1 = lat1 * RAD
  const φ2 = lat2 * RAD
  const c = Math.sin(φ1) * Math.sin(φ2) + Math.cos(φ1) * Math.cos(φ2) * Math.cos((lon2 - lon1) * RAD)
  return Math.acos(Math.max(-1, Math.min(1, c))) * DEG
}

/** Keeps a run of points continuous across the antimeridian (MapLibre draws the short way). */
function unwrapRun(run: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  for (const [lon, lat] of run) {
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

/**
 * The Moon's horizon ring: the great circle 90° from the sub-lunar point, where
 * the Moon is on the horizon. On the half to the west of the sub-lunar point the
 * Moon stands in the east (it is rising there); on the eastern half it is setting.
 * Parallax (≈ 0.95°) and refraction (≈ 0.57°) roughly cancel the Moon's
 * semi-diameter at a globe's scale, so the geometric circle is drawn.
 */
export function moonHorizon(m: SubLunar): FeatureCollection<LineString | Point> {
  const ring: { p: [number, number]; rising: boolean }[] = []
  for (let b = 0; b <= 360; b += 2) {
    const p = destination(m.lat, m.lon, b, 90)
    const az = bearing(p[1], p[0], m.lat, m.lon) // where the Moon lies, seen from p
    ring.push({ p, rising: az < 180 })
  }
  const features: Feature<LineString | Point>[] = []
  let run: [number, number][] = []
  let state = ring[0].rising
  const flush = () => {
    if (run.length > 1) features.push({ type: 'Feature', properties: { part: state ? 'rise' : 'set' }, geometry: { type: 'LineString', coordinates: unwrapRun(run) } })
  }
  for (const r of ring) {
    if (r.rising !== state) {
      run.push(r.p)
      flush()
      run = [r.p]
      state = r.rising
    } else run.push(r.p)
  }
  flush()
  // Label anchors: the middle of each half (due west and due east of the sub-lunar point).
  features.push({ type: 'Feature', properties: { part: 'rise-label' }, geometry: { type: 'Point', coordinates: destination(m.lat, m.lon, 270, 90) } })
  features.push({ type: 'Feature', properties: { part: 'set-label' }, geometry: { type: 'Point', coordinates: destination(m.lat, m.lon, 90, 90) } })
  return { type: 'FeatureCollection', features }
}

/** Sun altitude (degrees) at a point, from the sub-solar point. */
const sunAltAt = (sub: { lat: number; lon: number }, lat: number, lon: number) => 90 - arcDeg(sub.lat, sub.lon, lat, lon)

/** How dark a point must be for the projected sky to show there: the Sun 6° down (civil dusk). */
export const NIGHT_SUN_ALT = -6

/** Splits a polyline into the runs that lie on the night side, interpolating each step `sub` times. */
function nightRuns(points: [number, number][], isNight: (lon: number, lat: number) => boolean, sub = 3): [number, number][][] {
  const dense: [number, number][] = []
  for (let i = 0; i < points.length; i++) {
    if (i === 0) {
      dense.push(points[0])
      continue
    }
    const [a, b] = [points[i - 1], points[i]]
    let dl = b[0] - a[0]
    if (dl > 180) dl -= 360
    if (dl < -180) dl += 360
    for (let s = 1; s <= sub; s++) dense.push([norm180(a[0] + (dl * s) / sub), a[1] + ((b[1] - a[1]) * s) / sub])
  }
  const runs: [number, number][][] = []
  let run: [number, number][] = []
  for (const p of dense) {
    if (isNight(p[0], p[1])) run.push(p)
    else {
      if (run.length > 1) runs.push(unwrapRun(run))
      run = []
    }
  }
  if (run.length > 1) runs.push(unwrapRun(run))
  return runs
}

export interface NightSky {
  lines: FeatureCollection<LineString>
  stars: FeatureCollection<Point>
  /** Constellation and deep-sky labels on the night side. */
  labels: { id: string; text: string; kind: 'constellation' | 'dso' | 'circle'; lon: number; lat: number }[]
  /** Number of constellations with at least one segment drawn. */
  shown: number
}

/** Constellation figures, the ecliptic and the celestial equator, as GPs on the night side. */
export function nightSky(date: Date): NightSky {
  const sun = subsolarPoint(date)
  const isNight = (lon: number, lat: number) => sunAltAt(sun, lat, lon) < NIGHT_SUN_ALT
  const gpOf = (ra: number, dec: number, ofDate = true) => {
    const p = ofDate ? starOfDate({ ra, dec }, date) : { ra, dec }
    const g = groundPoint(p.ra, p.dec, date)
    return [g.lon, g.lat] as [number, number]
  }

  const lines: Feature<LineString>[] = []
  const starFeatures: Feature<Point>[] = []
  const labels: NightSky['labels'] = []
  const seen = new Set<string>()
  let shown = 0

  for (const c of CONSTELLATIONS) {
    let any = false
    for (const chain of c.lines) {
      const pts = chain.map((n) => catalogStar(n)).filter((s) => !!s).map((s) => gpOf(s!.ra, s!.dec))
      for (const run of nightRuns(pts, isNight, 4)) {
        any = true
        lines.push({ type: 'Feature', properties: { kind: 'figure', id: c.id }, geometry: { type: 'LineString', coordinates: run } })
      }
      for (const n of chain) {
        if (seen.has(n)) continue
        seen.add(n)
        const s = catalogStar(n)
        if (!s) continue
        const [lon, lat] = gpOf(s.ra, s.dec)
        if (isNight(lon, lat)) starFeatures.push({ type: 'Feature', properties: { name: n, mag: s.mag, id: c.id }, geometry: { type: 'Point', coordinates: [lon, lat] } })
      }
    }
    if (any) {
      shown++
      const ls = catalogStar(c.labelStar)
      if (ls) {
        const [lon, lat] = gpOf(ls.ra, ls.dec)
        if (isNight(lon, lat)) labels.push({ id: c.id, text: c.name, kind: 'constellation', lon, lat })
      }
    }
  }

  for (const d of DEEP_SKY) {
    const [lon, lat] = gpOf(d.ra, d.dec)
    if (isNight(lon, lat)) labels.push({ id: d.id, text: d.designation, kind: 'dso', lon, lat })
  }

  // Both circles are drawn of date: the equator is Dec 0 of date, and the ecliptic uses the
  // obliquity of date in the equinox-of-date frame (no precession step needed).
  const great = (kind: 'ecliptic' | 'equator', pts: [number, number][]) => {
    const gps = pts.map(([ra, dec]) => gpOf(ra, dec, false))
    for (const run of nightRuns(gps, isNight, 2)) lines.push({ type: 'Feature', properties: { kind, id: kind }, geometry: { type: 'LineString', coordinates: run } })
    // Name each circle once, at its darkest point.
    let best: [number, number] | null = null
    let bestAlt = NIGHT_SUN_ALT
    for (const [lon, lat] of gps) {
      const a = sunAltAt(sun, lat, lon)
      if (a < bestAlt) {
        bestAlt = a
        best = [lon, lat]
      }
    }
    if (best) labels.push({ id: kind, text: kind === 'ecliptic' ? 'Ecliptic' : 'Celestial equator', kind: 'circle', lon: best[0], lat: best[1] })
  }
  great('ecliptic', eclipticPoints(4, date))
  great('equator', equatorPoints(4))

  return { lines: { type: 'FeatureCollection', features: lines }, stars: { type: 'FeatureCollection', features: starFeatures }, labels, shown }
}

/** The Moon's phase drawn as an SVG string (lit limb on the right while waxing). */
export function moonSvg(phaseAngle: number, illumination: number, r = 11): string {
  const k = Math.min(1, Math.max(0, illumination))
  const waxing = ((phaseAngle % 360) + 360) % 360 < 180
  const rx = Math.abs(1 - 2 * k) * r
  const sweep = k < 0.5 ? 0 : 1
  const lit = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${rx.toFixed(2)} ${r} 0 0 ${sweep} 0 ${-r}Z`
  const s = r + 4
  return `<svg viewBox="${-s} ${-s} ${2 * s} ${2 * s}" width="${2 * s}" height="${2 * s}" aria-hidden="true">
    <circle r="${r + 2.6}" fill="none" stroke="#C8A252" stroke-width="1.3"/>
    <circle r="${r + 2.6}" fill="none" stroke="#DDE3EA" stroke-width=".5" stroke-dasharray="1 2" opacity=".8"/>
    <circle r="${r}" fill="#1C2433" stroke="#8B93A1" stroke-opacity=".5" stroke-width=".8"/>
    ${k > 0.01 ? `<path d="${lit}" fill="#E9ECF0"${waxing ? '' : ' transform="scale(-1,1)"'}/>` : ''}
  </svg>`
}
