import type { Feature, FeatureCollection, MultiPolygon, Polygon } from 'geojson'
import { findNation, INDIGENOUS_NATIONS, scopeRank, type IndigenousNation } from '../data/earth/indigenousNations'
import { memoryStore, persistedStore } from '../lib/persisted'
import { fetchWithTimeout } from '../lib/net'

/**
 * Indigenous Nations & Ancestral Territories: the bundled nations
 * (data/earth/indigenousNations) joined with Native Land Digital's live map.
 *
 * Where Native Land is asked, in order:
 *  1. The site's proxy, /api/native-land, which adds the site's free Native Land
 *     key (NATIVE_LAND_KEY, server only). Native Land has asked every request for
 *     a key since late 2024.
 *  2. Native Land's public endpoint directly, as published:
 *       https://native-land.ca/api/index.php?maps=territories
 *       https://native-land.ca/api/index.php?maps=territories,treaties,languages&position=lat,lon
 *     Used when the proxy is missing (local development, another host) or has no key.
 *  3. Nothing: the bundled nations answer alone, instantly and offline.
 *
 * Answers are kept for the visit in memory, the territories map in IndexedDB for a
 * week, so panning back and forth never asks twice.
 */

export const NATIVE_LAND_PROXY = '/api/native-land'
export const NATIVE_LAND_API = 'https://native-land.ca/api/index.php'
export const NATIVE_LAND_SITE = 'https://native-land.ca'

export const indigenousOn = persistedStore<boolean>('kl.indigenous.on', false, (v): v is boolean => typeof v === 'boolean')

/** Where the territories on the globe came from: the bundled nations only, or Native Land as well. */
export type IndigenousStatus = 'idle' | 'loading' | 'live' | 'bundled'
export const indigenousStatus = memoryStore<IndigenousStatus>('idle')

// --- The bundled nations at a point ----------------------------------------------------------

function inRing(lon: number, lat: number, ring: [number, number][]) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

function ringArea(ring: [number, number][]) {
  let a = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) a += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1])
  return Math.abs(a / 2)
}

const AREA = new Map(INDIGENOUS_NATIONS.map((n) => [n.id, n.rings.reduce((s, r) => s + ringArea(r), 0)]))

/** Bundled nations whose homeland holds the point: local nations first, then smaller before larger, confederacies last. */
export function nationsAt(lat: number, lon: number): IndigenousNation[] {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  return INDIGENOUS_NATIONS.filter((n) => n.rings.some((r) => inRing(lng, lat, r))).sort(
    (a, b) => scopeRank(a) - scopeRank(b) || (AREA.get(a.id) ?? 0) - (AREA.get(b.id) ?? 0),
  )
}

// --- Names ----------------------------------------------------------------------------------

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`]/g, '')
    .replace(/\(.*?\)/g, ' ')
    .toLowerCase()
    .replace(/[^a-z]+/g, ' ')
    .trim()

const NAME_INDEX = new Map<string, string>()
for (const n of INDIGENOUS_NATIONS) for (const name of [n.name, ...(n.altNames ?? [])]) NAME_INDEX.set(fold(name), n.id)

/** The bundled nation a Native Land territory name stands for, if any. */
export function curatedFor(name: string): IndigenousNation | undefined {
  const k = fold(name)
  const id = NAME_INDEX.get(k) ?? NAME_INDEX.get(k.split(' ')[0])
  return id ? findNation(id) : undefined
}

// --- Native Land at a point ----------------------------------------------------------------

export type NativeLandCategory = 'territories' | 'treaties' | 'languages'

export interface NativeLandEntry {
  category: NativeLandCategory
  name: string
  slug?: string
  color?: string
  /** Native Land's own page for the entry. */
  url?: string
}

export type HomelandSource = 'proxy' | 'native-land' | 'bundled'

export interface HomelandPill {
  name: string
  /** The bundled nation, whose full profile opens on a tap. */
  nation?: IndigenousNation
  /** Native Land's page, for a territory the atlas does not hold. */
  url?: string
}

export interface Homelands {
  /** Every nation at the point: local nations first, confederacies last. */
  nations: HomelandPill[]
  treaties: { name: string; url?: string; year?: string }[]
  languages: { name: string; url?: string }[]
  source: HomelandSource
}

const CATS = new Set<NativeLandCategory>(['territories', 'treaties', 'languages'])
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '')

/** Reads Native Land's answer, whether slimmed by the proxy or straight from their API. */
function readEntries(j: unknown): NativeLandEntry[] {
  const list: unknown[] = Array.isArray(j) ? j : j && typeof j === 'object' && Array.isArray((j as { features?: unknown }).features) ? (j as { features: unknown[] }).features : []
  const out: NativeLandEntry[] = []
  for (const raw of list) {
    if (!raw || typeof raw !== 'object') continue
    const r = raw as Record<string, unknown>
    const p = (r.properties && typeof r.properties === 'object' ? r.properties : r) as Record<string, unknown>
    const name = str(p.Name) || str(p.name)
    if (!name) continue
    const url = str(p.description) || str(p.url)
    let category = (str(r.category) || str(p.category)) as NativeLandCategory
    if (!CATS.has(category)) category = url.includes('/languages/') ? 'languages' : url.includes('/treaties/') ? 'treaties' : /treaty|purchase|cession/i.test(name) ? 'treaties' : 'territories'
    out.push({ category, name, slug: str(p.Slug) || str(p.slug) || undefined, color: str(p.color) || undefined, url: /^https:\/\//.test(url) ? url : undefined })
  }
  return out
}

/** Proxy or direct endpoint failed for this visit: don't keep asking. */
let proxyDown = false
let directDown = false
const atCache = new Map<string, Promise<{ entries: NativeLandEntry[]; source: HomelandSource } | null>>()

async function tryJson(url: string, signal?: AbortSignal): Promise<unknown> {
  const r = await fetchWithTimeout(url, { timeout: 8_000, signal, headers: { Accept: 'application/json' } })
  if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) {
    const err = new Error(`HTTP ${r.status}`) as Error & { status?: number }
    // A page instead of JSON means no proxy on this host (local development).
    err.status = r.ok ? 404 : r.status
    throw err
  }
  return r.json()
}

async function nativeLandAt(lat: number, lon: number, signal?: AbortSignal): Promise<{ entries: NativeLandEntry[]; source: HomelandSource } | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null
  const pos = `${lat.toFixed(4)},${lon.toFixed(4)}`
  if (!proxyDown) {
    try {
      const j = await tryJson(`${NATIVE_LAND_PROXY}?maps=territories,treaties,languages&position=${pos}`, signal)
      return { entries: readEntries(j), source: 'proxy' }
    } catch (e) {
      if (signal?.aborted) throw e
      // No proxy here, or no key set: go to Native Land directly from now on.
      const status = (e as { status?: number }).status
      if (status === 404 || status === 503 || status === undefined) proxyDown = true
    }
  }
  if (!directDown) {
    try {
      const j = await tryJson(`${NATIVE_LAND_API}?maps=territories,treaties,languages&position=${pos}`, signal)
      return { entries: readEntries(j), source: 'native-land' }
    } catch (e) {
      if (signal?.aborted) throw e
      directDown = true
    }
  }
  return null
}

const yearOf = (s: string) => /\b(1[0-9]{3}|20[0-9]{2})\b/.exec(s)?.[1]

/**
 * Indigenous homelands, treaties and languages at a point. The bundled nations
 * answer at once; Native Land adds what it maps there when it can be reached.
 * Never throws (except when the caller cancels).
 */
export async function homelandsAt(lat: number, lon: number, signal?: AbortSignal): Promise<Homelands> {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const local = nationsAt(lat, lng)
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`
  let live = atCache.get(key)
  if (!live) {
    live = nativeLandAt(lat, lng, signal).catch((e) => {
      atCache.delete(key)
      throw e
    })
    atCache.set(key, live)
  }
  const got = await live
  return composeHomelands(local, got?.entries ?? null, got?.source ?? 'bundled')
}

/** The bundled answer alone, for the first paint. */
export const bundledHomelands = (lat: number, lon: number): Homelands => composeHomelands(nationsAt(lat, lon), null, 'bundled')

function composeHomelands(local: IndigenousNation[], entries: NativeLandEntry[] | null, source: HomelandSource): Homelands {
  const seen = new Set(local.map((n) => n.id))
  const extra: HomelandPill[] = []
  const urls = new Map<string, string>()
  for (const e of entries ?? []) {
    if (e.category !== 'territories') continue
    const curated = curatedFor(e.name)
    if (curated) {
      if (e.url) urls.set(curated.id, e.url)
      if (seen.has(curated.id)) continue
      seen.add(curated.id)
      extra.push({ name: curated.name, nation: curated, url: e.url })
    } else if (!extra.some((x) => x.name === e.name)) extra.push({ name: e.name, url: e.url })
  }
  const pill = (n: IndigenousNation): HomelandPill => ({ name: n.name, nation: n, url: urls.get(n.id) })
  // Specific nations first; Native Land's territories among them; confederacies last.
  const nations = [
    ...local.filter((n) => n.scope !== 'confederacy').map(pill),
    ...extra.filter((p) => p.nation?.scope !== 'confederacy'),
    ...extra.filter((p) => p.nation?.scope === 'confederacy'),
    ...local.filter((n) => n.scope === 'confederacy').map(pill),
  ]

  let treaties: Homelands['treaties']
  let languages: Homelands['languages']
  if (entries) {
    treaties = entries.filter((e) => e.category === 'treaties').map((e) => ({ name: e.name, url: e.url, year: yearOf(e.name) }))
    languages = entries.filter((e) => e.category === 'languages').map((e) => ({ name: e.name, url: e.url }))
  } else {
    treaties = []
    languages = []
  }
  // The bundled nations' own treaties and language families, where Native Land has none to give.
  if (!treaties.length) {
    const t = new Map<string, { name: string; year?: string }>()
    for (const n of local) for (const x of n.treaties) if (/treaty|treaties|alliance/i.test(x.name) && !t.has(x.name)) t.set(x.name, { name: x.name, year: x.year })
    treaties = [...t.values()].sort((a, b) => (parseInt(a.year ?? '9999') || 9999) - (parseInt(b.year ?? '9999') || 9999))
  }
  const families = [...new Set(local.map((n) => n.languageFamily))]
  for (const f of families) if (!languages.some((l) => l.name === f)) languages.push({ name: f })
  return { nations, treaties, languages, source }
}

// --- Native Land's territories for the view -------------------------------------------------

export type TerritoryFeature = Feature<Polygon | MultiPolygon, { name: string; slug?: string; color?: string; url?: string }>

const CELL = 10
const WEEK_MS = 7 * 86_400_000
const cellMemory = new Map<string, Promise<TerritoryFeature[]>>()

// A small IndexedDB key-value store: the territories survive a reload for a week.
let dbp: Promise<IDBDatabase | null> | null = null
function db(): Promise<IDBDatabase | null> {
  dbp ??= new Promise((resolve) => {
    try {
      const req = indexedDB.open('kl-native-land', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('kv')
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
  return dbp
}

async function idbGet<T>(key: string): Promise<{ at: number; value: T } | null> {
  const d = await db()
  if (!d) return null
  return new Promise((resolve) => {
    try {
      const r = d.transaction('kv').objectStore('kv').get(key)
      r.onsuccess = () => resolve((r.result as { at: number; value: T } | undefined) ?? null)
      r.onerror = () => resolve(null)
    } catch {
      resolve(null)
    }
  })
}

async function idbPut(key: string, value: unknown): Promise<void> {
  const d = await db()
  if (!d) return
  try {
    d.transaction('kv', 'readwrite').objectStore('kv').put({ at: Date.now(), value }, key)
  } catch {
    /* storage full or blocked: memory only */
  }
}

/** The 10° cells a view covers, south-west corners. At most `max`; none when the view is wider. */
export function cellsFor(bounds: { west: number; south: number; east: number; north: number }, max = 12): string[] {
  const w = Math.floor(Math.max(-180, bounds.west) / CELL) * CELL
  const e = Math.min(180, bounds.east)
  const s = Math.floor(Math.max(-90, bounds.south) / CELL) * CELL
  const n = Math.min(90, bounds.north)
  const out: string[] = []
  for (let x = w; x < e; x += CELL) for (let y = s; y < n; y += CELL) out.push(`${x},${y}`)
  return out.length > max ? [] : out
}

const validFeatures = (j: unknown): TerritoryFeature[] =>
  (Array.isArray(j) ? j : j && typeof j === 'object' && Array.isArray((j as FeatureCollection).features) ? (j as FeatureCollection).features : []).flatMap((f): TerritoryFeature[] => {
    const g = (f as Feature)?.geometry
    if (!g || (g.type !== 'Polygon' && g.type !== 'MultiPolygon')) return []
    const p = ((f as Feature).properties ?? {}) as Record<string, unknown>
    const name = str(p.Name) || str(p.name)
    if (!name) return []
    const url = str(p.description) || str(p.url)
    return [{ type: 'Feature', geometry: g, properties: { name, slug: str(p.Slug) || str(p.slug) || undefined, color: str(p.color) || undefined, url: /^https:\/\//.test(url) ? url : undefined } }]
  })

function bboxTouches(f: TerritoryFeature, w: number, s: number, e: number, n: number) {
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates
  for (const poly of polys) for (const pt of poly[0] ?? []) if (pt[0] >= w && pt[0] <= e && pt[1] >= s && pt[1] <= n) return true
  return false
}

/** Native Land's whole territories map, straight from their API: once a visit at most, kept a week. */
let fullMap: Promise<TerritoryFeature[] | null> | null = null
function directFullMap(): Promise<TerritoryFeature[] | null> {
  fullMap ??= (async () => {
    const cached = await idbGet<TerritoryFeature[]>('full')
    if (cached && Date.now() - cached.at < WEEK_MS) return cached.value
    if (directDown) return null
    try {
      const r = await fetchWithTimeout(`${NATIVE_LAND_API}?maps=territories`, { timeout: 30_000, headers: { Accept: 'application/json' } })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const list = validFeatures(await r.json())
      if (!list.length) throw new Error('empty')
      void idbPut('full', list)
      return list
    } catch {
      directDown = true
      return null
    }
  })()
  return fullMap
}

async function loadCell(cell: string): Promise<TerritoryFeature[]> {
  const cached = await idbGet<TerritoryFeature[]>(`cell:${cell}`)
  if (cached && Date.now() - cached.at < WEEK_MS) return cached.value
  if (!proxyDown) {
    try {
      const list = validFeatures(await tryJson(`${NATIVE_LAND_PROXY}?maps=territories&cell=${cell}`))
      void idbPut(`cell:${cell}`, list)
      return list
    } catch (e) {
      const status = (e as { status?: number }).status
      if (status === 404 || status === 503 || status === undefined) proxyDown = true
      else throw e
    }
  }
  const all = await directFullMap()
  if (!all) throw new Error('Native Land unavailable')
  const [w, s] = cell.split(',').map(Number)
  return all.filter((f) => bboxTouches(f, w, s, w + CELL, s + CELL))
}

/**
 * Native Land's territories touching the given cells, each cell asked once a visit.
 * Resolves to null when Native Land cannot be reached at all (offline, or no key
 * and their public endpoint refused).
 */
export async function territoriesFor(cells: string[]): Promise<TerritoryFeature[] | null> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return null
  const lists = await Promise.all(
    cells.map((c) => {
      let p = cellMemory.get(c)
      if (!p) {
        p = loadCell(c)
        cellMemory.set(c, p)
        p.catch(() => cellMemory.delete(c))
      }
      return p.catch(() => null)
    }),
  )
  if (lists.every((l) => l === null)) return null
  const seen = new Set<string>()
  const out: TerritoryFeature[] = []
  for (const l of lists)
    for (const f of l ?? []) {
      const k = f.properties.slug || f.properties.name
      if (seen.has(k)) continue
      seen.add(k)
      out.push(f)
    }
  return out
}
