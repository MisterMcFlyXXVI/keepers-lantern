import { Body, Equator, Libration, MoonPhase, Observer, SearchMoonPhase, SiderealTime } from 'astronomy-engine'

/**
 * The astronomical tide: the equilibrium tide raised by the Moon and the Sun,
 * worked from their hour angles, declinations and distances with
 * astronomy-engine.
 *
 * For each body the semi-diurnal part of the tide-raising potential is
 *     (d̄ / d)³ · cos²δ · cos 2H
 * (H its local hour angle, δ its declination, d its distance), with the Sun's
 * pull 0.46 of the Moon's. High water in this model falls when the Moon crosses
 * the meridian, above or below; the two curves beat together into springs and
 * neaps. The smaller diurnal part, which makes one of the day's two tides
 * higher than the other at many ports, is left out.
 *
 * It gives the rhythm and the spring–neap cycle, not a harbour's heights or
 * times: real tides are delayed and reshaped by the ocean basins, so each port
 * has its own lag (the "establishment", printed on old charts as HWF&C, high
 * water at full and change). Never for navigation: use the official tables.
 */

const rad = Math.PI / 180
const MEAN_MOON_AU = 384_400 / 149_597_870.7
const SUN_RATIO = 0.46
const HOUR = 3600_000

export interface TidePoint {
  t: number
  /** Relative height: roughly −1.5 … +1.5, where ±1 is the Moon's mean semi-diurnal pull alone. */
  h: number
}

export interface TideTurn {
  t: number
  h: number
  kind: 'high' | 'low'
}

export type TidePhase = 'spring' | 'neap'

export interface TideReading {
  points: TidePoint[]
  turns: TideTurn[]
  now: number
  nowH: number
  rising: boolean
  nextHigh: TideTurn | null
  nextLow: TideTurn | null
  /** Moon–Sun elongation, 0–360° (0 new, 180 full). */
  phaseAngle: number
  phase: TidePhase
  /** The Sun and Moon's combined semi-diurnal pull, in units of the Moon's alone: 0.54 at neaps to 1.46 at springs. */
  pull: number
  /** Days to the nearest new or full Moon (negative: since), and to the nearest quarter. */
  daysFromSyzygy: number
  daysFromQuarter: number
  nextSpring: Date | null
  nextNeap: Date | null
  /** Earth–Moon distance, km, and whether the Moon is near perigee (a perigean or "king" tide when at springs). */
  moonKm: number
  perigean: boolean
}

const GEOCENTRE = new Observer(0, 0, 0)

function semiDiurnal(body: Body, date: Date, lon: number, gast: number) {
  const eq = Equator(body, date, GEOCENTRE, true, true)
  const H = (gast + lon - eq.ra * 15) * rad
  const δ = eq.dec * rad
  const mean = body === Body.Moon ? MEAN_MOON_AU : 1
  const k = (body === Body.Moon ? 1 : SUN_RATIO) * Math.pow(mean / eq.dist, 3)
  return k * Math.cos(δ) ** 2 * Math.cos(2 * H)
}

/**
 * Relative semi-diurnal tide height at a meridian and instant: ±1 is the
 * Moon's mean pull alone. (Latitude scales every height alike, by cos²φ, so it
 * changes no time and is left out of the relative curve.)
 */
export function tideHeight(_lat: number, lon: number, date: Date): number {
  const gast = SiderealTime(date) * 15
  return semiDiurnal(Body.Moon, date, lon, gast) + semiDiurnal(Body.Sun, date, lon, gast)
}

const norm360 = (a: number) => ((a % 360) + 360) % 360
/** The Moon gains about 12.19° a day on the Sun. */
const DEG_PER_DAY = 12.190749

/** A 24-hour curve from six hours ago to eighteen ahead, with the turns of the tide. */
export function readTide(lat: number, lon: number, now = new Date(), stepMin = 10): TideReading {
  const t0 = now.getTime() - 6 * HOUR
  const n = Math.round((24 * 60) / stepMin)
  const points: TidePoint[] = []
  for (let i = 0; i <= n; i++) {
    const t = t0 + i * stepMin * 60_000
    points.push({ t, h: tideHeight(lat, lon, new Date(t)) })
  }
  // Turns: local extremes, refined by a parabola through the three samples.
  const turns: TideTurn[] = []
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1].h
    const b = points[i].h
    const c = points[i + 1].h
    const high = b > a && b >= c
    const low = b < a && b <= c
    if (!high && !low) continue
    const denom = a - 2 * b + c
    const off = denom !== 0 ? (0.5 * (a - c)) / denom : 0
    const t = points[i].t + off * stepMin * 60_000
    turns.push({ t, h: tideHeight(lat, lon, new Date(t)), kind: high ? 'high' : 'low' })
  }
  const nowH = tideHeight(lat, lon, now)
  const rising = tideHeight(lat, lon, new Date(now.getTime() + 5 * 60_000)) > nowH
  const after = turns.filter((x) => x.t > now.getTime())
  const phaseAngle = MoonPhase(now)
  const pull = Math.sqrt(1 + SUN_RATIO ** 2 + 2 * SUN_RATIO * Math.cos(2 * phaseAngle * rad))

  // Signed degrees to the nearest syzygy (0/180) and quarter (90/270).
  const toSyz = ((norm360(phaseAngle) + 90) % 180) - 90
  const toQuarter = (norm360(phaseAngle) % 180) - 90
  const next = (target: number) => SearchMoonPhase(target, now, 40)?.date ?? null
  const earliest = (...ds: (Date | null)[]) => ds.filter((d): d is Date => !!d).sort((a, b) => a.getTime() - b.getTime())[0] ?? null
  const moonKm = Libration(now).dist_km
  const phase: TidePhase = Math.abs(toSyz) <= 45 ? 'spring' : 'neap'
  return {
    points,
    turns,
    now: now.getTime(),
    nowH,
    rising,
    nextHigh: after.find((x) => x.kind === 'high') ?? null,
    nextLow: after.find((x) => x.kind === 'low') ?? null,
    phaseAngle,
    phase,
    pull,
    // toSyz/toQuarter are degrees past the nearest one, so negate: positive means still to come.
    daysFromSyzygy: -toSyz / DEG_PER_DAY,
    daysFromQuarter: -toQuarter / DEG_PER_DAY,
    nextSpring: earliest(next(0), next(180)),
    nextNeap: earliest(next(90), next(270)),
    moonKm,
    perigean: moonKm < 365_000,
  }
}
