import {
  Body,
  Equator,
  GeoVector,
  HorizonFromVector,
  Horizon,
  Illumination,
  MoonPhase,
  Observer,
  RotateVector,
  Rotation_EQJ_HOR,
  SearchAltitude,
  SearchRiseSet,
  Spherical,
  VectorFromSphere,
} from 'astronomy-engine'
import { NAV_STARS, type NavStar } from '../data/sky/navStars'

/** A body's place in the local sky: altitude above the horizon, azimuth east of true north. */
export interface SkyPlace {
  alt: number
  az: number
}

export interface SkyStar extends NavStar, SkyPlace {}

export interface SkyPlanet extends SkyPlace {
  name: string
  mag: number
}

export interface SkyReading {
  date: Date
  sun: SkyPlace
  moon: SkyPlace & {
    /** Ecliptic longitude difference Moon − Sun, 0–360°: 0 new, 90 first quarter, 180 full. */
    phaseAngle: number
    /** Illuminated fraction, 0–1. */
    illumination: number
    phaseName: string
  }
  stars: SkyStar[]
  planets: SkyPlanet[]
}

const PLANETS: [Body, string][] = [
  [Body.Mercury, 'Mercury'],
  [Body.Venus, 'Venus'],
  [Body.Mars, 'Mars'],
  [Body.Jupiter, 'Jupiter'],
  [Body.Saturn, 'Saturn'],
]

export function moonPhaseName(angle: number): string {
  const a = ((angle % 360) + 360) % 360
  if (a < 11.25 || a >= 348.75) return 'New Moon'
  if (a < 78.75) return 'Waxing Crescent'
  if (a < 101.25) return 'First Quarter'
  if (a < 168.75) return 'Waxing Gibbous'
  if (a < 191.25) return 'Full Moon'
  if (a < 258.75) return 'Waning Gibbous'
  if (a < 281.25) return 'Last Quarter'
  return 'Waning Crescent'
}

function bodyPlace(body: Body, date: Date, observer: Observer): SkyPlace {
  const eq = Equator(body, date, observer, true, true)
  const h = Horizon(date, observer, eq.ra, eq.dec, 'normal')
  return { alt: h.altitude, az: h.azimuth }
}

/** Everything the Polar Star Dome draws, for one place and moment. */
export function readSky(lat: number, lon: number, date: Date): SkyReading {
  const observer = new Observer(lat, lon, 0)
  // J2000 (EQJ) → local horizon, including precession and nutation to this date.
  const rot = Rotation_EQJ_HOR(date, observer)
  const stars = NAV_STARS.map((s) => {
    const v = VectorFromSphere(new Spherical(s.dec, s.ra * 15, 1), date)
    const h = HorizonFromVector(RotateVector(rot, v), 'normal')
    return { ...s, alt: h.lat, az: h.lon }
  })

  const planets = PLANETS.map(([body, name]) => ({
    name,
    ...bodyPlace(body, date, observer),
    mag: Illumination(body, date).mag,
  }))

  const phaseAngle = MoonPhase(date)
  const moonIllum = Illumination(Body.Moon, date)
  return {
    date,
    sun: bodyPlace(Body.Sun, date, observer),
    moon: {
      ...bodyPlace(Body.Moon, date, observer),
      phaseAngle,
      illumination: moonIllum.phase_fraction,
      phaseName: moonPhaseName(phaseAngle),
    },
    stars,
    planets,
  }
}

/**
 * The next good look at tonight's sky: now, if the Sun is already 12° or more
 * below the horizon; otherwise 9 pm local mean solar time today (or tomorrow,
 * if that has passed). Where 9 pm is still twilight (high latitudes in summer,
 * and the polar day that nightWindow() calls 'polar-day'), local solar midnight,
 * the darkest moment of that night.
 */
export function tonight(lat: number, lon: number, now = new Date()): Date {
  const observer = new Observer(lat, lon, 0)
  if (bodyPlace(Body.Sun, now, observer).alt <= -12) return now
  const nine = localSolar(now, lon, 21, true)
  if (bodyPlace(Body.Sun, nine, observer).alt <= -12) return nine
  return new Date(nine.getTime() + 3 * 3600_000)
}

/** A clock time in local mean solar time (longitude / 15 hours from UTC) on the given UTC day. */
export function localSolar(day: Date, lon: number, hour: number, notBefore = false): Date {
  const offsetH = lon / 15
  const localNow = new Date(day.getTime() + offsetH * 3600_000)
  const midnightLocal = Date.UTC(localNow.getUTCFullYear(), localNow.getUTCMonth(), localNow.getUTCDate())
  let t = midnightLocal + hour * 3600_000 - offsetH * 3600_000
  if (notBefore && t < day.getTime()) t += 86_400_000
  return new Date(t)
}

/* ------------------------------------------------------------ twilight */

/** The sun's altitude in degrees at a moment and place. */
export function sunAltitude(lat: number, lon: number, date: Date): number {
  return bodyPlace(Body.Sun, date, new Observer(lat, lon, 0)).alt
}

/** One evening's fall of darkness. A null time means the sun never reaches that depth that evening. */
export interface Dusk {
  sunset: Date | null
  civil: Date | null
  nautical: Date | null
  astronomical: Date | null
}

/**
 * Sunset and the ends of civil (−6°), nautical (−12°) and astronomical (−18°)
 * twilight for each evening that begins within `hours` of `from`.
 */
export function dusks(lat: number, lon: number, from: Date, hours = 48): Dusk[] {
  const observer = new Observer(lat, lon, 0)
  const end = from.getTime() + hours * 3600_000
  const out: Dusk[] = []
  // Start a little early, so an evening already under way (sun down, twilight not yet over) is included.
  let start = new Date(from.getTime() - 6 * 3600_000)
  for (let i = 0; i < 4 && start.getTime() < end; i++) {
    const set = SearchRiseSet(Body.Sun, observer, -1, start, 1)
    const anchor = set?.date ?? start
    const below = (alt: number) => {
      const t = SearchAltitude(Body.Sun, observer, -1, anchor, 1, alt)?.date ?? null
      return t && t.getTime() - anchor.getTime() < 20 * 3600_000 ? t : null
    }
    const d: Dusk = { sunset: set?.date ?? null, civil: below(-6), nautical: below(-12), astronomical: below(-18) }
    const times = [d.sunset, d.civil, d.nautical, d.astronomical].filter((t): t is Date => !!t)
    const first = times[0]
    const last = times[times.length - 1]
    if (first && last && first.getTime() < end && last.getTime() >= from.getTime()) out.push(d)
    // On to the next evening.
    start = new Date((first ?? start).getTime() + 14 * 3600_000)
  }
  return out
}

/** Moonrises and moonsets in the `hours` after `from`, in time order. */
export function moonEvents(lat: number, lon: number, from: Date, hours = 48): { kind: 'rise' | 'set'; at: Date }[] {
  const observer = new Observer(lat, lon, 0)
  const end = from.getTime() + hours * 3600_000
  const out: { kind: 'rise' | 'set'; at: Date }[] = []
  for (const [kind, dir] of [['rise', 1], ['set', -1]] as const) {
    let t = from
    for (let i = 0; i < 4; i++) {
      const hit = SearchRiseSet(Body.Moon, observer, dir, t, (end - t.getTime()) / 86_400_000)
      if (!hit || hit.date.getTime() > end) break
      out.push({ kind, at: hit.date })
      t = new Date(hit.date.getTime() + 60_000)
    }
  }
  return out.sort((a, b) => a.at.getTime() - b.at.getTime())
}

/* ------------------------------------------------------- dome helpers */

/** A projector from J2000 catalogue places (RA hours, Dec °) to the local sky at one moment. */
export function skyPlacer(lat: number, lon: number, date: Date): (raH: number, dec: number) => SkyPlace {
  const rot = Rotation_EQJ_HOR(date, new Observer(lat, lon, 0))
  return (raH, dec) => {
    const h = HorizonFromVector(RotateVector(rot, VectorFromSphere(new Spherical(dec, raH * 15, 1), date)), 'normal')
    return { alt: h.lat, az: h.lon }
  }
}

export interface NightWindow {
  start: Date
  end: Date
  /** 'night': sunset to sunrise; 'polar-night' / 'polar-day': no rise or set, a 12-hour window round the moment. */
  kind: 'night' | 'polar-night' | 'polar-day'
}

/** Tonight from sunset to sunrise around a moment in (or the evening of) the night. */
export function nightWindow(lat: number, lon: number, at: Date): NightWindow {
  const observer = new Observer(lat, lon, 0)
  const up = bodyPlace(Body.Sun, at, observer).alt > -0.833
  const sunset = up ? SearchRiseSet(Body.Sun, observer, -1, at, 1) : SearchRiseSet(Body.Sun, observer, -1, at, -1.2)
  const sunrise = sunset ? SearchRiseSet(Body.Sun, observer, +1, sunset.date, 1.2) : null
  if (sunset && sunrise) return { start: sunset.date, end: sunrise.date, kind: 'night' }
  return {
    start: new Date(at.getTime() - 6 * 3600_000),
    end: new Date(at.getTime() + 6 * 3600_000),
    kind: up ? 'polar-day' : 'polar-night',
  }
}

const BODY_BY_NAME: Record<string, Body> = { Mercury: Body.Mercury, Venus: Body.Venus, Mars: Body.Mars, Jupiter: Body.Jupiter, Saturn: Body.Saturn, Moon: Body.Moon, Sun: Body.Sun }

/** Geocentric distance of a planet, the Moon or the Sun, in astronomical units. */
export function bodyDistanceAu(name: string, date: Date): number | null {
  const b = BODY_BY_NAME[name]
  return b ? GeoVector(b, date, true).Length() : null
}
