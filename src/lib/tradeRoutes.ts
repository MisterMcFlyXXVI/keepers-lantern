import type { Map as MLMap, PointLike } from 'maplibre-gl'

/** The MapLibre layers of components/TradeRoutesLayer. */
export const TRADE_LAYER = {
  casing: 'trade-casing',
  sea: 'trade-sea',
  land: 'trade-land',
  hit: 'trade-hit',
  selected: 'trade-selected',
  stop: 'trade-stop',
  name: 'trade-name',
} as const

/** The waystation under a screen point, or the first waystation of a route line tapped. */
export function tradeAt(map: MLMap, point: { x: number; y: number }): string | undefined {
  const r = 12
  const box: [PointLike, PointLike] = [
    [point.x - r, point.y - r],
    [point.x + r, point.y + r],
  ]
  if (map.getLayer(TRADE_LAYER.stop)) {
    const hit = map.queryRenderedFeatures(box, { layers: [TRADE_LAYER.stop] })[0]
    if (hit?.properties?.id) return hit.properties.id as string
  }
  if (map.getLayer(TRADE_LAYER.hit)) {
    const hit = map.queryRenderedFeatures(box, { layers: [TRADE_LAYER.hit] })[0]
    if (hit?.properties?.first) return hit.properties.first as string
  }
  return undefined
}
