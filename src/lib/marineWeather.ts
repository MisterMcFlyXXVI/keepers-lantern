import { fetchWithTimeout } from './net'
/**
 * Current conditions and a 48-hour hourly outlook from the Open-Meteo forecast
 * API (free, no key). Values are the model's estimate at the point, not a ship's
 * observation.
 */
export interface Conditions {
  time: string
  cloudCover: number
  cloudLow: number
  cloudMid: number
  cloudHigh: number
  /** Knots (requested in knots from the API). */
  windKn: number
  /** Degrees true the wind blows FROM. */
  windFrom: number
  /** Surface pressure, hPa (= mb). */
  pressureHpa: number
  /** Metres. */
  visibilityM: number | null
  /** The next 48 hours, hour by hour (empty if the forecast could not be read). */
  hourly: HourlyPoint[]
}

export interface HourlyPoint {
  /** ms since epoch, UTC, on the hour. */
  time: number
  cloudLow: number
  cloudMid: number
  cloudHigh: number
  /** Metres, or null when the model gives none. */
  visibilityM: number | null
  windKn: number
}

const HOURLY = ['cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high', 'visibility', 'wind_speed_10m'] as const
export const FORECAST_HOURS = 48

function readHourly(h: Record<string, unknown> | undefined, now: number): HourlyPoint[] {
  if (!h || !Array.isArray(h.time)) return []
  const col = (k: string) => (Array.isArray(h[k]) ? (h[k] as (number | null)[]) : [])
  const [low, mid, high, vis, wind] = HOURLY.map(col)
  const hourStart = now - (now % 3600_000)
  const out: HourlyPoint[] = []
  ;(h.time as string[]).forEach((t, i) => {
    const time = Date.parse(`${t}Z`)
    if (!Number.isFinite(time) || time < hourStart || out.length >= FORECAST_HOURS) return
    const n = (a: (number | null)[]) => (typeof a[i] === 'number' ? (a[i] as number) : NaN)
    out.push({ time, cloudLow: n(low), cloudMid: n(mid), cloudHigh: n(high), visibilityM: typeof vis[i] === 'number' ? (vis[i] as number) : null, windKn: n(wind) })
  })
  return out
}

const FIELDS = [
  'cloud_cover',
  'cloud_cover_low',
  'cloud_cover_mid',
  'cloud_cover_high',
  'wind_speed_10m',
  'wind_direction_10m',
  'surface_pressure',
  'visibility',
] as const

const cache = new Map<string, { at: number; value: Conditions }>()
const TTL = 10 * 60 * 1000

export async function fetchConditions(lat: number, lon: number, signal?: AbortSignal): Promise<Conditions> {
  const la = lat.toFixed(2)
  const lo = (((((lon + 180) % 360) + 360) % 360) - 180).toFixed(2)
  const key = `${la},${lo}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}` +
    `&current=${FIELDS.join(',')}&hourly=${HOURLY.join(',')}&forecast_days=3&wind_speed_unit=kn&timezone=GMT`
  const res = await fetchWithTimeout(url, { signal, timeout: 12_000 })
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`)
  const json = (await res.json()) as { current?: Record<string, number | string | null>; hourly?: Record<string, unknown> }
  const c = json.current
  if (!c) throw new Error('No current conditions')
  const n = (k: string) => (typeof c[k] === 'number' ? (c[k] as number) : NaN)
  const value: Conditions = {
    time: String(c.time ?? ''),
    cloudCover: n('cloud_cover'),
    cloudLow: n('cloud_cover_low'),
    cloudMid: n('cloud_cover_mid'),
    cloudHigh: n('cloud_cover_high'),
    windKn: n('wind_speed_10m'),
    windFrom: n('wind_direction_10m'),
    pressureHpa: n('surface_pressure'),
    visibilityM: typeof c.visibility === 'number' ? c.visibility : null,
    hourly: readHourly(json.hourly, Date.now()),
  }
  cache.set(key, { at: Date.now(), value })
  return value
}
