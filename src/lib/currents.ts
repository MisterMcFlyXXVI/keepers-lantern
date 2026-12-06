import type { Map as MLMap, PointLike } from 'maplibre-gl'
import { persistedStore } from './persisted'

/** Trade Winds & Currents overlay, remembered between visits. */
export const currentsOn = persistedStore<boolean>('kl.currents', false, (v): v is boolean => typeof v === 'boolean')

export const FLOW_SOURCE = 'ocean-flows'
/** A wide, invisible line under each flow, so a finger can find it. */
export const FLOW_HIT_LAYER = 'ocean-flow-hit'

/** The current or wind belt under a tap, if the overlay is on. */
export function currentAt(map: MLMap, point: { x: number; y: number }): string | null {
  if (!map.getLayer(FLOW_HIT_LAYER) || map.getLayoutProperty(FLOW_HIT_LAYER, 'visibility') === 'none') return null
  const box: [PointLike, PointLike] = [
    [point.x - 4, point.y - 4],
    [point.x + 4, point.y + 4],
  ]
  const hit = map.queryRenderedFeatures(box, { layers: [FLOW_HIT_LAYER] })[0]
  const id = hit?.properties?.id
  return typeof id === 'string' ? id : null
}

/**
 * Dash patterns stepped in turn to make the dashes run along the line, in the
 * direction the line is drawn (the direction of flow).
 */
export const DASHES: number[][] = [
  [0, 4, 3],
  [0.5, 4, 2.5],
  [1, 4, 2],
  [1.5, 4, 1.5],
  [2, 4, 1],
  [2.5, 4, 0.5],
  [3, 4, 0],
  [0, 0.5, 3, 3.5],
  [0, 1, 3, 3],
  [0, 1.5, 3, 2.5],
  [0, 2, 3, 2],
  [0, 2.5, 3, 1.5],
  [0, 3, 3, 1],
  [0, 3.5, 3, 0.5],
]
