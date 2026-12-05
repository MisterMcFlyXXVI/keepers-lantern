import { fetchWithTimeout } from './net'
/**
 * Current conditions from the Open-Meteo forecast API (free, no key). Values
 * are the model's estimate for the current 15-minute step at the point, not a
 * ship's observation.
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
    `&current=${FIELDS.join(',')}&wind_speed_unit=kn&timezone=GMT`
  const res = await fetchWithTimeout(url, { signal, timeout: 12_000 })
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`)
  const json = (await res.json()) as { current?: Record<string, number | string | null> }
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
  }
  cache.set(key, { at: Date.now(), value })
  return value
}
