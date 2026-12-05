import { fetchWithTimeout } from './net'
/**
 * Reads an Allmaps Georeference Annotation at runtime to learn a chart's title
 * and geographic extent (from its ground control points).
 */
export interface AllmapsMeta {
  title?: string
  bounds?: [number, number, number, number]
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
      return { title: findLabel(target?.source), bounds }
    })
    .catch(() => ({}))
  cache.set(id, promise)
  return promise
}
