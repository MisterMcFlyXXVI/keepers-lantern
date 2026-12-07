import { memoryStore } from './persisted'
import { fetchWithTimeout } from './net'
import type { FeedStatus } from './scienceOverlays'

/** Live Transoceanic Aircraft (OpenSky Network via /api/opensky): off by default. */
export const aircraftOn = memoryStore<boolean>(false)
export const aircraftStatus = memoryStore<FeedStatus>({ state: 'off' })
/** Bumped by "Try again" in the panel: the layer starts its poll afresh. */
export const aircraftRetry = memoryStore<number>(0)

export interface Aircraft {
  id: string
  callsign: string
  country: string
  lon: number
  lat: number
  altM: number
  speedKn: number | null
  trackDeg: number | null
}

/** The latest snapshot, by ICAO address, so a reading can follow its aircraft. */
export const aircraftById = new Map<string, Aircraft>()

export async function fetchAircraft(): Promise<{ list: Aircraft[]; error?: string; quota?: boolean }> {
  try {
    const r = await fetchWithTimeout('/api/opensky', { timeout: 20_000 })
    const j = (await r.json().catch(() => null)) as { aircraft?: unknown[][]; error?: string; quota?: boolean } | null
    if (!r.ok || !j || !Array.isArray(j.aircraft))
      return { list: [], error: j?.error ?? 'OpenSky can’t be reached just now.', quota: j?.quota === true }
    const list = j.aircraft.flatMap((a) => {
      if (!Array.isArray(a) || typeof a[3] !== 'number' || typeof a[4] !== 'number') return []
      return [
        {
          id: String(a[0]),
          callsign: String(a[1] ?? ''),
          country: String(a[2] ?? ''),
          lon: a[3],
          lat: a[4],
          altM: typeof a[5] === 'number' ? a[5] : 0,
          speedKn: typeof a[6] === 'number' ? a[6] : null,
          trackDeg: typeof a[7] === 'number' ? a[7] : null,
        },
      ]
    })
    aircraftById.clear()
    for (const a of list) aircraftById.set(a.id, a)
    return { list }
  } catch {
    return { list: [], error: 'OpenSky can’t be reached just now.' }
  }
}
