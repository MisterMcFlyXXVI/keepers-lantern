import { fetchWithTimeout } from './net'
import { memoryStore } from './persisted'
import type { FeedStatus } from './scienceOverlays'

/**
 * NOAA's official wrecks & obstructions (Office of Coast Survey, AWOIS and ENC),
 * fetched through /api/noaa-wrecks one 1° cell at a time and kept in a small
 * least-recently-used cache, so panning back and forth asks NOAA once.
 */

export interface NoaaWreck {
  id: string
  name: string | null
  kind: string | null
  lat: number
  lon: number
  depth: number | null
  depthUnit: string | null
  yearSunk: number | null
  quality: string | null
  history: string | null
}

/** What the layer says under its switch, and the button that starts a fresh try. */
export const noaaWrecksStatus = memoryStore<FeedStatus>({ state: 'off' })
export const noaaWrecksRetry = memoryStore<number>(0)

export const NOAA_MIN_ZOOM = 7
const MAX_CELLS = 80

export interface WreckCell {
  wrecks: NoaaWreck[]
  /** NOAA held more than the 1,000 it returned for this square. */
  truncated: boolean
  /** The route or NOAA could not be reached. */
  failed: boolean
}

const cells = new Map<string, Promise<WreckCell>>()

export const cellKey = (w: number, s: number) => `${w},${s}`

const EMPTY: WreckCell = { wrecks: [], truncated: false, failed: true }

/** One cell's wrecks. A failure comes back flagged and is not kept, so a retry asks again. */
export function cellWrecks(w: number, s: number): Promise<WreckCell> {
  const key = cellKey(w, s)
  const hit = cells.get(key)
  if (hit) {
    // Most recently used goes to the end.
    cells.delete(key)
    cells.set(key, hit)
    return hit
  }
  const p = fetchWithTimeout(`/api/noaa-wrecks?cell=${key}`, { timeout: 20_000 })
    .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : null))
    .then((j: unknown): WreckCell => {
      const o = j && typeof j === 'object' ? (j as { wrecks?: unknown; truncated?: unknown }) : null
      if (!o || !Array.isArray(o.wrecks)) return EMPTY
      return { wrecks: o.wrecks as NoaaWreck[], truncated: o.truncated === true, failed: false }
    })
    .catch((): WreckCell => EMPTY)
  cells.set(key, p)
  while (cells.size > MAX_CELLS) cells.delete(cells.keys().next().value as string)
  void p.then((c) => {
    if (c.failed) cells.delete(key)
  })
  return p
}

/** The 1° cells covering a view, at most `max` of them, nearest the centre first. */
export function cellsFor([w, s, e, n]: [number, number, number, number], max = 16): [number, number][] {
  const out: [number, number][] = []
  const cx = (w + e) / 2
  const cy = (s + n) / 2
  for (let x = Math.floor(w); x < Math.ceil(e); x++)
    for (let y = Math.max(-90, Math.floor(s)); y < Math.min(90, Math.ceil(n)); y++) out.push([((((x + 180) % 360) + 360) % 360) - 180, y])
  out.sort((a, b) => Math.hypot(a[0] + 0.5 - cx, a[1] + 0.5 - cy) - Math.hypot(b[0] + 0.5 - cx, b[1] + 0.5 - cy))
  return out.slice(0, max)
}

/** The tags a NOAA wreck carries as a reading (an OpenStreetMap-shaped selection with source "noaa"). */
export function wreckTags(w: NoaaWreck): Record<string, string> {
  const t: Record<string, string> = { source: 'noaa' }
  if (w.kind) t['noaa:kind'] = w.kind
  if (w.depth !== null) t['noaa:depth'] = String(w.depth)
  if (w.depthUnit) t['noaa:depth_unit'] = w.depthUnit
  if (w.yearSunk !== null) t['noaa:year_sunk'] = String(w.yearSunk)
  if (w.quality) t['noaa:position_quality'] = w.quality
  if (w.history) t['noaa:history'] = w.history
  return t
}
