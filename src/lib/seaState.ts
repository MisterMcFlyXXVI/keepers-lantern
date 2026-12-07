import { fetchWithTimeout } from './net'

/**
 * Open-Meteo Marine's current sea state for a position: water temperature,
 * surface current and swell. Inland points come back with nulls.
 */

export interface SeaState {
  waveHeightM: number | null
  wavePeriodS: number | null
  swellHeightM: number | null
  swellPeriodS: number | null
  /** The direction the primary swell comes from, degrees true. */
  swellFromDeg: number | null
  /** Peak period of the whole wave spectrum, seconds. */
  peakPeriodS: number | null
  /** Surface current speed in knots. */
  currentKn: number | null
  /** The set: the direction the current is flowing towards, degrees true. */
  currentSetDeg: number | null
  waterTempC: number | null
}

const cache = new Map<string, { at: number; value: SeaState }>()
const TTL = 10 * 60 * 1000

export async function fetchSeaState(lat: number, lon: number, signal?: AbortSignal): Promise<SeaState> {
  const la = lat.toFixed(2)
  const lo = (((((lon + 180) % 360) + 360) % 360) - 180).toFixed(2)
  const key = `${la},${lo}`
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL) return hit.value
  const url =
    `https://marine-api.open-meteo.com/v1/marine?latitude=${la}&longitude=${lo}` +
    `&current=wave_height,wave_period,wave_peak_period,swell_wave_height,swell_wave_direction,swell_wave_period,ocean_current_velocity,ocean_current_direction,sea_surface_temperature`
  const res = await fetchWithTimeout(url, { signal, timeout: 12_000 })
  if (!res.ok) throw new Error(`Open-Meteo Marine ${res.status}`)
  const json = (await res.json()) as { current?: Record<string, number | string | null> }
  const c = json.current ?? {}
  const n = (k: string) => (typeof c[k] === 'number' ? (c[k] as number) : null)
  const kmh = n('ocean_current_velocity')
  const value: SeaState = {
    waveHeightM: n('wave_height'),
    wavePeriodS: n('wave_period'),
    swellHeightM: n('swell_wave_height'),
    swellPeriodS: n('swell_wave_period'),
    // Open-Meteo gives wave directions as where they come from, as mariners name a swell.
    swellFromDeg: n('swell_wave_direction'),
    peakPeriodS: n('wave_peak_period'),
    currentKn: kmh === null ? null : kmh / 1.852,
    // Open-Meteo gives the direction the current is going towards (0° = flowing north),
    // which is the mariner's "set", so it is used as is.
    currentSetDeg: n('ocean_current_direction'),
    waterTempC: n('sea_surface_temperature'),
  }
  cache.set(key, { at: Date.now(), value })
  return value
}
