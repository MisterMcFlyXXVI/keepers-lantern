import type { StyleSpecification } from 'maplibre-gl'
import { antiqueLayers, antiqueSources } from './antique'
import { WORLD_POLYGON, graticule, specialParallels } from './wireframe'

export type BaseMapId = 'satellite' | 'archive' | 'dark' | 'voyager' | 'wireframe' | 'ocean' | 'antique'

/** OpenFreeMap's zero-key vector styles, fetched and tinted at runtime (see lib/vectorBase.ts). */
export type VectorBaseId = 'dark' | 'positron'

export interface BaseMapOption {
  id: BaseMapId
  label: string
  caption: string
  /** CSS background for the selector swatch. */
  swatch: string
  /** Raster layer id, or null for a vector or bundled base. */
  raster: string | null
  /** OpenFreeMap vector style drawn for this base. */
  vector?: VectorBaseId
  /** Raster layer shown if the vector style cannot load. */
  fallbackRaster?: string
  /** Vintage Globe Skins are listed in their own part of the picker. */
  skin?: boolean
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
    caption: 'OpenFreeMap · zero-key vector',
    swatch: 'radial-gradient(circle at 30% 30%, #2a3a4e, #111B29 58%, #0B131E)',
    raster: null,
    vector: 'dark',
  },
  {
    id: 'voyager',
    label: 'Vellum Chart',
    caption: 'OpenFreeMap Positron · parchment',
    swatch: 'radial-gradient(circle at 30% 30%, #fbf7ef, #F4EFE6 55%, #cfd3c8)',
    raster: null,
    vector: 'positron',
    fallbackRaster: 'base-lightgray',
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
  {
    id: 'antique',
    label: 'Antiquarian Engraved Globe',
    caption: '17th-century style · built in, offline',
    swatch:
      'repeating-linear-gradient(45deg, transparent 0 9px, rgba(90,62,34,.35) 9px 10px), radial-gradient(circle at 35% 35%, #F1E8D2, #E8DEC8 55%, #c9b48a)',
    raster: null,
    skin: true,
  },
]

export const SEAMARK_LAYER_ID = 'seamarks'
/** Weather radar frames are inserted directly beneath this layer. */
export const RADAR_ANCHOR = 'anchor-radar'
/** Solar terminator bands are inserted directly beneath this layer. */
export const TERMINATOR_ANCHOR = 'anchor-terminator'
/** Live cloud cover (and radar) is inserted directly beneath this layer. */
export const CLOUD_ANCHOR = 'anchor-clouds'
/**
 * The atlas's drawn lines and zones (voyages, trade routes, flights, wonders, coastal
 * landmarks) go beneath this layer, so clouds, radar and the night side lie over them.
 */
export const ATLAS_ANCHOR = 'anchor-atlas'
/** Historic charts and sea temperature go beneath this layer, under the atlas's lines. */
export const CHART_ANCHOR = 'anchor-charts'

/** Adds an atlas line or zone layer beneath the clouds and the night side (at the top if the anchor is missing). */
export function addAtlasLayer(map: { addLayer: (l: never, before?: string) => unknown; getLayer: (id: string) => unknown }, layer: object) {
  map.addLayer(layer as never, map.getLayer(ATLAS_ANCHOR) ? ATLAS_ANCHOR : undefined)
}
export const WAYBACK_RELEASE = 10
/** OpenFreeMap vector base map layers are inserted directly beneath this layer. */
export const VECTOR_ANCHOR = 'anchor-vector'
/** A Historic World Chart skin is inserted directly beneath this layer, above every base. */
export const SKIN_ANCHOR = 'anchor-skin'
/** Glyphs for OpenFreeMap's labels (only requested once a vector base is drawn). */
export const OFM_GLYPHS = 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf'

export const WIREFRAME_SOURCES = { land: 'wire-land', coast: 'wire-coast', borders: 'wire-borders' } as const
/** Lines drawn only in Brass & Slate mode (coastline and land always draw underneath as a fallback). */
export const WIREFRAME_ONLY_LAYERS = ['wire-graticule', 'wire-parallels', 'wire-borders'] as const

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
    glyphs: OFM_GLYPHS,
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
      // Vellum Chart's second fallback, if OpenFreeMap cannot be reached.
      'src-lightgray': {
        type: 'raster',
        tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}'],
        tileSize: 256,
        maxzoom: 16,
        attribution: 'Light gray canvas © Esri, HERE, Garmin, © OpenStreetMap contributors, and the GIS User Community',
      },
      ...antiqueSources(),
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
      { id: 'base-lightgray', type: 'raster', source: 'src-lightgray', layout: { visibility: 'none' } },
      { id: 'base-ocean', type: 'raster', source: 'src-ocean', layout: { visibility: vis('ocean') } },

      // Night Watch and Vellum Chart: OpenFreeMap vector layers go beneath this anchor.
      { id: VECTOR_ANCHOR, type: 'background', layout: { visibility: 'none' } },

      // The 17th-century Antiquarian Engraved Globe, drawn from the bundled Natural Earth data.
      ...antiqueLayers(vis('antique')),

      // A Historic World Chart skin goes beneath this anchor, over every base.
      { id: SKIN_ANCHOR, type: 'background', layout: { visibility: 'none' } },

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

      // Historic charts and sea temperature, then the atlas's lines, then live clouds and radar,
      // are inserted beneath these anchors at runtime.
      { id: CHART_ANCHOR, type: 'background', layout: { visibility: 'none' } },
      { id: ATLAS_ANCHOR, type: 'background', layout: { visibility: 'none' } },
      { id: CLOUD_ANCHOR, type: 'background', layout: { visibility: 'none' } },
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
