import type { LayerSpecification, Map as MLMap, SourceSpecification, StyleSpecification } from 'maplibre-gl'
import { VECTOR_ANCHOR, type VectorBaseId } from './basemaps'
import { fetchWithTimeout } from './net'

/**
 * Night Watch and Vellum Chart: OpenFreeMap's zero-key vector styles, fetched in
 * the visitor's browser and re-inked to the atlas palette before their layers
 * join the globe's own style (beneath VECTOR_ANCHOR). Sprites are not loaded:
 * icon layers are dropped and the place, sea and road names keep their text.
 *
 * If the style cannot be fetched, the caller shows the fallback: the bundled
 * Natural Earth dark globe for Night Watch, Esri's World Light Gray Base for
 * Vellum Chart.
 */

export const OFM_STYLES: Record<VectorBaseId, string> = {
  dark: 'https://tiles.openfreemap.org/styles/dark',
  positron: 'https://tiles.openfreemap.org/styles/positron',
}

interface Palette {
  land: string
  landcover: string
  building: string
  water: string
  waterway: string
  shore: string
  shoreOpacity: number
  road: string
  roadOpacity: number
  boundary: string
  text: string
  waterText: string
  halo: string
}

export const PALETTES: Record<VectorBaseId, Palette> = {
  // Deep ocean slate, dark navy land and a fine antique-brass shoreline.
  dark: {
    land: '#111B29',
    landcover: '#13202F',
    building: '#16243A',
    water: '#0B131E',
    waterway: '#0E1826',
    shore: '#C8A252',
    shoreOpacity: 0.55,
    road: '#22324A',
    roadOpacity: 0.7,
    boundary: '#8C7442',
    text: '#C9B88E',
    waterText: '#7D93AE',
    halo: '#0B131E',
  },
  // Warm archival parchment and iron-gall ink.
  positron: {
    land: '#F4EFE6',
    landcover: '#EDE5D5',
    building: '#E4D9C4',
    water: '#D6D9CF',
    waterway: '#C9CEC4',
    shore: '#6E5A44',
    shoreOpacity: 0.5,
    road: '#E2D5BC',
    roadOpacity: 0.9,
    boundary: '#8A7562',
    text: '#3B2F2A',
    waterText: '#4F5D66',
    halo: '#F4EFE6',
  },
}

const SOURCE_PREFIX = 'ofm-'
const layerId = (which: VectorBaseId, id: string) => `ofm-${which}:${id}`

type Layer = LayerSpecification & { 'source-layer'?: string }

/** Recolour one OpenFreeMap layer to the palette. Returns null to leave it out. */
export function inkLayer(layer: Layer, which: VectorBaseId): Layer | null {
  const p = PALETTES[which]
  const sl = layer['source-layer'] ?? ''
  const id = layer.id.toLowerCase()
  const paint = { ...((layer as { paint?: Record<string, unknown> }).paint ?? {}) }
  const layout = { ...((layer as { layout?: Record<string, unknown> }).layout ?? {}) }
  switch (layer.type) {
    case 'background':
      return { ...layer, paint: { 'background-color': p.land } } as Layer
    case 'fill': {
      delete paint['fill-pattern']
      const color = sl === 'water' ? p.water : sl === 'building' ? p.building : sl === 'landcover' || sl === 'landuse' || sl === 'park' ? p.landcover : p.land
      paint['fill-color'] = color
      paint['fill-outline-color'] = color
      return { ...layer, paint } as Layer
    }
    case 'fill-extrusion':
      return null
    case 'line': {
      delete paint['line-pattern']
      if (sl === 'waterway' || sl === 'water') paint['line-color'] = p.waterway
      else if (sl === 'boundary') paint['line-color'] = p.boundary
      else {
        paint['line-color'] = p.road
        paint['line-opacity'] = p.roadOpacity
      }
      return { ...layer, paint } as Layer
    }
    case 'symbol': {
      // No sprite sheet: drop icon-only layers (POIs, shields), keep the lettering.
      if (!layout['text-field']) return null
      if (/poi|shield|oneway/.test(id)) return null
      delete layout['icon-image']
      const water = sl === 'water_name' || sl === 'waterway' || /water|ocean|sea|lake/.test(id)
      paint['text-color'] = water ? p.waterText : p.text
      paint['text-halo-color'] = p.halo
      paint['text-halo-width'] = 1.2
      delete paint['icon-color']
      return { ...layer, layout, paint } as Layer
    }
    case 'raster':
    case 'hillshade':
    case 'heatmap':
    case 'circle':
    default:
      return null
  }
}

/** A fine shoreline traced along every water polygon. */
function shoreLayer(which: VectorBaseId, source: string): Layer {
  const p = PALETTES[which]
  return {
    id: layerId(which, 'kl-shoreline'),
    type: 'line',
    source,
    'source-layer': 'water',
    layout: { 'line-join': 'round' },
    paint: {
      'line-color': p.shore,
      'line-opacity': p.shoreOpacity,
      'line-width': ['interpolate', ['linear'], ['zoom'], 2, 0.4, 8, 0.9, 14, 1.4],
    },
  }
}

const styleCache = new Map<VectorBaseId, Promise<StyleSpecification>>()

export function fetchOfmStyle(which: VectorBaseId): Promise<StyleSpecification> {
  let hit = styleCache.get(which)
  if (!hit) {
    hit = fetchWithTimeout(OFM_STYLES[which], { timeout: 12_000 })
      .then((r) => (r.ok ? (r.json() as Promise<StyleSpecification>) : Promise.reject(new Error(`OpenFreeMap answered ${r.status}`))))
      .then((s) => {
        if (!s || !Array.isArray(s.layers) || !s.sources) throw new Error('Not a style')
        return s
      })
    // A failure is not cached: the next switch to this base tries again.
    hit.catch(() => styleCache.delete(which))
    styleCache.set(which, hit)
  }
  return hit
}

/** Layer ids added for each vector base, for switching visibility. */
const added: Partial<Record<VectorBaseId, string[]>> = {}
/** Source ids the vector bases draw from: what the tile-health check watches. */
export const vectorSourceIds = (map: MLMap) => Object.keys(map.getStyle().sources ?? {}).filter((id) => id.startsWith(SOURCE_PREFIX))

/**
 * Add a vector base's layers to the globe (once) and resolve true, or false if
 * OpenFreeMap could not be reached. Layers start hidden; use showVectorBase.
 */
export async function ensureVectorBase(map: MLMap, which: VectorBaseId): Promise<boolean> {
  if (added[which] && map.getLayer(added[which]![0])) return true
  let style: StyleSpecification
  try {
    style = await fetchOfmStyle(which)
  } catch {
    return false
  }
  if (!map.getStyle() || !map.getLayer(VECTOR_ANCHOR)) return false
  if (added[which] && map.getLayer(added[which]![0])) return true
  // Both styles read the same OpenMapTiles planet; share one source per original id.
  const sourceIds = new Map<string, string>()
  for (const [id, src] of Object.entries(style.sources) as [string, SourceSpecification][]) {
    if (src.type !== 'vector') continue
    const mine = `${SOURCE_PREFIX}${id}`
    sourceIds.set(id, mine)
    if (!map.getSource(mine)) map.addSource(mine, src)
  }
  const ids: string[] = []
  const add = (l: Layer) => {
    map.addLayer({ ...l, layout: { ...((l as { layout?: object }).layout ?? {}), visibility: 'none' } } as LayerSpecification, VECTOR_ANCHOR)
    ids.push(l.id)
  }
  const symbols: Layer[] = []
  let shoreAdded = false
  for (const raw of style.layers as Layer[]) {
    const src = (raw as { source?: string }).source
    if (src !== undefined && !sourceIds.has(src)) continue
    const inked = inkLayer(raw, which)
    if (!inked) continue
    const layer = { ...inked, id: layerId(which, raw.id), ...(src ? { source: sourceIds.get(src)! } : {}) } as Layer
    // Lettering goes on top of every fill and line, after the shoreline.
    if (layer.type === 'symbol') {
      symbols.push(layer)
      continue
    }
    try {
      add(layer)
    } catch {
      continue
    }
    if (!shoreAdded && raw['source-layer'] === 'water' && raw.type === 'fill' && src) {
      add(shoreLayer(which, sourceIds.get(src)!))
      shoreAdded = true
    }
  }
  for (const s of symbols) {
    try {
      add(s)
    } catch {
      /* a layer this MapLibre cannot read: leave it out */
    }
  }
  added[which] = ids
  return ids.length > 0
}

/** Show one vector base (or none) and hide the other. */
export function showVectorBase(map: MLMap, which: VectorBaseId | null) {
  for (const key of Object.keys(added) as VectorBaseId[]) {
    const vis = key === which ? 'visible' : 'none'
    for (const id of added[key] ?? []) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', vis)
  }
}

/** True once this base's layers are on the globe. */
export const vectorBaseReady = (map: MLMap, which: VectorBaseId) => !!added[which]?.length && !!map.getLayer(added[which]![0])
