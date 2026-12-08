import { BUILTIN_STYLES, nearestStyle, type VintageSkin } from '../data/maps/vintageGlobeSkins'
import { collectionOfHost, discoverWorldMaps, placeTitle, worldGeometryOk, isWorldFootprint, resolveMapDetails, type AllmapsHit, type MapDetails } from '../utils/allmapsDiscovery'
import { fetchAllmapsMeta } from './allmaps'
import { memoryStore, persistedStore } from './persisted'
import { periodYear, skinTiles, type WorldSkin } from './worldSkins'

/**
 * The live half of the Vintage Globe Gallery.
 *
 * On first use the browser asks Allmaps for every map over 0°, 0°
 * (`?intersects=0,0&limit=100`) and keeps the world maps: footprints at least
 * 250° wide and 100° tall. The list is cached in localStorage for a week, so a
 * later visit shows it at once (and offline). The 24 catalogue maps are matched
 * against it by cartographer and keywords; one with a curated Allmaps id loads
 * directly.
 */

// v3: lists kept by the stricter geometry check (v2) or none (v1) are not reused.
const CACHE_KEY = 'kl_allmaps_world_maps_v3'
const CACHE_TTL_MS = 7 * 24 * 60 * 60_000

export type LiveState =
  | { state: 'idle' }
  | { state: 'loading'; maps: WorldSkin[] }
  | { state: 'done'; maps: WorldSkin[]; stale?: boolean }
  | { state: 'error'; maps: WorldSkin[] }

/** Allmaps world maps found this visit (or cached from an earlier one). */
export const liveWorldMaps = memoryStore<LiveState>({ state: 'idle' })

/**
 * The zoom at which the scan's own pixels are drawn one-to-one: past this, the
 * tiles only magnify. Allmaps is asked up to here, and MapLibre overzooms beyond.
 */
export function nativeMaxZoom(width: number | undefined, bounds: [number, number, number, number]): number {
  const span = bounds[2] - bounds[0]
  if (!width || span <= 0) return 6
  const z = Math.log2((width * 360) / (span * 256))
  return Math.max(3, Math.min(10, Math.ceil(z)))
}

function liveSkin(h: AllmapsHit): WorldSkin {
  const year = periodYear(h.title) ?? ''
  return {
    id: h.id,
    title: h.title,
    year,
    archive: h.archive ?? 'Allmaps · IIIF image',
    tiles: skinTiles(h.id),
    bounds: h.bounds,
    maxzoom: nativeMaxZoom(h.width, h.bounds),
    ...(h.manifestId ? { manifestId: h.manifestId } : {}),
    gallery: { id: `live-${h.id}`, cartographer: h.archive ? `${h.archive} · via Allmaps` : 'via Allmaps', style: nearestStyle(parseInt(year, 10) || undefined) },
  }
}

function readCache(): { at: number; maps: WorldSkin[] } | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null')
    if (v && typeof v === 'object' && Array.isArray((v as { maps?: unknown }).maps)) {
      const c = v as { at: number; maps: WorldSkin[] }
      // Lists saved by earlier versions may hold stand-in titles ("Map from <domain>", or the
      // archive inside a world title): give those the footprint title now made instead.
      const stale = (t: string) => /^Map (from|of) /.test(t) || /World (Chart|Projection|Planisphere) \(.*\) · .*#[0-9a-f]{4}$/.test(t)
      return { at: c.at, maps: c.maps.map((m) => (stale(m.title) ? { ...m, title: placeTitle(m.bounds, m.id) } : m)) }
    }
  } catch {
    // Unreadable: ask again.
  }
  return null
}

function writeCache(maps: WorldSkin[]) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), maps }))
    localStorage.removeItem('kl_allmaps_world_maps_v1')
    localStorage.removeItem('kl_allmaps_world_maps_v2')
  } catch {
    // Private mode: ask again next visit.
  }
}

/** Maps whose tiles would not load this visit: kept off the list. */
const failedMaps = new Set<string>()
const keep = (maps: WorldSkin[]) => maps.filter((m) => !failedMaps.has(m.id))

let running: Promise<void> | null = null

/** Finds Allmaps' world maps: once per visit (cache first), or again when `force`d. */
export function loadLiveWorldMaps(force = false): Promise<void> {
  if (running) return running
  const cur = liveWorldMaps.get()
  if (!force && (cur.state === 'done' || cur.state === 'loading')) return Promise.resolve()
  const cached = readCache()
  if (!force && cached && Date.now() - cached.at < CACHE_TTL_MS) {
    liveWorldMaps.set({ state: 'done', maps: keep(cached.maps) })
    resolveMapDetails(cached.maps)
    return Promise.resolve()
  }
  liveWorldMaps.set({ state: 'loading', maps: keep(cached?.maps ?? []) })
  running = discoverWorldMaps()
    .then((hits) => {
      const maps = hits.map(liveSkin)
      writeCache(maps)
      liveWorldMaps.set({ state: 'done', maps: keep(maps) })
      resolveMapDetails(maps)
    })
    .catch(() => {
      // Unreachable: an older list, if there is one, still serves.
      liveWorldMaps.set(cached?.maps.length ? { state: 'done', maps: keep(cached.maps), stale: true } : { state: 'error', maps: [] })
    })
    .finally(() => {
      running = null
    })
  return running
}

/**
 * A live world map with what its archive's catalogue says: the real title, date,
 * maker and collection, once its IIIF manifest has been read.
 */
export function withDetails(m: WorldSkin, d: MapDetails | undefined): WorldSkin {
  if (!d || (!d.title && !d.placeTitle && !d.date && !d.creator && !d.collection)) return m
  const year = (d.date && periodYear(d.date)) || m.year || (d.date?.match(/\b1[0-9]{3}\b/)?.[0] ?? '')
  const collection = d.collection ?? collectionOfHost(m.archive)
  const credit = [d.creator, collection ?? `${m.archive} · via Allmaps`].filter(Boolean).join(' · ')
  return {
    ...m,
    title: d.title ?? d.placeTitle ?? m.title,
    year,
    archive: collection ?? m.archive,
    gallery: m.gallery && m.gallery.id.startsWith('live-') ? { ...m.gallery, cartographer: credit, style: nearestStyle(parseInt(year, 10) || undefined) } : m.gallery,
  }
}

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')

/** The Allmaps world map that a catalogue card names, if Allmaps has it. */
export function matchCatalogue(v: VintageSkin, maps: WorldSkin[]): WorldSkin | null {
  const surname = fold(v.cartographer).trim().split(' ').pop() ?? ''
  const words = (k: string) => fold(k).split(' ').filter((w) => w.length > 3 && !/^\d+$/.test(w))
  for (const m of maps) {
    const t = ` ${fold(m.title)} `
    const bySurname = surname.length > 3 && t.includes(` ${surname} `)
    const byKeyword = v.keywords.some((k) => {
      const ws = words(k)
      return ws.length >= 2 && ws.every((w) => t.includes(` ${w} `))
    })
    if (bySurname || byKeyword) return catalogueSkin(v, m)
  }
  return null
}

const catalogueSkin = (v: VintageSkin, m: WorldSkin): WorldSkin => ({
  ...m,
  year: m.year || String(v.year),
  gallery: { id: v.id, cartographer: v.cartographer, style: v.style },
})

/** Curated Allmaps ids, read once each. */
const curated = new Map<string, Promise<WorldSkin | null>>()

/** A catalogue map with a curated Allmaps id, if its annotation loads and spans the world. */
export function curatedSkin(v: VintageSkin): Promise<WorldSkin | null> {
  if (!v.mapId) return Promise.resolve(null)
  const id = v.mapId
  let p = curated.get(id)
  if (!p) {
    p = Promise.all([fetchAllmapsMeta(id), worldGeometryOk(id)]).then(([meta, clean]) => {
      if (!clean || !meta.bounds || !isWorldFootprint(meta.bounds) || failedMaps.has(id)) return null
      return catalogueSkin(v, {
        id,
        title: meta.title ?? v.title,
        year: String(v.year),
        archive: meta.archive ?? 'Allmaps · IIIF image',
        tiles: skinTiles(id),
        bounds: meta.bounds,
        maxzoom: nativeMaxZoom(meta.width, meta.bounds),
      })
    })
    curated.set(id, p)
  }
  return p
}

/** A map whose tiles would not load: off the live list, and its card falls back to its built-in style. */
export function dropLiveMap(id: string) {
  failedMaps.add(id)
  curated.delete(id)
  const s = liveWorldMaps.get()
  if (s.state !== 'idle') liveWorldMaps.set({ ...s, maps: keep(s.maps) } as LiveState)
}

/** The built-in style on the globe when the base map is the vintage globe: persisted. */
export const vectorSkin = persistedStore<string>('kl_vintage_vector_skin_v1', 'antiquarian-engraved', (v): v is string => typeof v === 'string' && v in BUILTIN_STYLES)

/** The gallery card last chosen this visit (null: none chosen yet). */
export const gallerySkinId = memoryStore<string | null>(null)
