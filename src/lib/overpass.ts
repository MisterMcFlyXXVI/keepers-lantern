import { overpassQuery } from '../utils/overpassQueue'

/**
 * A viewport loader for OpenStreetMap's Overpass API, shared by the world
 * lighthouse, wreck and island layers.
 *
 * The globe is divided into fixed grid cells. When the view settles, the cells
 * in sight that have not been fetched yet are asked for in one query (nearest
 * the centre first, a handful at a time), and every cell fetched is remembered
 * for the rest of the visit, so panning back costs nothing.
 *
 * No key is needed. Overpass is a shared volunteer service, so requests are
 * debounced and go through the shared queue in `src/utils/overpassQueue.ts`
 * (spacing, 10 s timeouts, mirror failover and a response cache).
 */

export type Bbox = [south: number, west: number, north: number, east: number]

export interface OsmElement {
  type: 'node' | 'way' | 'relation'
  id: number
  lat?: number
  lon?: number
  center?: { lat: number; lon: number }
  tags?: Record<string, string>
}

export interface OsmFeature {
  /** "node/123", "way/456" … */
  id: string
  lat: number
  lon: number
  name?: string
  /** Only the tags the atlas reads. */
  tags: Record<string, string>
}

export type LoaderStatus =
  | { state: 'off' }
  /** The view is zoomed out too far to ask for data. */
  | { state: 'zoom-in'; minZoom: number }
  | { state: 'loading' }
  | { state: 'ready'; count: number }
  /** The last request failed; already-loaded features stay on the globe. */
  | { state: 'busy'; count: number }

export interface LoaderSpec {
  id: string
  cellDeg: number
  minZoom: number
  /** Most cells per request. */
  maxCells?: number
  /** Overpass QL statements for one bbox, e.g. `node["man_made"="lighthouse"](s,w,n,e);`. */
  statements: (bbox: string, variant: string) => string
  /** Turns an element into a feature, or rejects it. */
  parse: (el: OsmElement) => OsmFeature | null
  /** Most elements asked for per request (`out center tags N;`). Default 3000. */
  outLimit?: number
  /**
   * Ask only for the cells whose centres lie within a box this many degrees
   * square about the view's centre, and send them as one bounding box.
   */
  maxSpanDeg?: number
  /** Bundled features shown with the loaded ones, at any zoom and with no request. */
  seed?: OsmFeature[]
  /**
   * When every Overpass mirror is busy: a lighter lookup for the same box
   * ([south, west, north, east]). Its features are shown, and Overpass is tried
   * again later for the full set.
   */
  fallback?: (bbox: Bbox, signal?: AbortSignal) => Promise<OsmElement[]>
  /** Awaited before a reply is parsed (e.g. building the coastline index the parser needs). */
  prepare?: () => Promise<void>
}

export interface ViewState {
  /** [west, south, east, north], unwrapped longitudes allowed. */
  bounds: [number, number, number, number]
  center: [number, number]
  zoom: number
}

const DEBOUNCE_MS = 650

export function elementPosition(el: OsmElement): { lat: number; lon: number } | null {
  if (typeof el.lat === 'number' && typeof el.lon === 'number') return { lat: el.lat, lon: el.lon }
  if (el.center) return el.center
  return null
}

/** Keeps the tags whose keys pass the test. */
export function pickTags(tags: Record<string, string> | undefined, keep: (k: string) => boolean): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(tags ?? {})) if (keep(k)) out[k] = v
  return out
}

/** The smallest [south, west, north, east] box holding them all. */
function unionBox(boxes: Bbox[]): Bbox {
  return [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))]
}

export function createOverpassLoader(spec: LoaderSpec) {
  const maxCells = spec.maxCells ?? 4
  /** variant → loaded cell keys */
  const loaded = new Map<string, Set<string>>()
  const features = new Map<string, Map<string, OsmFeature>>()
  const listeners = new Set<() => void>()
  let status: LoaderStatus = { state: 'off' }
  let version = 0
  let timer = 0
  let inFlight = false
  let pending: { view: ViewState; variant: string } | null = null
  let backoffUntil = 0
  let enabled = false
  let variantNow = ''

  const emit = () => {
    version++
    for (const l of listeners) l()
  }
  const setStatus = (s: LoaderStatus) => {
    status = s
    emit()
  }
  const bucket = (variant: string) => {
    let b = features.get(variant)
    if (!b) features.set(variant, (b = new Map()))
    return b
  }
  const cellsOf = (variant: string) => {
    let c = loaded.get(variant)
    if (!c) loaded.set(variant, (c = new Set()))
    return c
  }

  /** An OpenStreetMap or Wikidata feature that is the same place as a bundled one. */
  function duplicatesSeed(f: OsmFeature) {
    const name = f.name?.toLowerCase()
    if (!name) return false
    return !!spec.seed?.some((x) => Math.abs(x.lat - f.lat) < 0.05 && Math.abs(x.lon - f.lon) < 0.05 && (x.name?.toLowerCase() === name || (!!x.tags.wikidata && x.tags.wikidata === f.tags.wikidata)))
  }

  function missingCells(view: ViewState, variant: string): [number, number][] {
    let [w, s, e, n] = view.bounds
    const size = spec.cellDeg
    const half = spec.maxSpanDeg ? spec.maxSpanDeg / 2 : 0
    if (half) {
      // Only the cells whose centres fall in the box about the view's centre.
      const [cx, cy] = view.center
      w = Math.max(w, cx - half) - size / 2
      e = Math.min(e, cx + half) + size / 2
      s = Math.max(s, cy - half) - size / 2
      n = Math.min(n, cy + half) + size / 2
    }
    const south = Math.max(-85, s)
    const north = Math.min(85, n)
    // Clamp very wide views to two world copies' worth of longitude.
    const west = Math.max(w, view.center[0] - 180)
    const east = Math.min(e, view.center[0] + 180)
    const have = cellsOf(variant)
    const out: [number, number][] = []
    // Row y covers latitudes [y·size, (y+1)·size).
    for (let y = Math.floor(south / size); y * size < north; y++) {
      // Column x covers longitudes [x·size − 180, (x+1)·size − 180).
      for (let x = Math.floor((west + 180) / size); x * size - 180 < east; x++) {
        const cols = Math.round(360 / size)
        const wx = ((x % cols) + cols) % cols // wrap longitudes onto one world
        if (half) {
          const cLon = x * size + size / 2 - 180
          const cLat = y * size + size / 2
          if (Math.abs(cLon - view.center[0]) > half || Math.abs(cLat - view.center[1]) > half) continue
        }
        if (!have.has(`${wx}:${y}`)) out.push([wx, y])
      }
    }
    // Nearest the centre first.
    const [cx, cy] = view.center
    const dist = ([x, y]: [number, number]) => {
      const lon = x * size + size / 2 - 180
      const dl = Math.abs(((lon - cx + 540) % 360) - 180)
      return dl * dl + (y * size + size / 2 - cy) ** 2
    }
    return out.sort((a, b) => dist(a) - dist(b))
  }

  async function run(view: ViewState, variant: string) {
    if (view.zoom < spec.minZoom) {
      setStatus({ state: 'zoom-in', minZoom: spec.minZoom })
      return
    }
    const cells = missingCells(view, variant).slice(0, maxCells)
    const count = () => bucket(variant).size
    if (!cells.length) {
      setStatus({ state: 'ready', count: count() })
      return
    }
    if (Date.now() < backoffUntil) {
      setStatus({ state: 'busy', count: count() })
      return
    }
    inFlight = true
    setStatus({ state: 'loading' })
    const size = spec.cellDeg
    const boxes: Bbox[] = cells.map(([x, y]) => {
      const w = x * size - 180
      const s = y * size
      return [s, w, Math.min(85, s + size), w + size]
    })
    // One box for the lot when the cells are kept to a small square about the centre.
    const union = unionBox(boxes)
    const compact = !!spec.maxSpanDeg && union[3] - union[1] <= spec.maxSpanDeg + size && union[2] - union[0] <= spec.maxSpanDeg + size
    const merged = compact && boxes.length > 1 ? [union] : boxes
    const body = merged.map((b) => spec.statements(b.join(','), variant)).join('\n')
    const query = `[out:json][timeout:10];\n(\n${body}\n);\nout center tags ${spec.outLimit ?? 3000};`
    // After a wait, a layer switched off in the meantime stays 'off' rather than showing ready or busy.
    const settle = (s: LoaderStatus) => setStatus(enabled ? s : { state: 'off' })
    try {
      const json = await overpassQuery(query)
      await spec.prepare?.().catch(() => {})
      const b = bucket(variant)
      for (const el of json.elements ?? []) {
        const f = spec.parse(el)
        if (f) b.set(f.id, f)
      }
      const have = cellsOf(variant)
      for (const [x, y] of cells) have.add(`${x}:${y}`)
      inFlight = false
      settle({ state: 'ready', count: b.size })
      // More cells still in view: keep going.
      if (enabled && variant === variantNow && !pending) {
        const more = missingCells(view, variant)
        if (more.length) pending = { view, variant }
      }
    } catch {
      // Every mirror refused or timed out. Show what the lighter lookup finds meanwhile.
      let rescued = false
      if (spec.fallback) {
        try {
          const els = (await Promise.all((compact ? [union] : boxes).map((b) => spec.fallback!(b)))).flat()
          const b = bucket(variant)
          for (const el of els) {
            const f = spec.parse(el)
            if (f) b.set(f.id, f)
          }
          rescued = true
        } catch {
          // fall through to 'busy'
        }
      }
      inFlight = false
      // Rest, then ask Overpass again for the full set.
      backoffUntil = Date.now() + 15_000
      settle(rescued ? { state: 'ready', count: count() } : { state: 'busy', count: count() })
      if (enabled && !pending) {
        window.setTimeout(() => enabled && !pending && !inFlight && request(view, variantNow), 16_000)
      }
    }
    if (pending) {
      const next = pending
      pending = null
      void run(next.view, next.variant)
    }
  }

  function request(view: ViewState, variant = '') {
    if (!enabled) return
    variantNow = variant
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      if (inFlight) {
        pending = { view, variant }
        return
      }
      void run(view, variant)
    }, DEBOUNCE_MS)
  }

  return {
    id: spec.id,
    request,
    setEnabled(on: boolean) {
      enabled = on
      if (!on) {
        window.clearTimeout(timer)
        pending = null
        setStatus({ state: 'off' })
      }
    },
    /** Every feature loaded for this variant, with the bundled ones first. */
    features: (variant = variantNow) => {
      const loadedNow = [...bucket(variant).values()]
      if (!spec.seed?.length) return loadedNow
      return [...spec.seed, ...loadedNow.filter((f) => !duplicatesSeed(f))]
    },
    get: (id: string) => {
      const seeded = spec.seed?.find((f) => f.id === id)
      if (seeded) return seeded
      for (const b of features.values()) {
        const f = b.get(id)
        if (f) return f
      }
      return undefined
    },
    status: () => status,
    version: () => version,
    subscribe(fn: () => void) {
      listeners.add(fn)
      return () => void listeners.delete(fn)
    },
  }
}

export type OverpassLoader = ReturnType<typeof createOverpassLoader>
