import type { Map as MLMap, PointLike } from 'maplibre-gl'
import { WONDER_FILTERS, type WonderFilter } from '../data/places/wonders'
import { persistedStore } from './persisted'

/** The MapLibre layers of components/WondersLayer. */
export const WONDER_LAYER = {
  fill: 'wonders-zone-fill',
  casing: 'wonders-zone-casing',
  line: 'wonders-zone-line',
  selected: 'wonders-selected',
  pin: 'wonders-pin',
  name: 'wonders-name',
} as const

const LAYER = WONDER_LAYER

/** The Wonders sub-pill, remembered between visits. */
export const wonderFilter = persistedStore<WonderFilter>(
  'kl.wonderFilter',
  'all',
  (v): v is WonderFilter => typeof v === 'string' && WONDER_FILTERS.some((f) => f.id === v),
)

/** The wonder under a screen point: its marker (finger-sized box) or any zone that holds the point. */
export function wonderAt(map: MLMap, point: { x: number; y: number }): string | undefined {
  if (map.getLayer(LAYER.pin)) {
    const r = 13
    const box: [PointLike, PointLike] = [
      [point.x - r, point.y - r],
      [point.x + r, point.y + r],
    ]
    const hit = map.queryRenderedFeatures(box, { layers: [LAYER.pin] })[0]
    if (hit?.properties?.id) return hit.properties.id as string
  }
  if (map.getLayer(LAYER.fill)) {
    const hit = map.queryRenderedFeatures([point.x, point.y], { layers: [LAYER.fill] })[0]
    if (hit?.properties?.id) return hit.properties.id as string
  }
  return undefined
}

