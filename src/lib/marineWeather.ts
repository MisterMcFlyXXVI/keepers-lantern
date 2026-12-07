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
  /** Pressure reduced to mean sea level, hPa: what a ship's barometer is read against. */
  pressureMslHpa: number
  /** Relative humidity at 2 m, %. */
  humidity: number
  /** WMO present-weather code (0 clear … 95–99 thunderstorm), or NaN. */
  weatherCode: number
  /** Precipitation in the last hour, mm. */
  precipMm: number
  /** Air temperature at 2 m, °C. */
  tempC: number
  /** Metres. */
  visibilityM: number | null
  /** The next 48 hours, hour by hour (empty if the forecast could not be read). */
  hourly: HourlyPoint[]
  /** Change in sea-level pressure over the last three hours, hPa (the barometric tendency), or NaN. */
  pressureTendency3h: number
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
  /** Air temperature and dew point at 2 m, °C (NaN when missing): their spread is the fog risk. */
  tempC: number
  dewC: number
}

const HOURLY = ['cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high', 'visibility', 'wind_speed_10m', 'pressure_msl', 'temperature_2m', 'dewpoint_2m'] as const
export const FORECAST_HOURS = 48

function readHourly(h: Record<string, unknown> | undefined, now: number): HourlyPoint[] {
  if (!h || !Array.isArray(h.time)) return []
  const col = (k: string) => (Array.isArray(h[k]) ? (h[k] as (number | null)[]) : [])
  const [low, mid, high, vis, wind, , temp, dew] = HOURLY.map(col)
  const hourStart = now - (now % 3600_000)
  const out: HourlyPoint[] = []
  ;(h.time as string[]).forEach((t, i) => {
    const time = Date.parse(`${t}Z`)
    if (!Number.isFinite(time) || time < hourStart || out.length >= FORECAST_HOURS) return
    const n = (a: (number | null)[]) => (typeof a[i] === 'number' ? (a[i] as number) : NaN)
    out.push({ time, cloudLow: n(low), cloudMid: n(mid), cloudHigh: n(high), visibilityM: typeof vis[i] === 'number' ? (vis[i] as number) : null, windKn: n(wind), tempC: n(temp), dewC: n(dew) })
  })
  return out
}

/** Sea-level pressure now less three hours ago, from the hourly series (which starts a day back). */
function readTendency(h: Record<string, unknown> | undefined, now: number): number {
  if (!h || !Array.isArray(h.time) || !Array.isArray(h.pressure_msl)) return NaN
  const times = (h.time as string[]).map((t) => Date.parse(`${t}Z`))
  const p = h.pressure_msl as (number | null)[]
  const hourStart = now - (now % 3600_000)
  const at = (t: number) => {
    const i = times.indexOf(t)
    return i >= 0 && typeof p[i] === 'number' ? (p[i] as number) : NaN
  }
  return at(hourStart) - at(hourStart - 3 * 3600_000)
}

const FIELDS = [
  'cloud_cover',
  'cloud_cover_low',
  'cloud_cover_mid',
  'cloud_cover_high',
  'wind_speed_10m',
  'wind_direction_10m',
  'surface_pressure',
  'pressure_msl',
  'relative_humidity_2m',
  'weather_code',
  'precipitation',
  'temperature_2m',
  'visibility',
] as const

const cache = new Map<string, { at: number; value: Conditions }>()
const TTL = 10 * 60 * 1000

/** Conditions already fetched for this position in the last few minutes, without asking the network. */
export function peekConditions(lat: number, lon: number): Conditions | null {
  const key = `${lat.toFixed(2)},${(((((lon + 180) % 360) + 360) % 360) - 180).toFixed(2)}`
  const hit = cache.get(key)
  return hit && Date.now() - hit.at < TTL ? hit.value : null
}

export async function fetchConditions(lat: number, lon: number, signal?: AbortSignal): Promise<Conditions> {
  const la = lat.toFixed(2)
  const lo = (((((lon + 180) % 360) + 360) % 360) - 180).toFixed(2)
  const key = `${la},${lo}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${lo}` +
    `&current=${FIELDS.join(',')}&hourly=${HOURLY.join(',')}&past_days=1&forecast_days=3&wind_speed_unit=kn&timezone=GMT`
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
    pressureMslHpa: n('pressure_msl'),
    humidity: n('relative_humidity_2m'),
    weatherCode: n('weather_code'),
    precipMm: n('precipitation'),
    tempC: n('temperature_2m'),
    visibilityM: typeof c.visibility === 'number' ? c.visibility : null,
    hourly: readHourly(json.hourly, Date.now()),
    pressureTendency3h: readTendency(json.hourly, Date.now()),
  }
  cache.set(key, { at: Date.now(), value })
  return value
}
