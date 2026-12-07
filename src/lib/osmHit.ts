import type { Map as MLMap, PointLike } from 'maplibre-gl'
import type { OsmLayer, OsmSelection } from '../state'
import type { OverpassLoader } from './overpass'

export const OSM_LIGHT_DOT = 'osm-lights-dot'
export const OSM_LIGHT_HALO = 'osm-lights-halo'
export const OSM_WRECK_DOT = 'osm-wrecks-dot'
export const OSM_ISLAND_DOT = 'osm-islands-dot'
export const OSM_LANDMARK_PIN = 'osm-landmarks-pin'
/** The bundled coastal forts, dockyards and canals, drawn at every zoom. */
export const OSM_LANDMARK_BUNDLED = 'osm-landmarks-bundled'

const LAYER_OF: Record<string, OsmLayer> = {
  [OSM_LIGHT_DOT]: 'lighthouse',
  [OSM_LIGHT_HALO]: 'lighthouse',
  [OSM_WRECK_DOT]: 'wreck',
  [OSM_ISLAND_DOT]: 'island',
  [OSM_LANDMARK_PIN]: 'landmark',
  [OSM_LANDMARK_BUNDLED]: 'landmark',
}

/** The OSM map layers a tap can open. */
export const OSM_HIT_LAYERS = Object.keys(LAYER_OF)

const loaders = new Map<OsmLayer, OverpassLoader>()
export const registerOsmLoader = (layer: OsmLayer, l: OverpassLoader) => loaders.set(layer, l)

/** The OpenStreetMap feature under a screen point (within a finger-sized box), if any. */
export function osmAt(map: MLMap, point: { x: number; y: number }): OsmSelection | undefined {
  const layers = Object.keys(LAYER_OF).filter((id) => map.getLayer(id))
  if (!layers.length) return undefined
  const r = 12
  const box: [PointLike, PointLike] = [
    [point.x - r, point.y - r],
    [point.x + r, point.y + r],
  ]
  for (const f of map.queryRenderedFeatures(box, { layers })) {
    const layer = LAYER_OF[f.layer.id]
    const id = f.properties?.id as string | undefined
    const feature = id ? loaders.get(layer)?.get(id) : undefined
    if (feature) return { kind: 'osm', layer, id: feature.id, lng: feature.lon, lat: feature.lat, name: feature.name, tags: feature.tags }
  }
  return undefined
}
