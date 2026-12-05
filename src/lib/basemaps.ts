import type { StyleSpecification } from 'maplibre-gl'
import { WORLD_POLYGON, graticule, specialParallels } from './wireframe'
import { gibsDate, gibsTrueColorTiles } from './weather'

export type BaseMapId = 'satellite' | 'archive' | 'dark' | 'voyager' | 'wireframe' | 'ocean'

export interface BaseMapOption {
  id: BaseMapId
  label: string
  caption: string
  /** CSS background for the selector swatch. */
  swatch: string
  /** Raster layer id, or null for the bundled vector wireframe. */
  raster: string | null
}

export const BASE_MAPS: BaseMapOption[] = [
  {
    id: 'satellite',
    label: 'Satellite',
    caption: 'ESRI World Imagery',
    swatch: 'radial-gradient(circle at 30% 30%, #4d6b3a, #1f3a4d 55%, #0d1a26)',
    raster: 'base-satellite',
  },
  {
    id: 'archive',
    label: 'Archive Imagery',
    caption: 'ESRI World Imagery Wayback',
    swatch: 'radial-gradient(circle at 30% 30%, #8a7350, #4a3b26 60%, #231a10)',
    raster: 'base-archive',
  },
  {
    id: 'dark',
    label: 'Night Watch',
    caption: 'CartoDB Dark Matter',
    swatch: 'radial-gradient(circle at 30% 30%, #3a3f46, #16191d 60%, #0a0b0d)',
    raster: 'base-dark',
  },
  {
    id: 'voyager',
    label: 'Vellum Chart',
    caption: 'CartoDB Voyager · parchment',
    swatch: 'radial-gradient(circle at 30% 30%, #f6eedb, #d9cdb0 60%, #b9c7cc)',
    raster: 'base-voyager',
  },
  {
    id: 'wireframe',
    label: 'Brass & Slate',
    caption: 'Offline wireframe globe',
    swatch:
      'repeating-linear-gradient(0deg, transparent 0 7px, rgba(200,162,82,.55) 7px 8px), repeating-linear-gradient(90deg, transparent 0 7px, rgba(200,162,82,.35) 7px 8px), #0B131E',
    raster: null,
  },
  {
    id: 'ocean',
    label: 'Ocean Floor',
    caption: 'ESRI Ocean · bathymetry',
    swatch: 'radial-gradient(circle at 30% 30%, #b8d4e3, #5f8fb0 55%, #24476b)',
    raster: 'base-ocean',
  },
]

export const SEAMARK_LAYER_ID = 'seamarks'
/** Weather radar frames are inserted directly beneath this layer. */
export const RADAR_ANCHOR = 'anchor-radar'
/** Solar terminator bands are inserted directly beneath this layer. */
export const TERMINATOR_ANCHOR = 'anchor-terminator'
export const CLOUD_LAYER_ID = 'gibs-clouds'
export const WAYBACK_RELEASE = 10

export const WIREFRAME_SOURCES = { land: 'wire-land', coast: 'wire-coast', borders: 'wire-borders' } as const
/** Lines drawn only in Brass & Slate mode (coastline and land always draw underneath as a fallback). */
export const WIREFRAME_ONLY_LAYERS = ['wire-graticule', 'wire-parallels', 'wire-borders'] as const

const carto = (style: string) =>
  ['a', 'b', 'c', 'd'].map((s) => `https://${s}.basemaps.cartocdn.com/${style}/{z}/{x}/{y}@2x.png`)

const CARTO_ATTRIBUTION =
  '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors © <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>'
const ESRI = 'Esri, Maxar, Earthstar Geographics, and the GIS User Community'

const empty = { type: 'FeatureCollection' as const, features: [] }
const BRASS = '#C8A252'

/**
 * The complete style, passed straight to `new Map({ style })`: every source is an
 * inline raster/GeoJSON definition, so there is no external style JSON to fail.
 * Switching base maps is a visibility change, so overlays survive.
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
      'src-satellite': {
        type: 'raster',
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 19,
        attribution: `Imagery © <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> — ${ESRI}`,
      },
      'src-archive': {
        type: 'raster',
        tiles: [
          `https://wayback.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/WMTS/1.0.0/default028mm/MapServer/tile/${WAYBACK_RELEASE}/{z}/{y}/{x}`,
        ],
        tileSize: 256,
        maxzoom: 19,
        attribution: 'Archive imagery: Esri World Imagery Wayback',
      },
      'src-dark': { type: 'raster', tiles: carto('dark_all'), tileSize: 256, maxzoom: 20, attribution: CARTO_ATTRIBUTION },
      'src-voyager': {
        type: 'raster',
        tiles: carto('rastertiles/voyager'),
        tileSize: 256,
        maxzoom: 20,
        attribution: CARTO_ATTRIBUTION,
      },
      'src-ocean': {
        type: 'raster',
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Ocean/World_Ocean_Base/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 13,
        attribution: 'Ocean basemap © Esri, GEBCO, NOAA, National Geographic, DeLorme, HERE, Geonames.org and others',
      },
      [WIREFRAME_SOURCES.land]: { type: 'geojson', data: empty },
      [WIREFRAME_SOURCES.coast]: { type: 'geojson', data: empty },
      [WIREFRAME_SOURCES.borders]: { type: 'geojson', data: empty },
      'wire-graticule': { type: 'geojson', data: graticule(15) },
      'wire-parallels': { type: 'geojson', data: specialParallels() },
      'base-tint': { type: 'geojson', data: WORLD_POLYGON },
      clouds: {
        type: 'raster',
        tiles: [gibsTrueColorTiles(gibsDate())],
        tileSize: 256,
        maxzoom: 9,
        attribution:
          'Clouds: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA EOSDIS GIBS</a> (MODIS Terra)',
      },
      seamarks: {
        type: 'raster',
        tiles: ['https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png'],
        tileSize: 256,
        maxzoom: 18,
        attribution: 'Seamarks © <a href="https://www.openseamap.org" target="_blank" rel="noopener">OpenSeaMap</a>',
      },
    },
    layers: [
      { id: 'ocean-floor', type: 'background', paint: { 'background-color': '#0B131E' } },

      // Bundled vector land & coastline: the wireframe globe's body, and a fallback
      // that is always present underneath the raster maps.
      { id: 'wire-land', type: 'fill', source: WIREFRAME_SOURCES.land, paint: { 'fill-color': '#122235', 'fill-antialias': true } },
      {
        id: 'wire-coast-glow',
        type: 'line',
        source: WIREFRAME_SOURCES.coast,
        paint: { 'line-color': BRASS, 'line-width': 4, 'line-blur': 4, 'line-opacity': 0.25 },
      },
      {
        id: 'wire-coast',
        type: 'line',
        source: WIREFRAME_SOURCES.coast,
        layout: { 'line-join': 'round' },
        paint: { 'line-color': BRASS, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.9, 6, 1.6], 'line-opacity': 0.6 },
      },

      { id: 'base-satellite', type: 'raster', source: 'src-satellite', layout: { visibility: vis('satellite') } },
      { id: 'base-archive', type: 'raster', source: 'src-archive', layout: { visibility: vis('archive') } },
      { id: 'base-dark', type: 'raster', source: 'src-dark', layout: { visibility: vis('dark') } },
      { id: 'base-voyager', type: 'raster', source: 'src-voyager', layout: { visibility: vis('voyager') } },
      { id: 'base-ocean', type: 'raster', source: 'src-ocean', layout: { visibility: vis('ocean') } },

      // Parchment wash for Vellum Chart, sepia wash for the archival plate filter.
      { id: 'base-tint', type: 'fill', source: 'base-tint', layout: { visibility: 'none' }, paint: { 'fill-antialias': false } },

      // Brass & Slate extras.
      {
        id: 'wire-graticule',
        type: 'line',
        source: 'wire-graticule',
        layout: { visibility: vis('wireframe') },
        paint: {
          'line-color': BRASS,
          'line-width': ['case', ['==', ['get', 'kind'], 'prime'], 1, 0.6],
          'line-opacity': ['case', ['==', ['get', 'kind'], 'prime'], 0.55, 0.35],
        },
      },
      {
        id: 'wire-parallels',
        type: 'line',
        source: 'wire-parallels',
        layout: { visibility: vis('wireframe') },
        paint: {
          'line-color': BRASS,
          'line-width': ['case', ['==', ['get', 'kind'], 'equator'], 1.4, 1],
          'line-opacity': 0.55,
          'line-dasharray': [4, 3],
        },
      },
      {
        id: 'wire-borders',
        type: 'line',
        source: WIREFRAME_SOURCES.borders,
        layout: { visibility: vis('wireframe') },
        paint: { 'line-color': BRASS, 'line-width': 0.5, 'line-opacity': 0.3 },
      },

      // Historic charts are inserted here (before clouds) at runtime.
      { id: CLOUD_LAYER_ID, type: 'raster', source: 'clouds', layout: { visibility: 'none' }, paint: { 'raster-opacity': 0.6 } },
      // Solar terminator bands go beneath this anchor; radar goes above them.
      { id: TERMINATOR_ANCHOR, type: 'background', layout: { visibility: 'none' } },
      { id: RADAR_ANCHOR, type: 'background', layout: { visibility: 'none' } },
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
