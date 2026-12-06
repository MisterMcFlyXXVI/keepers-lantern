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
