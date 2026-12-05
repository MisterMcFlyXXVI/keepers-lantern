import { LIGHTHOUSES } from '../data/lighthouses'
import { MARITIME_LANDMARKS } from '../data/maritimeLandmarks'
import { PIRATE_SITES } from '../data/pirates'
import { SHIPWRECKS } from '../data/shipwrecks'
import { VOYAGES } from '../data/voyages'
import { selectionKey, type Selection } from '../state'
import { isWaypoint } from './curves'
import { persistedStore } from './persisted'

/**
 * The Atlas Progress log: every featured lighthouse, wreck, pirate site,
 * voyage leg and nautical landmark the reader has opened, with the time it
 * was first charted. Kept in this browser under `kl_visited_v1`, and optionally
 * carried in the Saved Treasures backup file.
 */

/** Selection key ("lighthouse:eddystone", "waypoint:beagle:3", "osm:way/12") → first opened (ms). */
export type VisitedLog = Record<string, number>

export const VISITED_KEY = 'kl_visited_v1'

const isLog = (v: unknown): v is VisitedLog =>
  !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every((t) => typeof t === 'number' && Number.isFinite(t))

export const visited = persistedStore<VisitedLog>(VISITED_KEY, {}, isLog)

/** The key an explored place is logged under, or null for what is not logged (points, ships, cameras, other OSM features). */
export function visitKey(s: Selection | null): string | null {
  if (!s) return null
  switch (s.kind) {
    case 'lighthouse':
    case 'wreck':
    case 'pirate':
    case 'waypoint':
    case 'maritime':
      return selectionKey(s)
    case 'osm':
      return s.layer === 'landmark' ? `osm:${s.id}` : null
    default:
      return null
  }
}

/** Logs a place the first time it is opened; later openings keep the first date. */
export function markVisited(s: Selection | null) {
  const k = visitKey(s)
  if (!k || visited.get()[k]) return
  visited.set((v) => ({ ...v, [k]: Date.now() }))
}

export function firstVisit(s: Selection | null): number | undefined {
  const k = visitKey(s)
  return k ? visited.get()[k] : undefined
}

export function resetVisited() {
  visited.set({})
}

/** Merges a log from a backup file, keeping the earlier date for a place in both. Returns how many places were new. */
export function mergeVisited(incoming: unknown): number {
  if (!isLog(incoming)) return 0
  let added = 0
  visited.set((cur) => {
    const next = { ...cur }
    for (const [k, t] of Object.entries(incoming)) {
      if (!(k in next)) added++
      next[k] = k in next ? Math.min(next[k], t) : t
    }
    return next
  })
  return added
}

export const VOYAGE_LEGS = VOYAGES.reduce((n, v) => n + v.route.filter(isWaypoint).length, 0)

export interface AtlasProgress {
  lighthouses: [number, number]
  wrecks: [number, number]
  pirates: [number, number]
  legs: [number, number]
  /** Naval battles, straits and capes, islands, and observatories. */
  maritime: [number, number]
  /** Landmarks have no fixed total: they are streamed from OpenStreetMap. */
  landmarks: number
}

export function atlasProgress(log: VisitedLog): AtlasProgress {
  const has = (k: string) => k in log
  const keys = Object.keys(log)
  return {
    lighthouses: [LIGHTHOUSES.filter((l) => has(`lighthouse:${l.id}`)).length, LIGHTHOUSES.length],
    wrecks: [SHIPWRECKS.filter((w) => has(`wreck:${w.id}`)).length, SHIPWRECKS.length],
    pirates: [PIRATE_SITES.filter((p) => has(`pirate:${p.id}`)).length, PIRATE_SITES.length],
    legs: [keys.filter((k) => k.startsWith('waypoint:')).length, VOYAGE_LEGS],
    maritime: [MARITIME_LANDMARKS.filter((m) => has(`maritime:${m.id}`)).length, MARITIME_LANDMARKS.length],
    landmarks: keys.filter((k) => k.startsWith('osm:')).length,
  }
}
