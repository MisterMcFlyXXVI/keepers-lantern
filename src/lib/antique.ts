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

/** The engraved globe's own colours, restored when no era tint is set. */
const ANTIQUE_DEFAULT = { sea: SEA, land: VELLUM_LAND, ink: INK }

/**
 * Recolours the engraved globe to an era's palette (null restores its own):
 * the sea, the land, and the ink of its coasts, rules and compass roses.
 */
export function tintAntique(map: MLMap, palette: { sea: string; land: string; ink: string } | null) {
  const p = palette ?? ANTIQUE_DEFAULT
  const set = (id: string, prop: 'background-color' | 'fill-color' | 'line-color', v: string) => {
    if (map.getLayer(id)) map.setPaintProperty(id, prop, v)
  }
  set('antique-sea', 'background-color', p.sea)
  set('antique-land', 'fill-color', p.land)
  for (const id of ['antique-coast', 'antique-rules', 'antique-polar', 'antique-rose-rings']) set(id, 'line-color', p.ink)
}
