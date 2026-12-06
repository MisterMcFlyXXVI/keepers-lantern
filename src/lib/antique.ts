import type { FeatureCollection, LineString, Point, Polygon } from 'geojson'
import type { LayerSpecification, Map as MLMap, SourceSpecification } from 'maplibre-gl'

/**
 * The 17th-century Antiquarian Engraved Globe: a Vintage Globe Skin drawn
 * entirely from data bundled with the app (Natural Earth land and coastlines,
 * plus geometry made here), so it renders at once with no tile server.
 *
 * Aged vellum seas, sepia-ink coastlines with two stippled engraving rules,
 * a 15° graticule, double-ruled equator and tropics, and portolan rhumb lines
 * (eight winds in ink, half winds in green, quarter winds in red) radiating
 * from compass roses in the Atlantic, Indian and Pacific oceans.
 */

// The Natural Earth sources defined in basemaps.ts (WIREFRAME_SOURCES), filled once at load.
const LAND = 'wire-land'
const COAST = 'wire-coast'
const BORDERS = 'wire-borders'

const SEA = '#E8DEC8'
const VELLUM_LAND = '#DAC69C'
const INK = '#4A3420'
const SEPIA = '#6B4C2C'
const GREEN_INK = '#3E5A3A'
const RED_INK = '#9A3B26'

/** Where the compass roses sit: [longitude, latitude]. */
export const ROSE_NODES: { name: string; at: [number, number] }[] = [
  { name: 'Atlantic', at: [-32, 14] },
  { name: 'Indian', at: [72, -10] },
  { name: 'Pacific', at: [-148, 6] },
]

/** Period-style Latin sea names, placed as engraved cartouche lettering. */
const SEA_NAMES: { text: string; at: [number, number] }[] = [
  { text: 'OCEANUS ATLANTICUS', at: [-40, 32] },
  { text: 'OCEANUS AETHIOPICUS', at: [-14, -24] },
  { text: 'OCEANUS INDICUS', at: [80, -28] },
  { text: 'MARE PACIFICUM', at: [-135, -16] },
  { text: 'MAR DEL ZUR', at: [-112, 14] },
  { text: 'TERRA AUSTRALIS INCOGNITA', at: [40, -72] },
]

const RAD = Math.PI / 180
const MAX_LAT = 78
const mercY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * RAD) / 2))
const latOf = (y: number) => (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / RAD
const wrap = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** Split a run of points wherever it crosses the antimeridian. */
function splitAtDateline(pts: [number, number][]): [number, number][][] {
  const out: [number, number][][] = []
  let cur: [number, number][] = []
  let prev: number | null = null
  for (const [lon0, lat] of pts) {
    const lon = wrap(lon0)
    if (prev !== null && Math.abs(lon - prev) > 180) {
      if (cur.length > 1) out.push(cur)
      cur = []
    }
    cur.push([lon, lat])
    prev = lon
  }
  if (cur.length > 1) out.push(cur)
  return out
}

/**
 * Thirty-two rhumb lines (loxodromes: constant compass bearing) from each rose.
 * A rhumb line is straight on a Mercator chart, so each one is traced there and
 * carried back to latitude and longitude.
 */
export function rhumbLines(length = 70): FeatureCollection<LineString> {
  const features: FeatureCollection<LineString>['features'] = []
  for (const node of ROSE_NODES) {
    const [lon0, lat0] = node.at
    const x0 = lon0 * RAD
    const y0 = mercY(lat0)
    for (let i = 0; i < 32; i++) {
      const θ = (i / 32) * 2 * Math.PI
      const kind = i % 4 === 0 ? 'wind' : i % 4 === 2 ? 'half' : 'quarter'
      const pts: [number, number][] = []
      const steps = 70
      for (let k = 0; k <= steps; k++) {
        const t = (k / steps) * length * RAD
        const x = x0 + Math.sin(θ) * t
        const y = y0 + Math.cos(θ) * t
        const lat = latOf(y)
        if (Math.abs(lat) > MAX_LAT) break
        pts.push([x / RAD, lat])
      }
      for (const seg of splitAtDateline(pts)) {
        features.push({ type: 'Feature', properties: { kind, node: node.name }, geometry: { type: 'LineString', coordinates: seg } })
      }
    }
  }
  return { type: 'FeatureCollection', features }
}

/** A point `r` degrees of arc from a node at bearing `θ` (small-circle approximation). */
function offset([lon, lat]: [number, number], r: number, θ: number): [number, number] {
  return [lon + (r * Math.sin(θ)) / Math.cos(lat * RAD), lat + r * Math.cos(θ)]
}

/** Each rose: an eight-pointed star (long cardinal points) and two rings. */
export function compassRoses(): { stars: FeatureCollection<Polygon>; rings: FeatureCollection<LineString> } {
  const stars: FeatureCollection<Polygon>['features'] = []
  const rings: FeatureCollection<LineString>['features'] = []
  for (const node of ROSE_NODES) {
    const star: [number, number][] = []
    for (let i = 0; i < 16; i++) {
      const θ = (i / 16) * 2 * Math.PI
      const r = i % 4 === 0 ? 5 : i % 2 === 0 ? 2.8 : 0.9
      star.push(offset(node.at, r, θ))
    }
    star.push(star[0])
    stars.push({ type: 'Feature', properties: { node: node.name }, geometry: { type: 'Polygon', coordinates: [star] } })
    for (const r of [3.4, 4.2]) {
      const ring: [number, number][] = []
      for (let i = 0; i <= 72; i++) ring.push(offset(node.at, r, (i / 72) * 2 * Math.PI))
      rings.push({ type: 'Feature', properties: { node: node.name }, geometry: { type: 'LineString', coordinates: ring } })
    }
  }
  return { stars: { type: 'FeatureCollection', features: stars }, rings: { type: 'FeatureCollection', features: rings } }
}

/** Parallels drawn as double rules: the equator and both tropics. */
function doubleRules(): FeatureCollection<LineString> {
  const ε = 23.436
  return {
    type: 'FeatureCollection',
    features: [0, ε, -ε].map((lat) => {
      const pts: [number, number][] = []
      for (let lon = -180; lon <= 180; lon += 2) pts.push([lon, lat])
      return { type: 'Feature', properties: { kind: lat === 0 ? 'equator' : 'tropic' }, geometry: { type: 'LineString', coordinates: pts } }
    }),
  }
}

/** The polar circles, single and dotted. */
function polarCircles(): FeatureCollection<LineString> {
  const lat = 90 - 23.436
  return {
    type: 'FeatureCollection',
    features: [lat, -lat].map((φ) => {
      const pts: [number, number][] = []
      for (let lon = -180; lon <= 180; lon += 2) pts.push([lon, φ])
      return { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts } }
    }),
  }
}

/** A plain 15° graticule. */
function graticule15(): FeatureCollection<LineString> {
  const features: FeatureCollection<LineString>['features'] = []
  for (let lon = -180; lon < 180; lon += 15) {
    const pts: [number, number][] = []
    for (let lat = -80; lat <= 80; lat += 2) pts.push([lon, lat])
    features.push({ type: 'Feature', properties: { kind: lon === 0 ? 'prime' : 'meridian' }, geometry: { type: 'LineString', coordinates: pts } })
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    if (lat === 0) continue
    const pts: [number, number][] = []
    for (let lon = -180; lon <= 180; lon += 2) pts.push([lon, lat])
    features.push({ type: 'Feature', properties: { kind: 'parallel' }, geometry: { type: 'LineString', coordinates: pts } })
  }
  return { type: 'FeatureCollection', features }
}

function seaNames(): FeatureCollection<Point> {
  return {
    type: 'FeatureCollection',
    features: SEA_NAMES.map((n) => ({ type: 'Feature', properties: { image: `${ANTIQUE_LABEL_PREFIX}${n.text}` }, geometry: { type: 'Point', coordinates: n.at } })),
  }
}

/** Sea-name images are drawn on demand, when MapLibre first asks for them. */
export const ANTIQUE_LABEL_PREFIX = 'antique-label:'

/** Draw one engraved sea name: spaced italic capitals in sepia ink. */
export function antiqueLabelImage(text: string) {
  const ratio = 2
  const size = 13 * ratio
  const font = `italic 600 ${size}px 'Cormorant Garamond', 'Iowan Old Style', Georgia, serif`
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = font
  const spaced = text.split('').join(' ')
  const w = Math.ceil(g.measureText(spaced).width) + 12 * ratio
  const h = Math.ceil(size * 1.5)
  c.width = w
  c.height = h
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 3 * ratio
  g.strokeStyle = 'rgba(232, 222, 200, 0.85)'
  g.strokeText(spaced, w / 2, h / 2)
  g.fillStyle = '#4A3420'
  g.fillText(spaced, w / 2, h / 2)
  return { image: g.getImageData(0, 0, w, h), ratio }
}

export function antiqueSources(): Record<string, SourceSpecification> {
  const roses = compassRoses()
  return {
    'antique-rhumbs': { type: 'geojson', data: rhumbLines() },
    'antique-rose-stars': { type: 'geojson', data: roses.stars },
    'antique-rose-rings': { type: 'geojson', data: roses.rings },
    'antique-rules': { type: 'geojson', data: doubleRules() },
    'antique-polar': { type: 'geojson', data: polarCircles() },
    'antique-graticule': { type: 'geojson', data: graticule15() },
    'antique-names': { type: 'geojson', data: seaNames() },
  }
}

/** Every layer of the skin, in drawing order; all share one visibility. */
export function antiqueLayers(visibility: 'visible' | 'none'): LayerSpecification[] {
  const layout = { visibility }
  return [
    { id: 'antique-sea', type: 'background', layout, paint: { 'background-color': SEA } },
    {
      id: 'antique-graticule',
      type: 'line',
      source: 'antique-graticule',
      layout,
      paint: { 'line-color': SEPIA, 'line-width': ['case', ['==', ['get', 'kind'], 'prime'], 0.9, 0.5], 'line-opacity': 0.4 },
    },
    {
      id: 'antique-rhumbs',
      type: 'line',
      source: 'antique-rhumbs',
      layout,
      paint: {
        'line-color': ['match', ['get', 'kind'], 'wind', INK, 'half', GREEN_INK, RED_INK],
        'line-width': ['match', ['get', 'kind'], 'wind', 0.65, 0.45],
        'line-opacity': ['match', ['get', 'kind'], 'wind', 0.55, 0.42],
      },
    },
    { id: 'antique-land', type: 'fill', source: LAND, layout, paint: { 'fill-color': VELLUM_LAND, 'fill-opacity': 0.9, 'fill-antialias': true } },
    // Country borders: hidden on the engraved globe, drawn by the atlas skins.
    { id: 'antique-borders', type: 'line', source: BORDERS, layout: { ...layout, 'line-join': 'round' }, paint: { 'line-color': SEPIA, 'line-width': 0.6, 'line-opacity': 0 } },
    // Two stippled engraving rules either side of the shore (line-gap-width draws a pair, so
    // the coastline's direction does not matter), then the inked coastline itself.
    {
      id: 'antique-coast-stipple-outer',
      type: 'line',
      source: COAST,
      layout: { ...layout, 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': SEPIA, 'line-width': 1, 'line-gap-width': 8, 'line-dasharray': [0.1, 3.2], 'line-opacity': 0.28 },
    },
    {
      id: 'antique-coast-stipple',
      type: 'line',
      source: COAST,
      layout: { ...layout, 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': SEPIA, 'line-width': 1.3, 'line-gap-width': 3.5, 'line-dasharray': [0.1, 2.2], 'line-opacity': 0.55 },
    },
    {
      id: 'antique-coast',
      type: 'line',
      source: COAST,
      layout: { ...layout, 'line-join': 'round' },
      paint: { 'line-color': INK, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.9, 6, 1.6], 'line-opacity': 0.9 },
    },
    {
      id: 'antique-rules',
      type: 'line',
      source: 'antique-rules',
      layout,
      paint: { 'line-color': INK, 'line-width': 0.75, 'line-gap-width': ['match', ['get', 'kind'], 'equator', 2.6, 2], 'line-opacity': 0.7 },
    },
    {
      id: 'antique-polar',
      type: 'line',
      source: 'antique-polar',
      layout: { ...layout, 'line-cap': 'round' },
      paint: { 'line-color': INK, 'line-width': 1, 'line-dasharray': [0.1, 2.5], 'line-opacity': 0.55 },
    },
    { id: 'antique-rose-rings', type: 'line', source: 'antique-rose-rings', layout, paint: { 'line-color': INK, 'line-width': 0.8, 'line-opacity': 0.75 } },
    { id: 'antique-rose-stars', type: 'fill', source: 'antique-rose-stars', layout, paint: { 'fill-color': '#B08A4E', 'fill-opacity': 0.85, 'fill-outline-color': INK } },
    {
      id: 'antique-names',
      type: 'symbol',
      source: 'antique-names',
      layout: {
        ...layout,
        'icon-image': ['get', 'image'],
        'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.75, 4, 1.1],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
      },
      paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 5, 0.9, 7, 0] },
    },
  ]
}

/** Layer ids of the skin, for switching it on and off. */
export const ANTIQUE_LAYERS = antiqueLayers('none').map((l) => l.id)

/**
 * A Vintage Globe Skin drawn from the bundled data: the colours and weights of
 * every layer of the engraved globe. A layer a skin does without is faded to
 * nothing (visibility stays with the base-map switch in Globe.tsx).
 */
export interface VectorStyle {
  sea: string
  /** One land colour, or three washes that alternate country by country. */
  land: string | [string, string, string]
  landOpacity: number
  /** Coastline ink and width at zoom 1 and 6. */
  coast: string
  coastWidth: [number, number]
  /** Engraved rules along the shore: 'stipple' dots, 'hachure' short strokes, or none. */
  shore: 'stipple' | 'hachure' | null
  shoreInk: string
  /** Graticule ink and opacity; the prime meridian may be picked out in its own colour. */
  graticule: string
  graticuleOpacity: number
  prime: string
  /** Rhumb lines by wind: eight winds, half winds, quarter winds; null hides them. */
  rhumbs: { wind: string; half: string; quarter: string; opacity: number } | null
  /** Double-ruled equator and tropics. */
  rules: string
  rulesOpacity: number
  /** Country borders; null hides them. */
  borders: string | null
  /** Compass roses: ring ink and star fill; null hides them. */
  rose: { ring: string; star: string } | null
  /** The Latin sea-name cartouches. */
  names: boolean
}

/** The 17th-century Antiquarian Engraved Globe's own style. */
export const ENGRAVED_STYLE: VectorStyle = {
  sea: SEA,
  land: VELLUM_LAND,
  landOpacity: 0.9,
  coast: INK,
  coastWidth: [0.9, 1.6],
  shore: 'stipple',
  shoreInk: SEPIA,
  graticule: SEPIA,
  graticuleOpacity: 0.4,
  prime: SEPIA,
  rhumbs: { wind: INK, half: GREEN_INK, quarter: RED_INK, opacity: 0.55 },
  rules: INK,
  rulesOpacity: 0.7,
  borders: null,
  rose: { ring: INK, star: '#B08A4E' },
  names: true,
}

/** Recolours the engraved globe's layers to a skin's style (null restores its own). */
export function styleAntique(map: MLMap, style: VectorStyle | null) {
  const st = style ?? ENGRAVED_STYLE
  const set = (id: string, prop: Parameters<MLMap['setPaintProperty']>[1], v: Parameters<MLMap['setPaintProperty']>[2]) => {
    if (map.getLayer(id)) map.setPaintProperty(id, prop, v)
  }
  set('antique-sea', 'background-color', st.sea)
  set(
    'antique-land',
    'fill-color',
    typeof st.land === 'string' ? st.land : ['match', ['get', 'wash'], 0, st.land[0], 1, st.land[1], st.land[2]],
  )
  set('antique-land', 'fill-opacity', st.landOpacity)
  set('antique-coast', 'line-color', st.coast)
  set('antique-coast', 'line-width', ['interpolate', ['linear'], ['zoom'], 1, st.coastWidth[0], 6, st.coastWidth[1]])
  // Shore rules: dots for the engraved and portolan styles, short dense strokes for hachures.
  const hachure = st.shore === 'hachure'
  set('antique-coast-stipple', 'line-color', st.shoreInk)
  set('antique-coast-stipple', 'line-opacity', st.shore ? (hachure ? 0.6 : 0.55) : 0)
  set('antique-coast-stipple', 'line-width', hachure ? 2.6 : 1.3)
  set('antique-coast-stipple', 'line-dasharray', hachure ? [0.25, 0.9] : [0.1, 2.2])
  set('antique-coast-stipple', 'line-gap-width', hachure ? 1.5 : 3.5)
  set('antique-coast-stipple-outer', 'line-color', st.shoreInk)
  set('antique-coast-stipple-outer', 'line-opacity', st.shore ? (hachure ? 0.32 : 0.28) : 0)
  set('antique-coast-stipple-outer', 'line-width', hachure ? 1.8 : 1)
  set('antique-coast-stipple-outer', 'line-dasharray', hachure ? [0.25, 1.4] : [0.1, 3.2])
  set('antique-coast-stipple-outer', 'line-gap-width', hachure ? 6 : 8)
  set('antique-graticule', 'line-color', ['case', ['==', ['get', 'kind'], 'prime'], st.prime, st.graticule])
  set('antique-graticule', 'line-opacity', st.graticuleOpacity)
  set('antique-graticule', 'line-width', ['case', ['==', ['get', 'kind'], 'prime'], st.prime === st.graticule ? 0.9 : 1.4, 0.5])
  if (st.rhumbs) {
    set('antique-rhumbs', 'line-color', ['match', ['get', 'kind'], 'wind', st.rhumbs.wind, 'half', st.rhumbs.half, st.rhumbs.quarter])
    set('antique-rhumbs', 'line-opacity', ['match', ['get', 'kind'], 'wind', st.rhumbs.opacity, st.rhumbs.opacity * 0.78])
  } else set('antique-rhumbs', 'line-opacity', 0)
  set('antique-rules', 'line-color', st.rules)
  set('antique-rules', 'line-opacity', st.rulesOpacity)
  set('antique-polar', 'line-color', st.rules)
  set('antique-borders', 'line-color', st.borders ?? st.coast)
  set('antique-borders', 'line-opacity', st.borders ? 0.55 : 0)
  set('antique-rose-rings', 'line-color', st.rose?.ring ?? st.coast)
  set('antique-rose-rings', 'line-opacity', st.rose ? 0.75 : 0)
  set('antique-rose-stars', 'fill-color', st.rose?.star ?? st.coast)
  set('antique-rose-stars', 'fill-outline-color', st.rose?.ring ?? st.coast)
  set('antique-rose-stars', 'fill-opacity', st.rose ? 0.85 : 0)
  set('antique-names', 'icon-opacity', st.names ? ['interpolate', ['linear'], ['zoom'], 5, 0.9, 7, 0] : 0)
}
