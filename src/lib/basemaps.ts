import type { StyleSpecification } from 'maplibre-gl'

export type BaseMapId = 'satellite' | 'dark' | 'voyager'

export interface BaseMapOption {
  id: BaseMapId
  label: string
  caption: string
}

export const BASE_MAPS: BaseMapOption[] = [
  { id: 'satellite', label: 'Satellite', caption: 'ESRI World Imagery' },
  { id: 'dark', label: 'Dark Matter', caption: 'CartoDB' },
  { id: 'voyager', label: 'Voyager', caption: 'CartoDB' },
]

export const SEAMARK_LAYER_ID = 'seamarks'

const carto = (style: string) =>
  ['a', 'b', 'c', 'd'].map(
    (s) => `https://${s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}@2x.png`,
  )

const CARTO_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'

/**
 * One style holds every base map; switching is a visibility change, so the
 * terminator and seamark layers survive without re-adding them.
 */
export function buildAtlasStyle(initial: BaseMapId): StyleSpecification {
  const vis = (id: BaseMapId) => (id === initial ? 'visible' : 'none') as 'visible' | 'none'

  return {
    version: 8,
    projection: { type: 'globe' },
    sky: {
      'sky-color': '#0B131E',
      'horizon-color': '#2B4A6F',
      'fog-color': '#0B131E',
      'sky-horizon-blend': 0.6,
      'horizon-fog-blend': 0.7,
      'fog-ground-blend': 0.6,
      'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 0.85, 5, 0.6, 8, 0],
    },
    sources: {
      satellite: {
        type: 'raster',
        tiles: [
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        ],
        tileSize: 256,
        maxzoom: 19,
        attribution:
          'Imagery © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a>, Maxar, Earthstar Geographics',
      },
      dark: {
        type: 'raster',
        tiles: carto('dark_all'),
        tileSize: 256,
        maxzoom: 20,
        attribution: CARTO_ATTRIBUTION,
      },
      voyager: {
        type: 'raster',
        tiles: carto('rastertiles/voyager'),
        tileSize: 256,
        maxzoom: 20,
        attribution: CARTO_ATTRIBUTION,
      },
      seamarks: {
        type: 'raster',
        tiles: ['https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png'],
        tileSize: 256,
        maxzoom: 18,
        attribution:
          'Seamarks © <a href="https://www.openseamap.org" target="_blank" rel="noopener">OpenSeaMap</a>',
      },
    },
    layers: [
      { id: 'ocean-floor', type: 'background', paint: { 'background-color': '#0B131E' } },
      { id: 'satellite', type: 'raster', source: 'satellite', layout: { visibility: vis('satellite') } },
      {
        id: 'dark',
        type: 'raster',
        source: 'dark',
        layout: { visibility: vis('dark') },
      },
      {
        id: 'voyager',
        type: 'raster',
        source: 'voyager',
        layout: { visibility: vis('voyager') },
      },
      // Terminator layers are inserted here at runtime (before seamarks).
      {
        id: SEAMARK_LAYER_ID,
        type: 'raster',
        source: 'seamarks',
        minzoom: 5,
        layout: { visibility: 'none' },
      },
    ],
  }
}
