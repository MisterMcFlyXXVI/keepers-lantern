import type { SkinPalette, VintageSkin } from '../data/vintageGlobeSkins'
import { fetchAllmapsMeta } from './allmaps'
import { memoryStore } from './persisted'
import { isWorldSpan, mapIds, skinTiles, type WorldSkin } from './worldSkins'
import { fetchWithTimeout } from './net'

/**
 * Finds each gallery skin's map on Allmaps and remembers it.
 *
 * For a skin's curated queries, in turn, the browser asks
 * `https://annotations.allmaps.org/maps?q=…` and reads the map ids in the reply.
 * It reads each candidate's annotation and takes the first one that spans most
 * of the world. The id, title, extent and native zoom are cached in localStorage,
 * so the next visit wraps the globe at once. A skin with no match is remembered
 * for a day, then asked for again.
 */

const CACHE_KEY = 'kl_vintage_skin_ids_v1'
const MISS_TTL_MS = 24 * 60 * 60_000
const CANDIDATES_PER_QUERY = 6

interface Hit {
  mapId: string
  title: string
  archive: string
  bounds: [number, number, number, number]
  maxzoom: number
}
type Entry = Hit | { miss: number }

function readCache(): Record<string, Entry> {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    const v: unknown = raw ? JSON.parse(raw) : {}
    return v && typeof v === 'object' ? (v as Record<string, Entry>) : {}
  } catch {
    return {}
  }
}

function writeCache(id: string, e: Entry | null) {
  try {
    const all = readCache()
    if (e) all[id] = e
    else delete all[id]
    localStorage.setItem(CACHE_KEY, JSON.stringify(all))
  } catch {
    // Private mode: resolve again next visit.
  }
}

/**
 * The zoom at which the scan's own pixels are drawn one-to-one: past this, the
 * tiles only magnify. Allmaps is asked up to here, and MapLibre overzooms the
 * last level smoothly beyond it.
 */
export function nativeMaxZoom(width: number | undefined, bounds: [number, number, number, number]): number {
  const span = bounds[2] - bounds[0]
  if (!width || span <= 0) return 6
  const z = Math.log2((width * 360) / (span * 256))
  return Math.max(3, Math.min(10, Math.ceil(z)))
}

/**
 * Why a skin is not on the globe:
 *  - unreachable: the Allmaps annotation server did not answer;
 *  - no-match: it answered, but no map it offered covers most of the world;
 *  - tiles: the map was found, but its tiles would not load.
 */
export type UnavailableReason = 'unreachable' | 'no-match' | 'tiles'

export type ResolveState =
  | { state: 'idle' }
  | { state: 'resolving' }
  | { state: 'ready'; skin: WorldSkin }
  | { state: 'unavailable'; reason: UnavailableReason }

/** What is known of each gallery skin this visit. */
export const skinResolution = memoryStore<Record<string, ResolveState>>({})

const setState = (id: string, st: ResolveState) => skinResolution.set({ ...skinResolution.get(), [id]: st })

function toWorldSkin(v: VintageSkin, h: Hit): WorldSkin {
  return {
    id: h.mapId,
    title: h.title || v.title,
    year: String(v.year),
    archive: h.archive,
    tiles: skinTiles(h.mapId),
    bounds: h.bounds,
    maxzoom: h.maxzoom,
    gallery: { id: v.id, cartographer: v.cartographer, palette: v.palette },
  }
}

/** The cached map for a skin, if any (no network). */
export function cachedSkin(v: VintageSkin): WorldSkin | null {
  const e = readCache()[v.id]
  if (!e || !('mapId' in e) || (v.mapId && e.mapId !== v.mapId)) return null
  return toWorldSkin(v, e)
}

const inFlight = new Map<string, Promise<WorldSkin | null>>()

/** Finds the skin's map on Allmaps (cache first). Resolves to null when there is none. */
export function resolveSkin(v: VintageSkin): Promise<WorldSkin | null> {
  if (v.source !== 'allmaps') return Promise.resolve(null)
  let cached: Entry | undefined = readCache()[v.id]
  // A map id curated into the gallery outranks anything an earlier search cached.
  if (v.mapId && cached && !('mapId' in cached && cached.mapId === v.mapId)) cached = undefined
  if (cached && 'mapId' in cached) {
    const skin = toWorldSkin(v, cached)
    setState(v.id, { state: 'ready', skin })
    return Promise.resolve(skin)
  }
  if (cached && 'miss' in cached && Date.now() - cached.miss < MISS_TTL_MS) {
    setState(v.id, { state: 'unavailable', reason: 'no-match' })
    return Promise.resolve(null)
  }
  const running = inFlight.get(v.id)
  if (running) return running
  setState(v.id, { state: 'resolving' })
  const p = search(v)
    .then((hit) => {
      writeCache(v.id, hit ?? { miss: Date.now() })
      const skin = hit ? toWorldSkin(v, hit) : null
      setState(v.id, skin ? { state: 'ready', skin } : { state: 'unavailable', reason: 'no-match' })
      return skin
    })
    .catch(() => {
      // Allmaps unreachable: say so for this visit, but do not remember a miss.
      setState(v.id, { state: 'unavailable', reason: 'unreachable' })
      return null
    })
    .finally(() => inFlight.delete(v.id))
  inFlight.set(v.id, p)
  return p
}

/** A map's annotation, read into a cache entry, if it covers most of the world. */
async function hitFor(v: VintageSkin, id: string): Promise<Hit | null> {
  const meta = await fetchAllmapsMeta(id)
  if (!isWorldSpan(meta.bounds)) return null
  return {
    mapId: id,
    title: meta.title ?? v.title,
    archive: meta.archive ?? 'Allmaps · IIIF image',
    bounds: meta.bounds,
    maxzoom: nativeMaxZoom(meta.width, meta.bounds),
  }
}

async function search(v: VintageSkin): Promise<Hit | null> {
  // A map id curated into the gallery: no search needed.
  if (v.mapId) {
    const meta = await fetchAllmapsMeta(v.mapId)
    if (!meta.bounds) throw new Error('Allmaps unreachable')
    const hit = await hitFor(v, v.mapId)
    if (hit) return hit
  }
  let reached = false
  for (const q of v.queries) {
    let ids: string[]
    try {
      const r = await fetchWithTimeout(`https://annotations.allmaps.org/maps?q=${encodeURIComponent(q)}`, { timeout: 15_000 })
      if (!r.ok) continue
      reached = true
      ids = mapIds(await r.text(), CANDIDATES_PER_QUERY)
    } catch {
      continue
    }
    for (const id of ids) {
      const hit = await hitFor(v, id)
      if (hit) return hit
    }
  }
  if (!reached) throw new Error('Allmaps unreachable')
  return null
}

/** Forget a skin's cached map (its tiles stopped loading), so it is looked up afresh next visit. */
export function forgetSkin(galleryId: string) {
  writeCache(galleryId, null)
  setState(galleryId, { state: 'unavailable', reason: 'tiles' })
}

/**
 * The era tint laid on the built-in engraved globe: null for its own 17th-century
 * colours. Set when a gallery skin is chosen, so gaps in an Allmaps chart and a
 * chart that cannot load both show the engraved globe in that era's palette.
 */
export const antiqueTint = memoryStore<SkinPalette | null>(null)

/** The gallery card last chosen this visit (null: none, the built-in globe if it is showing). */
export const gallerySkinId = memoryStore<string | null>(null)
