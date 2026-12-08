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

/** Half-size of the hit box for drawn map features: wider for a fingertip than a mouse. */
const coarse = () => typeof window !== 'undefined' && !!window.matchMedia?.('(pointer: coarse)').matches
const hitPx = () => (coarse() ? 18 : 12)

/** How far from a pin a tap may land and still open it, in px. */
export const pinReach = () => (coarse() ? 30 : 20)

/**
 * The visible pin (or pin bubble) nearest to a tap that missed every pin, if one
 * lies within reach. Distance is measured to the edge of the pin's box, so a tap
 * just off a lighthouse's lantern still finds the lighthouse, not the sea under it.
 */
export function nearestPin(container: HTMLElement, point: { x: number; y: number }, reach = pinReach()): HTMLElement | null {
  const box = container.getBoundingClientRect()
  const x = point.x + box.left
  const y = point.y + box.top
  let best: HTMLElement | null = null
  let bestD = reach
  for (const el of container.querySelectorAll<HTMLElement>('.kl-pin, .kl-cluster')) {
    if (el.matches('.kl-hidden, .kl-occluded, .kl-clustered, .kl-cluster-gone')) continue
    // The pin's own mark, not its text label, is what a visitor aims at.
    const r = el.getBoundingClientRect()
    if (!r.width && !r.height) continue
    const dx = Math.max(r.left - x, 0, x - r.right)
    const dy = Math.max(r.top - y, 0, y - r.bottom)
    const d = Math.hypot(dx, dy)
    if (d <= bestD) {
      best = el
      bestD = d
    }
  }
  return best
}

/** The highest-priority registered feature under a point, if any. */
export function pickAt(map: MLMap, point: { x: number; y: number }): { feature: MapGeoJSONFeature; target: Target } | null {
  const layers = [...targets.keys()].filter((id) => map.getLayer(id) && map.getLayoutProperty(id, 'visibility') !== 'none')
  if (!layers.length) return null
  const box: [PointLike, PointLike] = [
    [point.x - hitPx(), point.y - hitPx()],
    [point.x + hitPx(), point.y + hitPx()],
  ]
  let best: { feature: MapGeoJSONFeature; target: Target } | null = null
  for (const feature of map.queryRenderedFeatures(box, { layers })) {
    const target = targets.get(feature.layer.id)
    if (target && (!best || target.priority < best.target.priority)) best = { feature, target }
  }
  return best
}
