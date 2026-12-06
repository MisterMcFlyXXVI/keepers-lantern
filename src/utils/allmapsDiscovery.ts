import { fetchWithTimeout } from '../lib/net'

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
  /** Label from the IIIF canvas or manifest; else the archive; else the extent. */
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
    // IIIF language map: { en: [...] } or { none: [...] }; English first.
    for (const k of ['en', 'none', ...Object.keys(label)]) {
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
  const title = partOfLabel(source) ?? labelText(item.label) ?? (archive ? `Map from ${archive}` : `Map of ${extentLabel(bounds)}`)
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

/** World maps on Allmaps: every map over 0°, 0° whose footprint wraps most of the globe. */
export async function discoverWorldMaps(): Promise<AllmapsHit[]> {
  const hits = await fetchMapsAt(0, 0, 50)
  return hits.filter((h) => isWorldFootprint(h.bounds)).sort((a, b) => b.area - a.area)
}
