import { Body, EquatorFromVector, GeoVector, Refraction, RotateVector, Rotation_EQJ_EQD, SiderealTime, Spherical, VectorFromSphere } from 'astronomy-engine'
import type { NavStar } from '../data/sky/navStars'
import { memoryStore } from './persisted'

/**
 * Sight reduction for a star, as a navigator works it from the Nautical
 * Almanac, computed here with astronomy-engine instead of printed tables.
 *
 *  - Dec and SHA: the star's place on the celestial sphere on the date
 *    (J2000 catalogue position carried forward for precession and nutation).
 *  - GHA (star) = GHA Aries + SHA, where GHA Aries is Greenwich apparent
 *    sidereal time in degrees.
 *  - LHA = GHA + longitude east.
 *  - Hc and Zn from the navigational triangle:
 *      sin Hc = sin φ sin δ + cos φ cos δ cos LHA
 *      Zn from tan Z = sin LHA / (cos φ tan δ − sin φ cos LHA), measured east from true north.
 *
 * The sight is simulated as if taken from the selected position itself, so the
 * observed altitude Ho equals the computed altitude Hc (an intercept of 0.0′)
 * and the Sumner line passes through the position. The sextant reading Hs is
 * what the arc would show before the navigator's corrections: Hc plus the
 * atmosphere's refraction plus the dip of the sea horizon for a deck-height eye.
 */

const rad = Math.PI / 180
const deg = 180 / Math.PI
const norm360 = (a: number) => ((a % 360) + 360) % 360

/** Height of the navigator's eye above the sea, metres (a small ship's bridge wing). */
export const EYE_HEIGHT_M = 4

export interface StarSight {
  star: string
  /** The moment of the sight (UTC). */
  date: Date
  /** The navigator's position (the selected coordinate). */
  lat: number
  lon: number
  /** Greenwich hour angle of the star, 0–360°. */
  gha: number
  /** Sidereal hour angle, 0–360°. */
  sha: number
  /** Greenwich hour angle of Aries (the First Point), 0–360°. */
  ghaAries: number
  /** Local hour angle, 0–360°. */
  lha: number
  /** Declination of date, degrees (north positive). */
  dec: number
  /** Computed (true) altitude, degrees. */
  hc: number
  /** Observed altitude after corrections: equal to Hc for a sight taken at the position itself. */
  ho: number
  /** Simulated sextant altitude before corrections: Hc + refraction + dip. */
  hs: number
  /** Refraction and dip, arc-minutes. */
  refractionMin: number
  dipMin: number
  /** True azimuth, degrees east of true north. */
  zn: number
  /** Intercept, nautical miles toward (+) or away (−): 0 for this simulated sight. */
  interceptNm: number
  /** The star's geographical position (the point on Earth with the star in the zenith). */
  gp: { lat: number; lon: number }
}

/** Right ascension (hours) and declination (degrees) of a J2000 catalogue star, carried to the date. */
export function starOfDate(star: Pick<NavStar, 'ra' | 'dec'>, date: Date): { ra: number; dec: number } {
  const v = VectorFromSphere(new Spherical(star.dec, star.ra * 15, 1), date)
  const eq = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(date), v))
  return { ra: eq.ra, dec: eq.dec }
}

/** Computed altitude and true azimuth for a body at (GHA, Dec) from (lat, lon). */
export function altAz(lat: number, lon: number, gha: number, dec: number): { hc: number; zn: number; lha: number } {
  const lha = norm360(gha + lon)
  const φ = lat * rad
  const δ = dec * rad
  const t = lha * rad
  const sinH = Math.sin(φ) * Math.sin(δ) + Math.cos(φ) * Math.cos(δ) * Math.cos(t)
  const hc = Math.asin(Math.max(-1, Math.min(1, sinH))) * deg
  // Azimuth east of north: atan2 of the east and north components.
  const y = -Math.cos(δ) * Math.sin(t)
  const x = Math.sin(δ) * Math.cos(φ) - Math.cos(δ) * Math.cos(t) * Math.sin(φ)
  const zn = norm360(Math.atan2(y, x) * deg)
  return { hc, zn, lha }
}

export function reduceStarSight(star: NavStar, lat: number, lon: number, date: Date, eyeM = EYE_HEIGHT_M): StarSight {
  const { ra, dec } = starOfDate(star, date)
  const ghaAries = norm360(SiderealTime(date) * 15)
  const sha = norm360(360 - ra * 15)
  const gha = norm360(ghaAries + sha)
  const { hc, zn, lha } = altAz(lat, lon, gha, dec)
  const refraction = Refraction('normal', hc) // degrees, ≥ 0
  const dip = (1.76 * Math.sqrt(eyeM)) / 60 // degrees
  const gpLon = norm360(180 - gha) - 180 // west longitude = GHA
  return {
    star: star.name,
    date,
    lat,
    lon,
    gha,
    sha,
    ghaAries,
    lha,
    dec,
    hc,
    ho: hc,
    hs: hc + refraction + dip,
    refractionMin: refraction * 60,
    dipMin: dip * 60,
    zn,
    interceptNm: 0,
    gp: { lat: dec, lon: gpLon === -180 ? 180 : gpLon },
  }
}

/** The Almanac's figures for any body: GHA, Dec, the computed altitude and the zenith distance. */
export interface BodySight {
  gha: number
  dec: number
  lha: number
  /** Computed (geocentric) altitude, degrees. */
  hc: number
  zn: number
  /** Zenith distance, 90° − Hc, as nautical miles to the body's geographical position (1′ = 1 nm). */
  zdNm: number
}

const SIGHT_BODIES: Record<string, Body> = {
  Sun: Body.Sun,
  Moon: Body.Moon,
  Mercury: Body.Mercury,
  Venus: Body.Venus,
  Mars: Body.Mars,
  Jupiter: Body.Jupiter,
  Saturn: Body.Saturn,
}

/**
 * GHA and declination of the Sun, Moon or a planet as the Nautical Almanac
 * tabulates them (geocentric, of date, with light-time and aberration), and the
 * altitude, azimuth and zenith distance they give from (lat, lon).
 */
export function reduceBodySight(name: string, lat: number, lon: number, date: Date): BodySight | null {
  const body = SIGHT_BODIES[name]
  if (body === undefined) return null
  const eq = EquatorFromVector(RotateVector(Rotation_EQJ_EQD(date), GeoVector(body, date, true)))
  const gha = norm360(SiderealTime(date) * 15 - eq.ra * 15)
  const { hc, zn, lha } = altAz(lat, lon, gha, eq.dec)
  return { gha, dec: eq.dec, lha, hc, zn, zdNm: (90 - hc) * 60 }
}

/** The same figures for a catalogue star. */
export function starBodySight(star: NavStar, lat: number, lon: number, date: Date): BodySight {
  const s = reduceStarSight(star, lat, lon, date)
  return { gha: s.gha, dec: s.dec, lha: s.lha, hc: s.hc, zn: s.zn, zdNm: (90 - s.hc) * 60 }
}

/* ------------------------------------------------------------ geometry */

/** The point `distDeg` of arc from (lat, lon) along initial bearing `brg`. */
export function destination(lat: number, lon: number, brg: number, distDeg: number): [number, number] {
  const φ1 = lat * rad
  const λ1 = lon * rad
  const θ = brg * rad
  const d = distDeg * rad
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(d) + Math.cos(φ1) * Math.sin(d) * Math.cos(θ))
  const λ2 = λ1 + Math.atan2(Math.sin(θ) * Math.sin(d) * Math.cos(φ1), Math.cos(d) - Math.sin(φ1) * Math.sin(φ2))
  return [λ2 * deg, φ2 * deg]
}

function bearingTo(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const φ1 = lat1 * rad
  const φ2 = lat2 * rad
  const Δλ = (lon2 - lon1) * rad
  const y = Math.sin(Δλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)
  return norm360(Math.atan2(y, x) * deg)
}

/** Keep a line's longitudes continuous across the antimeridian, starting near `lon0`. */
function unwrap(points: [number, number][], lon0: number): [number, number][] {
  let prev = lon0
  return points.map(([x, y]) => {
    let lon = x
    while (lon - prev > 180) lon -= 360
    while (lon - prev < -180) lon += 360
    prev = lon
    return [lon, y]
  })
}

/** Half-length of the plotted Sumner line, nautical miles. */
export const LOP_HALF_NM = 90

export interface SumnerGeometry {
  /** The line of position: an arc of the circle of equal altitude through the position. */
  lop: [number, number][]
  /** The azimuth line from the position toward the star's geographical position. */
  azimuth: [number, number][]
  /** The two ends of the LOP, for the labels. */
  ends: [[number, number], [number, number]]
}

/**
 * A chord of the circle of equal altitude, centred on the star's geographical
 * position with a radius of (90° − Ho), drawn ±LOP_HALF_NM either side of the
 * position. Over this length it lies at right angles to the azimuth Zn.
 */
export function sumnerGeometry(s: StarSight): SumnerGeometry {
  const rho = 90 - s.ho // angular radius, degrees
  const back = bearingTo(s.gp.lat, s.gp.lon, s.lat, s.lon)
  // An azimuth change of δ moves (60 · δ · sin ρ) nm along the small circle.
  const halfDelta = Math.min(40, LOP_HALF_NM / (60 * Math.max(0.02, Math.sin(rho * rad))))
  const steps = 48
  const raw: [number, number][] = []
  for (let i = 0; i <= steps; i++) {
    const b = back - halfDelta + (2 * halfDelta * i) / steps
    raw.push(destination(s.gp.lat, s.gp.lon, b, rho))
  }
  const lop = unwrap(raw, s.lon)
  const az: [number, number][] = []
  const azLen = Math.min(rho, 150 / 60)
  for (let i = 0; i <= 12; i++) az.push(destination(s.lat, s.lon, s.zn, (azLen * i) / 12))
  return { lop, azimuth: unwrap(az, s.lon), ends: [lop[0], lop[lop.length - 1]] }
}

/* ------------------------------------------------------------ store */

/** The sight plotted on the globe, if any (one at a time). */
export const sumnerSight = memoryStore<StarSight | null>(null)

/* ------------------------------------------------------------ formatting */

/** Degrees and decimal arc-minutes, the almanac's way: 41° 23.4′. */
export function formatArc(v: number, signed = false): string {
  const sign = v < 0 ? '−' : signed ? '+' : ''
  const a = Math.abs(v)
  let d = Math.floor(a)
  let m = Math.round((a - d) * 600) / 10
  if (m >= 60) {
    d += 1
    m = 0
  }
  return `${sign}${d}° ${m.toFixed(1).padStart(4, '0')}′`
}

/** Declination in the almanac's form: N 38° 47.9′. */
export function formatDec(v: number): string {
  return `${v < 0 ? 'S' : 'N'} ${formatArc(Math.abs(v))}`
}
