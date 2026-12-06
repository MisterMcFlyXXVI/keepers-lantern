import { fetchWithTimeout } from '../lib/net'
import { memoryStore } from '../lib/persisted'
import { oceanAt, seaAt } from '../data/seaRegions'
import { landAt } from '../lib/landLookup'

/**
 * Allmaps' live geospatial database, asked by place.
 *
 * Allmaps has no text search, so maps are found by where they lie:
 * `https://annotations.allmaps.org/maps?intersects=<lon>,<lat>&limit=<n>` returns
 * an AnnotationPage of every georeferenced map whose footprint covers that point.
 * Each item is read defensively: its 16-hex map id from the annotation's `id`, a
 * title from the IIIF canvas or manifest label, and a bounding box from the
 * coordinates in `body.features` (and any `bbox` the reply gives).
 */

export interface AllmapsHit {
  /** Allmaps map id: 16 hex digits. */
  id: string
  /** Label from the IIIF canvas or manifest; else a title made from the footprint and archive. */
  title: string
  /** Host of the archive's IIIF image server, when known. */
  archive?: string
  /** [west, south, east, north] of the map's footprint. */
  bounds: [number, number, number, number]
  /** Footprint in square degrees: a rough measure of how much of the world the map covers. */
  area: number
  /** The footprint's corner points, as the annotation gives them, for the outline on the globe. */
  ring?: [number, number][]
  /** Pixel width of the scan, when the annotation gives it. */
  width?: number
  tiles: string
  /** The parent IIIF Presentation Manifest, when the annotation names it. */
  manifestId?: string
  /** The IIIF image the map was warped from (`target.source.id`). */
  imageUrl?: string
  /** True while the title is only made from the footprint and archive, until a catalogue label is read. */
  placeholder: boolean
}

type Json = Record<string, unknown>

export const allmapsTiles = (id: string) => `https://allmaps.xyz/maps/${id}/{z}/{x}/{y}.png`

const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v)

function labelText(label: unknown): string | undefined {
  if (!label) return undefined
  if (typeof label === 'string') return label.trim() || undefined
  if (Array.isArray(label)) {
    for (const l of label) {
      const t = labelText(l)
      if (t) return t
    }
    return undefined
  }
  if (isObj(label)) {
    // IIIF v2 value object: { "@value": "…", "@language": "en" }.
    if ('@value' in label) return labelText(label['@value'])
    // IIIF v3 language map: { en: [...] } or { none: [...] }; English first.
    for (const k of ['en', 'none', ...Object.keys(label).filter((k) => !k.startsWith('@'))]) {
      const t = labelText(label[k])
      if (t) return t
    }
  }
  return undefined
}

/** The outermost label up a `partOf` chain (manifest before canvas). */
function partOfLabel(node: unknown, depth = 0): string | undefined {
  if (!isObj(node) || depth > 6) return undefined
  const parents = Array.isArray(node.partOf) ? node.partOf : isObj(node.partOf) ? [node.partOf] : []
  for (const p of parents) {
    const t = partOfLabel(p, depth + 1)
    if (t) return t
  }
  return labelText(node.label)
}

const partsOf = (node: Json): unknown[] => (Array.isArray(node.partOf) ? node.partOf : isObj(node.partOf) ? [node.partOf] : [])

/**
 * The IIIF Presentation Manifest a node belongs to: the first `partOf` up the chain
 * typed as a Manifest, else the outermost `partOf` id.
 */
function manifestOf(node: unknown, depth = 0): string | undefined {
  if (!isObj(node) || depth > 6) return undefined
  let outer: string | undefined
  for (const p of partsOf(node)) {
    if (!isObj(p)) continue
    const id = typeof p.id === 'string' ? p.id : typeof p['@id'] === 'string' ? (p['@id'] as string) : undefined
    const type = String(p.type ?? p['@type'] ?? '')
    if (id && /manifest/i.test(type)) return id
    outer = manifestOf(p, depth + 1) ?? outer ?? id
  }
  return outer
}

function hostOf(id: unknown): string | undefined {
  if (typeof id !== 'string') return undefined
  try {
    return new URL(id).hostname.replace(/^(www|iiif|images?|tiles?)\./, '')
  } catch {
    return undefined
  }
}

/** Every [lon, lat] pair inside a GeoJSON coordinates array, however deeply nested. */
function collectPairs(c: unknown, out: [number, number][], depth = 0) {
  if (!Array.isArray(c) || depth > 6) return
  if (c.length >= 2 && typeof c[0] === 'number' && typeof c[1] === 'number') {
    const [lon, lat] = c as number[]
    if (Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lat) <= 90 && Math.abs(lon) <= 540) out.push([lon, lat])
    return
  }
  for (const x of c) collectPairs(x, out, depth + 1)
}

function boundsOf(pairs: [number, number][]): [number, number, number, number] | undefined {
  if (!pairs.length) return undefined
  let w = Infinity
  let s = Infinity
  let e = -Infinity
  let n = -Infinity
  for (const [lon, lat] of pairs) {
    w = Math.min(w, lon)
    e = Math.max(e, lon)
    s = Math.min(s, lat)
    n = Math.max(n, lat)
  }
  return [Math.max(-180, w), Math.max(-85, s), Math.min(180, e), Math.min(85, n)]
}

const validBbox = (b: unknown): b is [number, number, number, number] =>
  Array.isArray(b) && b.length >= 4 && b.slice(0, 4).every((v) => typeof v === 'number' && Number.isFinite(v)) && b[2] > b[0] && b[3] > b[1]

/** A short readable extent, for maps with no label: "12°N–40°N, 70°W–10°E". */
export function extentLabel([w, s, e, n]: [number, number, number, number]): string {
  const lat = (v: number) => `${Math.abs(Math.round(v))}°${v >= 0 ? 'N' : 'S'}`
  const lon = (v: number) => `${Math.abs(Math.round(v))}°${v >= 0 ? 'E' : 'W'}`
  return `${lat(s)}–${lat(n)}, ${lon(w)}–${lon(e)}`
}

/** One AnnotationPage item read into a hit; null when it carries no map id or no footprint. */
export function parseMapItem(item: unknown): AllmapsHit | null {
  if (!isObj(item)) return null
  const idText = [item.id, (item as Json)['@id'], item.target && isObj(item.target) ? item.target.id : undefined].find((v) => typeof v === 'string') as string | undefined
  const id = idText?.match(/maps\/([0-9a-f]{16})\b/)?.[1] ?? (typeof item.id === 'string' && /^[0-9a-f]{16}$/.test(item.id) ? item.id : undefined)
  if (!id) return null
  const target = isObj(item.target) ? item.target : undefined
  const source = target && isObj(target.source) ? target.source : undefined
  const body = isObj(item.body) ? item.body : undefined

  const pairs: [number, number][] = []
  const features = Array.isArray(body?.features) ? body.features : []
  for (const f of features) if (isObj(f) && isObj(f.geometry)) collectPairs(f.geometry.coordinates, pairs)
  // Some replies carry the footprint itself, or a bbox, beside the control points.
  for (const k of ['geoMask', 'footprint', 'geometry']) {
    const g = item[k] ?? body?.[k]
    if (isObj(g)) collectPairs(g.coordinates, pairs)
  }
  const given = [item.bbox, body?.bbox].find(validBbox)
  const bounds = given ? ([given[0], given[1], given[2], given[3]] as [number, number, number, number]) : boundsOf(pairs)
  if (!bounds || bounds[2] <= bounds[0] || bounds[3] <= bounds[1]) return null

  const archive = hostOf(source?.id ?? target?.service)
  const label = partOfLabel(source) ?? labelText(item.label)
  const title = label ?? placeTitle(bounds, id)
  const manifestId = manifestOf(source) ?? manifestOf(target) ?? manifestOf(body)
  const px = (v: unknown) => (typeof v === 'number' && v > 0 ? v : undefined)
  const [w, s, e, n] = bounds
  return {
    id,
    title,
    archive,
    bounds,
    area: (e - w) * (n - s),
    ring: [
      [w, s],
      [e, s],
      [e, n],
      [w, n],
      [w, s],
    ],
    width: px(source?.width),
    tiles: allmapsTiles(id),
    ...(manifestId ? { manifestId } : {}),
    ...(typeof source?.id === 'string' ? { imageUrl: source.id } : {}),
    placeholder: !label,
  }
}

/** Every map in an AnnotationPage reply, once each. */
export function parseMapsPage(json: unknown): AllmapsHit[] {
  const items = isObj(json) && Array.isArray(json.items) ? json.items : Array.isArray(json) ? json : []
  const out: AllmapsHit[] = []
  for (const it of items) {
    const hit = parseMapItem(it)
    if (hit && !out.some((h) => h.id === hit.id)) out.push(hit)
  }
  return out
}

/**
 * Maps whose footprint covers a point, from Allmaps' live database. Throws when
 * Allmaps cannot be reached, so the caller can say so.
 */
export async function fetchMapsAt(lon: number, lat: number, limit = 30): Promise<AllmapsHit[]> {
  const wrapped = ((((lon + 180) % 360) + 360) % 360) - 180
  const url = `https://annotations.allmaps.org/maps?intersects=${wrapped.toFixed(4)},${lat.toFixed(4)}&limit=${limit}`
  const r = await fetchWithTimeout(url, { timeout: 15_000 })
  if (!r.ok) throw new Error(`Allmaps answered ${r.status}`)
  return parseMapsPage(await r.json())
}

/** Zoomed in (zoom ≥ 6), the most local maps come first; zoomed out, the broadest. */
export function sortForZoom(hits: AllmapsHit[], zoom: number): AllmapsHit[] {
  const local = zoom >= 6
  return [...hits].sort((a, b) => (local ? a.area - b.area : b.area - a.area))
}

/** A world map, for a globe skin: its footprint spans at least this much. */
export const WORLD_MIN_LON_SPAN = 250
export const WORLD_MIN_LAT_SPAN = 100

export const isWorldFootprint = (b: [number, number, number, number]) => b[2] - b[0] >= WORLD_MIN_LON_SPAN && b[3] - b[1] >= WORLD_MIN_LAT_SPAN

// ---------------------------------------------------------------------------
// Geometry checks for world maps worn as a globe skin.
// ---------------------------------------------------------------------------

/** A ground control point: where a pixel of the scan lies on the Earth. */
interface Gcp {
  x: number
  y: number
  lon: number
  lat: number
}

/** Why a world map was not offered as a globe skin. */
export type GeometryVerdict = { ok: true } | { ok: false; reason: 'too-few-points' | 'not-global' | 'folded' | 'rotated' | 'aspect' }

export const MIN_GCPS = 10
/** More than this share of point pairs in the wrong left–right or up–down order means a fold or tear. */
const MAX_INVERSIONS = 0.1
const MAX_ROTATION_DEG = 15
const ASPECT_MIN = 0.75
const ASPECT_MAX = 3.2

/** The control points of an annotation (Allmaps' GeoJSON `body.features`, or a `gcps` array). */
export function readGcps(annotation: unknown): Gcp[] {
  const root = isObj(annotation) && Array.isArray(annotation.items) && annotation.items.length ? annotation.items[0] : annotation
  if (!isObj(root)) return []
  const out: Gcp[] = []
  const num = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
  const body = isObj(root.body) ? root.body : undefined
  for (const f of Array.isArray(body?.features) ? body.features : []) {
    if (!isObj(f) || !isObj(f.geometry) || !isObj(f.properties)) continue
    const geo = f.geometry.coordinates
    const px = f.properties.resourceCoords ?? f.properties.pixelCoords ?? f.properties.resource
    if (Array.isArray(geo) && Array.isArray(px) && num(geo[0]) && num(geo[1]) && num(px[0]) && num(px[1]))
      out.push({ x: px[0] as number, y: px[1] as number, lon: geo[0] as number, lat: geo[1] as number })
  }
  for (const g of Array.isArray(root.gcps) ? root.gcps : []) {
    if (!isObj(g)) continue
    const px = g.resource ?? g.pixel
    const geo = g.geo
    if (Array.isArray(px) && Array.isArray(geo) && num(px[0]) && num(px[1]) && num(geo[0]) && num(geo[1]))
      out.push({ x: px[0] as number, y: px[1] as number, lon: geo[0] as number, lat: geo[1] as number })
  }
  return out
}

/** The pixel mask's width ÷ height, from the SVG in `target.selector.value`. */
export function maskAspect(annotation: unknown): number | undefined {
  const root = isObj(annotation) && Array.isArray(annotation.items) && annotation.items.length ? annotation.items[0] : annotation
  const target = isObj(root) && isObj(root.target) ? root.target : undefined
  const selector = target && isObj(target.selector) ? target.selector : undefined
  const svg = typeof selector?.value === 'string' ? selector.value : undefined
  if (!svg) return undefined
  // Every number pair in the points or path data.
  const data = [...svg.matchAll(/\b(?:points|d)="([^"]+)"/g)].map((m) => m[1]).join(' ')
  const nums = (data.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number)
  if (nums.length < 6) return undefined
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (let i = 0; i + 1 < nums.length; i += 2) {
    minX = Math.min(minX, nums[i])
    maxX = Math.max(maxX, nums[i])
    minY = Math.min(minY, nums[i + 1])
    maxY = Math.max(maxY, nums[i + 1])
  }
  const w = maxX - minX
  const h = maxY - minY
  return w > 0 && h > 0 ? w / h : undefined
}

/**
 * Longitudes unwrapped at the seam that leaves the fewest left–right inversions:
 * a map centred on the Pacific runs 150°E … 180° … 150°W left to right, which is
 * in order once the western longitudes are read as 210° and beyond.
 */
function unwrap(gcps: Gcp[]): { pts: Gcp[]; inversions: number; pairs: number } {
  let best = { pts: gcps, inversions: Infinity, pairs: 0 }
  for (let cut = -180; cut < 180; cut += 15) {
    const pts = gcps.map((g) => ({ ...g, lon: g.lon < cut ? g.lon + 360 : g.lon }))
    let inv = 0
    let pairs = 0
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++) {
        const dLon = pts[j].lon - pts[i].lon
        const dX = pts[j].x - pts[i].x
        if (Math.abs(dLon) < 5 || dX === 0) continue
        pairs++
        if (Math.sign(dLon) !== Math.sign(dX)) inv++
      }
    if (inv < best.inversions) best = { pts, inversions: inv, pairs }
  }
  return best
}

/** Up–down inversions: pixel y grows downwards, latitude upwards. */
function latInversions(pts: Gcp[]): { inversions: number; pairs: number } {
  let inv = 0
  let pairs = 0
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const dLat = pts[j].lat - pts[i].lat
      const dY = pts[j].y - pts[i].y
      if (Math.abs(dLat) < 5 || dY === 0) continue
      pairs++
      if (Math.sign(dLat) !== -Math.sign(dY)) inv++
    }
  return { inversions: inv, pairs }
}

/** Least-squares affine fit lon, lat = A·[x, y, 1]: returns the 2×2 linear part. */
function affine(pts: Gcp[]): [number, number, number, number] | undefined {
  const n = pts.length
  const mx = pts.reduce((a, p) => a + p.x, 0) / n
  const my = pts.reduce((a, p) => a + p.y, 0) / n
  const mlon = pts.reduce((a, p) => a + p.lon, 0) / n
  const mlat = pts.reduce((a, p) => a + p.lat, 0) / n
  let sxx = 0
  let sxy = 0
  let syy = 0
  let sxl = 0
  let syl = 0
  let sxt = 0
  let syt = 0
  for (const p of pts) {
    const x = p.x - mx
    const y = p.y - my
    sxx += x * x
    sxy += x * y
    syy += y * y
    sxl += x * (p.lon - mlon)
    syl += y * (p.lon - mlon)
    sxt += x * (p.lat - mlat)
    syt += y * (p.lat - mlat)
  }
  const det = sxx * syy - sxy * sxy
  if (!det) return undefined
  const a = (sxl * syy - syl * sxy) / det
  const b = (syl * sxx - sxl * sxy) / det
  const d = (sxt * syy - syt * sxy) / det
  const e = (syt * sxx - sxt * sxy) / det
  return [a, b, d, e]
}

/**
 * Whether a world map will wrap the globe cleanly: at least 10 control points
 * reaching both hemispheres east–west (beyond 60°W and 60°E) and north–south
 * (beyond 35°N and 35°S); no more than 10% of point pairs out of left–right or
 * up–down order (the folds that tear a diagonal seam across the Pacific); a fitted
 * rotation within 15°; and a pixel mask between 0.75 and 3.2 times as wide as tall.
 */
export function checkWorldGeometry(annotation: unknown): GeometryVerdict {
  const gcps = readGcps(annotation)
  if (gcps.length < MIN_GCPS) return { ok: false, reason: 'too-few-points' }
  const lons = gcps.map((g) => g.lon)
  const lats = gcps.map((g) => g.lat)
  if (!(Math.min(...lons) < -60 && Math.max(...lons) > 60 && Math.max(...lats) > 35 && Math.min(...lats) < -35)) return { ok: false, reason: 'not-global' }
  const h = unwrap(gcps)
  const v = latInversions(gcps)
  if ((h.pairs && h.inversions / h.pairs > MAX_INVERSIONS) || (v.pairs && v.inversions / v.pairs > MAX_INVERSIONS)) return { ok: false, reason: 'folded' }
  const fit = affine(h.pts)
  if (fit) {
    const [a, b, d, e] = fit
    // The scan's x axis should point east and its y axis south.
    const xTilt = Math.abs((Math.atan2(d, a) * 180) / Math.PI)
    const yTilt = Math.abs((Math.atan2(b, -e) * 180) / Math.PI)
    if (xTilt > MAX_ROTATION_DEG || yTilt > MAX_ROTATION_DEG) return { ok: false, reason: 'rotated' }
  }
  const aspect = maskAspect(annotation)
  if (aspect !== undefined && (aspect < ASPECT_MIN || aspect > ASPECT_MAX)) return { ok: false, reason: 'aspect' }
  return { ok: true }
}

/** Reads a map's full annotation and checks it; false when it cannot be read. */
export async function worldGeometryOk(id: string, item?: unknown): Promise<boolean> {
  // The search reply may already carry the control points and mask; if not, ask for the annotation.
  if (item && readGcps(item).length >= MIN_GCPS && maskAspect(item) !== undefined) return checkWorldGeometry(item).ok
  try {
    const r = await fetchWithTimeout(`https://annotations.allmaps.org/maps/${id}`, { timeout: 15_000 })
    if (!r.ok) return false
    return checkWorldGeometry(await r.json()).ok
  } catch {
    return false
  }
}

/**
 * World maps on Allmaps: every map over 0°, 0° whose footprint wraps most of the
 * globe and whose control points pass `checkWorldGeometry`.
 */
export async function discoverWorldMaps(): Promise<AllmapsHit[]> {
  const url = 'https://annotations.allmaps.org/maps?intersects=0.0000,0.0000&limit=50'
  const r = await fetchWithTimeout(url, { timeout: 15_000 })
  if (!r.ok) throw new Error(`Allmaps answered ${r.status}`)
  const page: unknown = await r.json()
  const items = isObj(page) && Array.isArray(page.items) ? page.items : Array.isArray(page) ? page : []
  const candidates: { hit: AllmapsHit; item: unknown }[] = []
  for (const item of items) {
    const hit = parseMapItem(item)
    if (hit && isWorldFootprint(hit.bounds) && !candidates.some((c) => c.hit.id === hit.id)) candidates.push({ hit, item })
  }
  const checked = await Promise.all(candidates.map(async (c) => ((await worldGeometryOk(c.hit.id, c.item)) ? c.hit : null)))
  return checked.filter((h): h is AllmapsHit => !!h).sort((a, b) => b.area - a.area)
}


// ---------------------------------------------------------------------------
// Titles that never read "Map from <domain>".
// ---------------------------------------------------------------------------

/** Proper names for the archives whose IIIF image servers Allmaps maps come from. */
const HOST_COLLECTION: Record<string, string> = {
  'davidrumsey.com': 'David Rumsey Map Collection',
  'nypl.org': 'New York Public Library',
  'loc.gov': 'Library of Congress',
  'leventhalmap.org': 'Leventhal Map Center',
  'bl.uk': 'British Library',
  'universiteitleiden.nl': 'Leiden University',
  'nationaalarchief.nl': 'Nationaal Archief',
  'nls.uk': 'National Library of Scotland',
  'stanford.edu': 'Stanford Rumsey Map Center',
}

export function collectionOfHost(host: string | undefined): string | undefined {
  if (!host) return undefined
  for (const [h, name] of Object.entries(HOST_COLLECTION)) if (host === h || host.endsWith(`.${h}`)) return name
  return undefined
}


const latText = (v: number) => `${Math.abs(Math.round(v))}°${v >= 0 ? 'N' : 'S'}`

/**
 * A world map named by what its footprint shows: tall and symmetric about the
 * equator reads as a double-hemisphere world chart, reaching far north as a
 * Mercator projection, anything else as a planisphere. The latitude range and a
 * short id badge tell apart several world maps from one archive; the archive's
 * name goes on the card's badge line, not in the title.
 */
export function worldTitle([, s, , n]: [number, number, number, number], id: string): string {
  const span = n - s
  const kind = span >= 140 && Math.abs(n + s) <= 12 ? 'Double-Hemisphere / World Chart' : n >= 75 && n + s > 8 ? 'Mercator World Projection' : 'Antique World Planisphere'
  return `${kind} (${latText(n)}–${latText(s)}) #${id.slice(0, 4)}`
}

/** "the Gulf of Mexico" but "Hudson Bay", "Torres Strait". */
const withArticle = (name: string) => (/^\S+ (Bay|Strait|Sound|Passage)$/.test(name) || /^Bab-/.test(name) ? name : `the ${name}`)

const badge = (title: string, id: string) => `${title} · #${id.slice(0, 4)}`

/**
 * A title from the footprint alone (no network, no async data): the named bay,
 * strait or sea at its centre, else the ocean for a chart of open water, else its
 * extent. `landTitle` improves on it once the bundled country outlines are loaded
 * (the same on-device sea and land lookups that placeContext.ts uses).
 */
export function placeTitle(bounds: [number, number, number, number], id: string): string {
  const [w, s, e, n] = bounds
  if (e - w >= WORLD_MIN_LON_SPAN) return worldTitle(bounds, id)
  const lat = (s + n) / 2
  const lon = (w + e) / 2
  const sea = seaAt(lat, lon)
  let title: string
  if (sea && ['strait', 'channel'].includes(sea.kind) && e - w < 12) title = `Antique Coastal Chart · ${sea.name}`
  else if (sea) title = `Historical Chart of ${withArticle(sea.name)}`
  else if (e - w >= 40) title = `Antique Chart of the ${oceanAt(lat, lon)}`
  else title = `Antique Regional Map · ${extentLabel(bounds)}`
  return badge(title, id)
}

/** The place title, using the bundled land outlines: a country on land, a coast close inshore. */
async function landTitle(bounds: [number, number, number, number], id: string): Promise<string> {
  const [w, s, e, n] = bounds
  const quick = placeTitle(bounds, id)
  if (e - w >= WORLD_MIN_LON_SPAN) return quick
  const lat = (s + n) / 2
  const lon = (w + e) / 2
  const sea = seaAt(lat, lon)
  const fix = await landAt(lat, lon, 60)
  const local = e - w < 3 && n - s < 3
  if (fix.onLand) return badge(`${local ? 'Historical Local Map' : 'Historical Map'} · ${fix.onLand}`, id)
  if (!sea && fix.nearest) return badge(`Antique Coastal Chart · Coast of ${fix.nearest.country}`, id)
  return quick
}

// ---------------------------------------------------------------------------
// Real titles, dates and makers: Allmaps' own (CORS-open) annotations first,
// then the archive's IIIF manifest where the browser is allowed to read it.
// ---------------------------------------------------------------------------

/** What is known of a map's catalogue entry. */
export interface MapDetails {
  /** 'pending': being read; 'done': read (some fields may still be missing); 'none': no catalogue label found. */
  state: 'pending' | 'done' | 'none'
  title?: string
  /** A title made from the footprint and the country outlines, for maps with no label. */
  placeTitle?: string
  /** Date as catalogued, kept short ("1635", "ca. 1690"). */
  date?: string
  creator?: string
  collection?: string
}

const META_KEY = 'kl_allmaps_resolved_v3'
/** Earlier caches of this, cleared once the new one is written. */
const OLD_KEYS = ['kl_allmaps_titles_v1', 'kl_allmaps_meta_v2']
/** A map with no title yet is asked again after five minutes (never cached in localStorage). */
const RETRY_MS = 5 * 60_000
/** When each unresolved map may be asked again, this visit. */
const retryAt = new Map<string, number>()
const BATCH = 4

type Stored = Omit<MapDetails, 'state'> & { at: number; none?: boolean }

function readStored(): Record<string, Stored> {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(META_KEY) ?? '{}')
    return isObj(v) ? (v as Record<string, Stored>) : {}
  } catch {
    return {}
  }
}

function writeStored(id: string, d: Stored) {
  try {
    const all = readStored()
    all[id] = d
    localStorage.setItem(META_KEY, JSON.stringify(all))
    for (const k of OLD_KEYS) localStorage.removeItem(k)
  } catch {
    // Private mode or full: read again next visit.
  }
}

function initialDetails(): Record<string, MapDetails> {
  const out: Record<string, MapDetails> = {}
  for (const [id, d] of Object.entries(readStored())) {
    // Only real titles are kept; anything older without one is asked again.
    if (d.none || !d.title) continue
    const { at: _at, none: _none, ...rest } = d
    void _at
    void _none
    out[id] = { state: 'done', ...rest }
  }
  return out
}

/** Titles, dates and makers of Allmaps maps, by map id, filled in as each is read. */
export const mapDetails = memoryStore<Record<string, MapDetails>>(initialDetails())

const setDetails = (id: string, d: MapDetails) => mapDetails.set({ ...mapDetails.get(), [id]: d })

/** Plain text of a label or metadata value: tags stripped, entities decoded, whitespace folded. */
function plain(v: unknown): string | undefined {
  const t = labelText(v)
  if (!t) return undefined
  const text = t
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return text || undefined
}

const DATE_LABEL = /^(date|published|year|pub(\.|lication)? ?date|date (published|issued|created)|issued|created)\b/i
const CREATOR_LABEL = /(creator|author|cartographer)/i
const COLLECTION_LABEL = /^(collection|repository|holding institution|institution|source collection)\b/i
const TITLE_LABEL = /^(title|full title|map title)\b/i
/** Labels that name an image or page, not a map: never taken as a title. */
const GENERIC_LABEL = /^(image|page|canvas|sheet|scan|recto|verso|front|back|untitled|\[?\d+\]?|p\. ?\d+|img[_ ]?\d+.*)$/i

const usable = (t: string | undefined) => (t && t.length >= 4 && !GENERIC_LABEL.test(t) ? t : undefined)

/** A date kept short: as catalogued if brief, else its first year. */
function shortDate(d: string): string | undefined {
  if (d.length <= 24) return d
  return d.match(/\b1[0-9]{3}\b/)?.[0]
}

type Found = Omit<MapDetails, 'state' | 'placeTitle'>

/** Date, maker, collection and any title from a IIIF `metadata` array. */
function readMetadata(metadata: unknown, out: Found) {
  if (!Array.isArray(metadata)) return
  for (const m of metadata) {
    if (!isObj(m)) continue
    const label = plain(m.label)
    const value = plain(m.value)
    if (!label || !value) continue
    if (!out.date && DATE_LABEL.test(label)) out.date = shortDate(value)
    else if (!out.creator && CREATOR_LABEL.test(label)) out.creator = value.length > 80 ? `${value.slice(0, 77)}…` : value
    else if (!out.collection && COLLECTION_LABEL.test(label) && value.length <= 60) out.collection = value
    else if (!out.title && TITLE_LABEL.test(label)) out.title = usable(value)
  }
}

/** Title, date, maker and collection from a IIIF v2 or v3 manifest. */
export function readManifest(json: unknown): Found {
  if (!isObj(json)) return {}
  const out: Found = {}
  readMetadata(json.metadata, out)
  if (!out.collection && Array.isArray(json.provider)) {
    for (const p of json.provider) {
      const t = isObj(p) ? plain(p.label) : undefined
      if (t && t.length <= 60) {
        out.collection = t
        break
      }
    }
  }
  out.title = usable(plain(json.label)) ?? usable(plain(json.title)) ?? out.title
  return out
}

/**
 * Everything an Allmaps annotation (or image record) carries about its map: its
 * own label and metadata, the image's label, and every `partOf` ancestor's
 * label, title and metadata. Newer annotations embed the parent manifest's label
 * in `target.source.partOf[0].label`, so no request to the archive is needed.
 * The outermost (manifest) label wins over a canvas label.
 */
export function readAnnotation(json: unknown): Found & { manifestId?: string } {
  const root = isObj(json) && Array.isArray(json.items) && json.items.length ? json.items[0] : json
  const out: Found & { manifestId?: string } = {}
  if (!isObj(root)) return out
  const target = isObj(root.target) ? root.target : undefined
  const source = target && isObj(target.source) ? target.source : isObj(root.source) ? root.source : undefined
  out.manifestId = manifestOf(source) ?? manifestOf(target) ?? manifestOf(isObj(root.body) ? root.body : undefined) ?? manifestOf(root)
  // Ancestors, outermost first.
  const chain: Json[] = []
  const walk = (node: unknown, depth: number) => {
    if (!isObj(node) || depth > 6) return
    for (const p of partsOf(node)) walk(p, depth + 1)
    if (depth > 0) chain.push(node)
  }
  for (const n of [source, target, root]) walk(n, 0)
  for (const node of chain) {
    readMetadata(node.metadata, out)
    out.title ??= usable(plain(node.label)) ?? usable(plain(node.title))
  }
  readMetadata(root.metadata, out)
  readMetadata(source?.metadata, out)
  out.title ??= usable(plain(root.label)) ?? usable(plain(source?.label)) ?? usable(plain(root.title))
  return out
}

interface Job {
  id: string
  /** What the title proxy already found, if anything. */
  seed?: Found
  manifestId?: string
  host?: string
  imageUrl?: string
  bounds?: [number, number, number, number]
}

const queue: Job[] = []
const queued = new Set<string>()
let active = 0

async function getJson(url: string): Promise<unknown> {
  const r = await fetchWithTimeout(url, { timeout: 12_000 })
  if (!r.ok) throw new Error(`${r.status}`)
  return r.json()
}

/**
 * Allmaps' image id for a IIIF image: an `/images/<16 hex>` URL if the record
 * gives one, else the first 16 hex digits of the SHA-1 of the image URL.
 */
async function allmapsImageId(imageUrl: string): Promise<string | undefined> {
  const given = imageUrl.match(/allmaps\.org\/images\/([0-9a-f]{16})\b/)?.[1]
  if (given) return given
  try {
    const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(imageUrl))
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16)
  } catch {
    return undefined
  }
}

const merge = (a: Found, b: Found): Found => ({
  title: a.title ?? b.title,
  date: a.date ?? b.date,
  creator: a.creator ?? b.creator,
  collection: a.collection ?? b.collection,
})

async function resolveOne(job: Job) {
  // 1. Allmaps' own Georeference Annotation: open to the browser, often carrying the manifest label.
  let found: Found = { ...job.seed }
  let manifestId = job.manifestId
  let imageUrl = job.imageUrl
  try {
    const ann = await getJson(`https://annotations.allmaps.org/maps/${job.id}`)
    const r = readAnnotation(ann)
    manifestId ??= r.manifestId
    found = merge(found, r)
    const root = isObj(ann) && Array.isArray(ann.items) ? ann.items[0] : ann
    const src = isObj(root) && isObj(root.target) && isObj(root.target.source) ? root.target.source : undefined
    if (!imageUrl && src && typeof src.id === 'string') imageUrl = src.id
  } catch {
    // Allmaps unreachable just now: the other sources may still answer.
  }
  // 2. Allmaps' record of the image, which can carry the IIIF partOf labels too.
  if (!found.title && imageUrl) {
    const imageId = await allmapsImageId(imageUrl)
    if (imageId) {
      try {
        const r = readAnnotation(await getJson(`https://annotations.allmaps.org/images/${imageId}`))
        manifestId ??= r.manifestId
        found = merge(found, r)
      } catch {
        // No image record: carry on.
      }
    }
  }
  // 3. The archive's manifest: many archives block this from the browser (CORS).
  if (manifestId && (!found.title || !found.date)) {
    try {
      found = merge(found, readManifest(await getJson(manifestId)))
    } catch {
      // Blocked or offline: keep what Allmaps said.
    }
  }
  if (!found.date && found.title) found.date = found.title.match(/\b1[0-9]{3}\b/)?.[0]
  found.collection ??= collectionOfHost(job.host)
  // 4. A place title from the footprint and the bundled country outlines, for maps with no label.
  let place: string | undefined
  if (!found.title && job.bounds) place = await landTitle(job.bounds, job.id).catch(() => placeTitle(job.bounds!, job.id))
  const labelled = !!found.title
  if (labelled) writeStored(job.id, { ...found, at: Date.now() })
  else retryAt.set(job.id, Date.now() + RETRY_MS)
  setDetails(job.id, { state: labelled ? 'done' : 'none', ...found, placeTitle: place })
}

function pump() {
  while (active < BATCH && queue.length) {
    const job = queue.shift()!
    active++
    void resolveOne(job)
      .catch(() => {
        retryAt.set(job.id, Date.now() + RETRY_MS)
        setDetails(job.id, { ...mapDetails.get()[job.id], state: 'none', collection: collectionOfHost(job.host) })
      })
      .finally(() => {
        active--
        queued.delete(job.id)
        pump()
      })
  }
}

// ---------------------------------------------------------------------------
// The title proxy (`api/allmaps-title.ts`): one request resolves 10 maps,
// reading archives' manifests on the server where CORS does not apply.
// ---------------------------------------------------------------------------

const PROXY = '/api/allmaps-title'
const PROXY_BATCH = 10
/** A little over the function's own 60 s limit (vercel.json). */
const PROXY_TIMEOUT_MS = 65_000
/** After this many failed batches in a row, the browser resolves the rest alone. */
const PROXY_MAX_FAILURES = 3

interface ProxyResult {
  title?: string
  year?: string
  creator?: string
  archive?: string
}

const proxyQueue: Job[] = []
let proxyTimer: ReturnType<typeof setTimeout> | null = null
/**
 * Set once the proxy is found missing (a dev server or host without `/api`), or
 * after several failed batches in a row: the browser then resolves alone.
 */
let proxyDown = false
let proxyFailures = 0
/** One batch loop at a time: ids queued while it runs join its later batches. */
let flushing = false

function finish(job: Job, found: Found) {
  found.collection ??= collectionOfHost(job.host)
  writeStored(job.id, { ...found, at: Date.now() })
  setDetails(job.id, { state: 'done', ...found })
  queued.delete(job.id)
}

/** Hand jobs to the browser-side resolver (Allmaps' annotation, image record, manifest). */
function toBrowser(jobs: Job[]) {
  queue.push(...jobs)
  pump()
}

async function flushProxy() {
  proxyTimer = null
  if (flushing) return
  flushing = true
  try {
    // Sequential batches of 10 until every queued map has been asked: each batch's
    // titles reach the cards as soon as it answers.
    while (proxyQueue.length) {
      const batch = proxyQueue.splice(0, PROXY_BATCH)
      if (proxyDown) {
        toBrowser(batch)
        continue
      }
      let results: Record<string, ProxyResult> | null = null
      try {
        const r = await fetchWithTimeout(`${PROXY}?ids=${batch.map((j) => j.id).join(',')}`, { timeout: PROXY_TIMEOUT_MS })
        const type = r.headers.get('content-type') ?? ''
        if (r.ok && type.includes('json')) {
          const body: unknown = await r.json()
          if (isObj(body) && isObj(body.results)) results = body.results as Record<string, ProxyResult>
        } else if (r.status === 404 || !type.includes('json')) {
          // No such endpoint here (npm run dev, or a host without serverless functions).
          proxyDown = true
        }
      } catch {
        // Timed out or offline: this batch goes to the browser; the next one tries the proxy again.
      }
      if (!results) {
        if (++proxyFailures >= PROXY_MAX_FAILURES) proxyDown = true
        toBrowser(batch)
        continue
      }
      proxyFailures = 0
      const rest: Job[] = []
      for (const job of batch) {
        const r = results[job.id]
        const found: Found = { title: r?.title, date: r?.year, creator: r?.creator, collection: r?.archive }
        if (found.title) finish(job, found)
        else rest.push({ ...job, seed: Object.fromEntries(Object.entries(found).filter(([, v]) => v)) as Found })
      }
      // No manifest found on the server: the browser tries Allmaps' records, then a place title.
      toBrowser(rest)
    }
  } finally {
    flushing = false
  }
}

/**
 * Resolves each map's real title, year, cartographer and archive. First the
 * title proxy (`/api/allmaps-title?ids=…`, in sequential batches of 10 until every
 * map has been asked, cached by Vercel's
 * CDN); for any it cannot name, the browser reads Allmaps' own annotation and
 * image record, then the archive's manifest if CORS allows, four at a time; a map
 * with no label at all gets a place title from its footprint. Results are cached
 * in localStorage (`kl_allmaps_resolved_v3`) only once a real title is found; a map
 * still without one is asked again after five minutes.
 */
export function resolveMapDetails(maps: { id: string; manifestId?: string; archive?: string; bounds?: [number, number, number, number]; imageUrl?: string }[]) {
  const stored = readStored()
  const now = mapDetails.get()
  for (const m of maps) {
    if (queued.has(m.id) || now[m.id]?.state === 'done') continue
    const s = stored[m.id]
    if (s?.title) {
      if (!now[m.id]) setDetails(m.id, { state: 'done', title: s.title, date: s.date, creator: s.creator, collection: s.collection })
      continue
    }
    if ((retryAt.get(m.id) ?? 0) > Date.now()) continue
    queued.add(m.id)
    // Until the catalogue answers, the card shows a title made from its footprint.
    const quick = m.bounds ? placeTitle(m.bounds, m.id) : undefined
    setDetails(m.id, { ...now[m.id], ...(quick && !now[m.id]?.placeTitle ? { placeTitle: quick } : {}), state: 'pending' })
    proxyQueue.push({ id: m.id, manifestId: m.manifestId, host: m.archive, bounds: m.bounds, imageUrl: m.imageUrl })
  }
  // Gather the ids asked for in one moment into as few requests as possible.
  if (proxyQueue.length && !proxyTimer) proxyTimer = setTimeout(() => void flushProxy(), 30)
}

/** The best title for a map: the catalogue's, else the place title, else the search reply's. */
export const titleOf = (fallback: string, d: MapDetails | undefined) => d?.title ?? d?.placeTitle ?? fallback

/** "Maker · David Rumsey Map Collection · 1635", for a subtitle line. */
export function detailLine(d: MapDetails | undefined, archive: string | undefined): string {
  return [d?.creator, d?.collection ?? collectionOfHost(archive) ?? archive, d?.date].filter(Boolean).join(' · ')
}

/** "1630 | Blaeu, Willem Janszoon": the year and cartographer line of a map card. */
export function yearMakerLine(d: MapDetails | undefined, fallbackYear?: string): string {
  const year = d?.date?.match(/\b1[0-9]{3}\b/)?.[0] ?? d?.date ?? fallbackYear
  return [year, d?.creator].filter(Boolean).join(' | ')
}

/** "David Rumsey Map Collection · 345° × 148°": the archive and angular coverage badge line. */
export function coverageLine(d: MapDetails | undefined, archive: string | undefined, bounds: [number, number, number, number]): string {
  const name = d?.collection ?? collectionOfHost(archive) ?? archive
  const cover = `${Math.round(bounds[2] - bounds[0])}° × ${Math.round(bounds[3] - bounds[1])}°`
  return [name, cover].filter(Boolean).join(' · ')
}
