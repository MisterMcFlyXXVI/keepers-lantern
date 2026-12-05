import { Body, Equator, Horizon, Observer, SiderealTime } from 'astronomy-engine'
import type { Feature, FeatureCollection, Polygon } from 'geojson'

const RAD = Math.PI / 180
const DEG = 180 / Math.PI

/** Twilight thresholds (sun altitude, degrees) layered from dusk to deep night. */
export const TWILIGHT_BANDS = [
  { id: 'sunset', altitude: -0.833 },
  { id: 'civil', altitude: -6 },
  { id: 'nautical', altitude: -12 },
  { id: 'astronomical', altitude: -18 },
] as const

const CENTRE = new Observer(0, 0, 0)

/** Geographic point where the sun is at the zenith. */
export function subsolarPoint(date: Date): { lat: number; lon: number } {
  const eq = Equator(Body.Sun, date, CENTRE, true, true)
  const gast = SiderealTime(date)
  const lon = normalizeLon((eq.ra - gast) * 15)
  return { lat: eq.dec, lon }
}

/** Sun azimuth/altitude as seen from a point on the surface. */
export function sunFrom(lat: number, lon: number, date: Date) {
  const observer = new Observer(lat, lon, 0)
  const eq = Equator(Body.Sun, date, observer, true, true)
  const hor = Horizon(date, observer, eq.ra, eq.dec, 'normal')
  return { azimuth: hor.azimuth, altitude: hor.altitude }
}

export function describeLight(altitude: number): string {
  if (altitude > -0.833) return 'Daylight'
  if (altitude > -6) return 'Civil twilight'
  if (altitude > -12) return 'Nautical twilight'
  if (altitude > -18) return 'Astronomical twilight'
  return 'Night'
}

function normalizeLon(lon: number) {
  return ((((lon + 180) % 360) + 360) % 360) - 180
}

/**
 * Points where the sun sits below `altitude` form a spherical cap around the
 * antisolar point with angular radius 90° + altitude.
 */
function nightCap(antiLat: number, antiLon: number, altitude: number): Feature<Polygon> {
  const r = (90 + altitude) * RAD
  const φ1 = antiLat * RAD
  const λ1 = antiLon * RAD
  const pts: [number, number][] = []

  for (let i = 0; i <= 360; i++) {
    const θ = i * RAD
    const φ2 = Math.asin(Math.sin(φ1) * Math.cos(r) + Math.cos(φ1) * Math.sin(r) * Math.cos(θ))
    const λ2 =
      λ1 +
      Math.atan2(Math.sin(θ) * Math.sin(r) * Math.cos(φ1), Math.cos(r) - Math.sin(φ1) * Math.sin(φ2))
    let lon = λ2 * DEG
    if (pts.length) {
      const prev = pts[pts.length - 1][0]
      while (lon - prev > 180) lon -= 360
      while (lon - prev < -180) lon += 360
    }
    pts.push([lon, φ2 * DEG])
  }

  const radiusDeg = 90 + altitude
  const containsNorth = 90 - antiLat < radiusDeg
  const containsSouth = 90 + antiLat < radiusDeg

  if (!containsNorth && !containsSouth) {
    pts[pts.length - 1] = pts[0]
    return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [pts] } }
  }

  // A cap around a pole crosses each meridian exactly once: treat the edge as
  // a function of longitude and close the ring through the pole.
  const edge = pts
    .slice(0, 360)
    .map(([lon, lat]) => [normalizeLon(lon), lat] as [number, number])
    .sort((a, b) => a[0] - b[0])
  const first = edge[0]
  const last = edge[edge.length - 1]
  const span = first[0] + 360 - last[0]
  const t = span > 0 ? (180 - last[0]) / span : 0
  const seamLat = last[1] + (first[1] - last[1]) * t
  const pole = containsNorth ? 90 : -90

  const ring: [number, number][] = [
    [-180, seamLat],
    ...edge,
    [180, seamLat],
    [180, pole],
    [-180, pole],
    [-180, seamLat],
  ]
  return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } }
}

/** One feature per twilight band, each tagged with its band id. */
export function terminatorBands(date: Date): FeatureCollection<Polygon> {
  const sun = subsolarPoint(date)
  const antiLat = -sun.lat
  const antiLon = normalizeLon(sun.lon + 180)
  return {
    type: 'FeatureCollection',
    features: TWILIGHT_BANDS.map((band) => {
      const f = nightCap(antiLat, antiLon, band.altitude)
      f.properties = { band: band.id }
      return f
    }),
  }
}
