import { fetchWithTimeout } from './net'

/**
 * Real harmonic tide predictions from the nearest NOAA CO-OPS station, through
 * our /api/tides route. Only asked for in and around U.S. waters; elsewhere,
 * and whenever NOAA has no station near, the app keeps its astronomical curve.
 */

export interface NoaaTurn {
  /** Epoch ms. */
  t: number
  ft: number
  m: number
  type: 'H' | 'L'
}

export interface NoaaTides {
  station: { id: string; name: string; state: string; lat: number; lon: number }
  distanceNm: number
  turns: NoaaTurn[]
}

/** Coarse boxes around U.S. coasts and territories with CO-OPS stations. */
const BOXES: [number, number, number, number][] = [
  // [west, south, east, north]
  [-180, 15, -60, 72], // the mainland, Alaska, Hawaii and the Caribbean
  [-172, -16, -168, -13], // American Samoa
  [144, 12, 147, 21], // Guam and the Northern Marianas
  [160, 4, 180, 30], // Wake, Kwajalein and the central Pacific
]

export const inUsWaters = (lat: number, lon: number) => BOXES.some(([w, s, e, n]) => lon >= w && lon <= e && lat >= s && lat <= n)

/** A NOAA answer, or the news that NOAA could not be reached (the two look the same to the card otherwise). */
export interface NoaaTidesResult {
  tides: NoaaTides | null
  failed: boolean
}

const cache = new Map<string, Promise<NoaaTidesResult>>()

export function fetchNoaaTides(lat: number, lon: number): Promise<NoaaTidesResult> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
  let hit = cache.get(key)
  if (hit) return hit
  hit = fetchWithTimeout(`/api/tides?lat=${lat.toFixed(2)}&lon=${lon.toFixed(2)}`, { timeout: 15_000 })
    .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null))
    .then((j: unknown): NoaaTidesResult => {
      const o = j as { station?: NoaaTides['station'] | null; distanceNm?: number; predictions?: { t: string; ft: number; m: number; type: 'H' | 'L' }[] } | null
      // A null station is a real answer (no station within 30 nm); no JSON is a failure.
      if (!o || !('station' in o) || !Array.isArray(o.predictions)) return { tides: null, failed: true }
      const turns = o.predictions.map((p) => ({ t: Date.parse(p.t), ft: p.ft, m: p.m, type: p.type })).filter((p) => Number.isFinite(p.t))
      if (!o.station || !turns.length) return { tides: null, failed: false }
      return { tides: { station: o.station, distanceNm: o.distanceNm ?? 0, turns }, failed: false }
    })
    .catch((): NoaaTidesResult => ({ tides: null, failed: true }))
  if (cache.size > 200) cache.clear()
  cache.set(key, hit)
  // Forget failures and answers older than half an hour.
  void hit.then((v) => window.setTimeout(() => cache.delete(key), v.tides ? 30 * 60_000 : 0))
  return hit
}
