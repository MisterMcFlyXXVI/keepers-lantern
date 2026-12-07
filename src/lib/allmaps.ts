import { fetchWithTimeout } from './net'
/**
 * Reads an Allmaps Georeference Annotation at runtime to learn a chart's title
 * and geographic extent (from its ground control points).
 */
export interface AllmapsMeta {
  title?: string
  bounds?: [number, number, number, number]
  /** Host of the IIIF image the map was warped from: the holding archive's server. */
  archive?: string
  /** Pixel size of the scanned image, when the annotation gives it. */
  width?: number
  height?: number
}

function hostOf(id: unknown): string | undefined {
  if (typeof id !== 'string') return undefined
  try {
    return new URL(id).hostname.replace(/^(www|iiif|images?|tiles?)\./, '')
  } catch {
    return undefined
  }
}

const cache = new Map<string, Promise<AllmapsMeta>>()

type Json = Record<string, unknown>

function labelText(label: unknown): string | undefined {
  if (!label) return undefined
  if (typeof label === 'string') return label
  if (Array.isArray(label)) return labelText(label[0])
  if (typeof label === 'object') {
    const values = Object.values(label as Json)
    for (const v of values) {
      const t = labelText(v)
      if (t) return t
    }
  }
  return undefined
}

function findLabel(node: unknown, depth = 0): string | undefined {
  if (!node || typeof node !== 'object' || depth > 6) return undefined
  const obj = node as Json
  const parents = Array.isArray(obj.partOf) ? obj.partOf : []
  // Prefer the outermost (manifest) label: walk up first.
  for (const p of parents) {
    const t = findLabel(p, depth + 1)
    if (t) return t
  }
  return labelText(obj.label)
}

export function fetchAllmapsMeta(id: string): Promise<AllmapsMeta> {
  const hit = cache.get(id)
  if (hit) return hit
  const promise = fetchWithTimeout(`https://annotations.allmaps.org/maps/${id}`, { timeout: 12_000 })
    .then((r) => (r.ok ? (r.json() as Promise<Json>) : Promise.reject(new Error(String(r.status)))))
    .then((json) => {
      const annotation = (Array.isArray(json.items) ? json.items[0] : json) as Json
      const target = annotation.target as Json | undefined
      const body = annotation.body as Json | undefined
      const features = (body?.features as Json[] | undefined) ?? []
      const coords = features
        .map((f) => (f.geometry as Json | undefined)?.coordinates)
        .filter((c): c is [number, number] => Array.isArray(c) && c.length >= 2)
      let bounds: AllmapsMeta['bounds']
      if (coords.length) {
        const lons = coords.map((c) => c[0])
        const lats = coords.map((c) => c[1])
        bounds = [Math.min(...lons), Math.min(...lats), Math.max(...lons), Math.max(...lats)]
      }
      const source = target?.source as Json | undefined
      const px = (v: unknown) => (typeof v === 'number' && v > 0 ? v : undefined)
      return { title: findLabel(source), bounds, archive: hostOf(source?.id ?? target?.service), width: px(source?.width), height: px(source?.height) }
    })
    .catch((): AllmapsMeta => {
      // A failed lookup is not remembered: the next request for this map tries again.
      cache.delete(id)
      return {}
    })
  cache.set(id, promise)
  return promise
}

/**
 * Allmaps maps whose georeferenced area covers a point: "Discover Period Charts
 * Near View". Asks the Allmaps annotation server for maps that intersect the
 * map centre and returns their map IDs (at most `max`), nearest first as the
 * server orders them. The reply's shape is read defensively: any map URL of the
 * form annotations.allmaps.org/maps/<16 hex digits> in it counts. Throws when the
 * server cannot be reached, so the caller can say so.
 */
export async function discoverAllmaps(lon: number, lat: number, max = 8): Promise<string[]> {
  const r = await fetchWithTimeout(`https://annotations.allmaps.org/maps?intersects=${lon.toFixed(5)},${lat.toFixed(5)}`, { timeout: 15_000 })
  if (!r.ok) throw new Error(`Allmaps answered ${r.status}`)
  const text = await r.text()
  const ids: string[] = []
  for (const m of text.matchAll(/allmaps\.org\/maps\/([0-9a-f]{16})\b/g)) {
    if (!ids.includes(m[1])) ids.push(m[1])
    if (ids.length >= max) break
  }
  return ids
}
