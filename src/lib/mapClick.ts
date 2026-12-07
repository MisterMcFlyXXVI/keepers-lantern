import type { MapGeoJSONFeature, Map as MLMap, PointLike } from 'maplibre-gl'

/**
 * One click pass for the whole globe. Each clickable layer registers its map
 * layer ids, a priority (lower wins) and what a hit on it does; Globe runs a
 * single queryRenderedFeatures over every registered layer and hands the top
 * hit to its owner, or treats the click as a tap on the open sea.
 */
export interface ClickEvent {
  point: { x: number; y: number }
  lngLat: { lng: number; lat: number }
}

interface Target {
  priority: number
  handle: (f: MapGeoJSONFeature, e: ClickEvent) => void
}

const targets = new Map<string, Target>()

/** Registers click targets; returns the function that removes them. */
export function registerMapClick(layerIds: string[], priority: number, handle: Target['handle']): () => void {
  const t: Target = { priority, handle }
  for (const id of layerIds) targets.set(id, t)
  return () => {
    for (const id of layerIds) if (targets.get(id) === t) targets.delete(id)
  }
}

/** Ids handled elsewhere (ships, OSM) still stop the click from reaching the sea beneath. */
export const NO_OP = () => {}

const HIT_PX = 12

/** The highest-priority registered feature under a point, if any. */
export function pickAt(map: MLMap, point: { x: number; y: number }): { feature: MapGeoJSONFeature; target: Target } | null {
  const layers = [...targets.keys()].filter((id) => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') !== 'none')
  if (!layers.length) return null
  const box: [PointLike, PointLike] = [
    [point.x - HIT_PX, point.y - HIT_PX],
    [point.x + HIT_PX, point.y + HIT_PX],
  ]
  let best: { feature: MapGeoJSONFeature; target: Target } | null = null
  for (const feature of map.queryRenderedFeatures(box, { layers })) {
    const target = targets.get(feature.layer.id)
    if (target && (!best || target.priority < best.target.priority)) best = { feature, target }
  }
  return best
}
