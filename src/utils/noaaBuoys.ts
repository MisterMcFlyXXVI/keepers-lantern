import { fetchWithTimeout } from '../lib/net'

/**
 * Live NOAA ocean buoys (NDBC), read through our own /api/ndbc endpoint, which
 * fetches NDBC's network-wide latest observations and caches them for 15 min.
 * The list is fetched once per visit, on first need, and reused for 15 min.
 */

export interface Buoy {
  id: string
  lat: number
  lon: number
  /** Observation time, ISO 8601 UTC. */
  time: string
  waveM: number | null
  waveFt: number | null
  periodS: number | null
  waterC: number | null
  waterF: number | null
  windKn: number | null
  /** Absent from answers cached before gusts were added. */
  gustKn?: number | null
  pressureHpa: number | null
}

export interface NearBuoy {
  buoy: Buoy
  distanceNm: number
  /** Bearing from the reading's place to the buoy, degrees true. */
  bearingDeg: number
}

/** How far a buoy may be from the place and still be shown. */
export const BUOY_RANGE_NM = 100
/** An observation older than this no longer counts as live. */
const MAX_AGE_MS = 6 * 3600_000
const KEEP_MS = 15 * 60_000

/** NDBC's answers, or the news that the endpoint could not be reached. */
export interface BuoyReading {
  list: Buoy[]
  failed: boolean
}

let cached: { at: number; list: Promise<BuoyReading> } | null = null

/** Every reporting NDBC buoy; `failed` is set when the endpoint is unreachable (local development, NDBC down). */
export function fetchBuoys(): Promise<BuoyReading> {
  if (cached && Date.now() - cached.at < KEEP_MS) return cached.list
  const list = fetchWithTimeout('/api/ndbc', { timeout: 15_000 })
    .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null))
    .then((j: unknown): BuoyReading => {
      const buoys = j && typeof j === 'object' ? (j as { buoys?: unknown }).buoys : null
      if (!Array.isArray(buoys)) return { list: [], failed: true }
      return { list: (buoys as Buoy[]).filter((b) => b && typeof b.lat === 'number' && typeof b.lon === 'number'), failed: false }
    })
    .catch((): BuoyReading => ({ list: [], failed: true }))
  // A failed read is not kept, so the next reading asks again.
  list.then((r) => {
    if (r.failed) cached = null
  })
  cached = { at: Date.now(), list }
  return list
}

const R_NM = 3440.065
const rad = (d: number) => (d * Math.PI) / 180

function distanceNm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const dφ = rad(bLat - aLat)
  const dλ = rad(bLon - aLon)
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dλ / 2) ** 2
  return 2 * R_NM * Math.asin(Math.min(1, Math.sqrt(h)))
}

function bearing(aLat: number, aLon: number, bLat: number, bLon: number) {
  const φ1 = rad(aLat)
  const φ2 = rad(bLat)
  const dλ = rad(bLon - aLon)
  const y = Math.sin(dλ) * Math.cos(φ2)
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(dλ)
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360
}

/**
 * The nearest live buoy within BUOY_RANGE_NM that measures the sea (wave height,
 * period or water temperature), or null. Land weather stations in the NDBC list
 * that report only wind and pressure are passed over.
 */
export function nearestBuoy(buoys: Buoy[], lat: number, lon: number, now = Date.now()): NearBuoy | null {
  let best: NearBuoy | null = null
  for (const b of buoys) {
    if (b.waveM === null && b.periodS === null && b.waterC === null) continue
    const t = Date.parse(b.time)
    if (!Number.isFinite(t) || now - t > MAX_AGE_MS) continue
    const d = distanceNm(lat, lon, b.lat, b.lon)
    if (d > BUOY_RANGE_NM || (best && d >= best.distanceNm)) continue
    best = { buoy: b, distanceNm: d, bearingDeg: bearing(lat, lon, b.lat, b.lon) }
  }
  return best
}
