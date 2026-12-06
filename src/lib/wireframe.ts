import type { Feature, FeatureCollection, LineString, MultiLineString, MultiPolygon, Polygon } from 'geojson'
import type { GeometryCollection, Topology } from 'topojson-specification'

/**
 * The Brass & Slate wireframe globe: Natural Earth 1:50m data bundled through
 * `world-atlas`, so coastlines render with no tile server at all. The file is
 * loaded as a separate chunk, then cached by the browser.
 */
export interface WireframeData {
  land: FeatureCollection<Polygon | MultiPolygon>
  coastlines: Feature<MultiLineString>
  borders: Feature<MultiLineString>
}

let pending: Promise<WireframeData> | null = null

export function loadWireframe(): Promise<WireframeData> {
  pending ??= Promise.all([import('world-atlas/countries-50m.json'), import('topojson-client')]).then(
    ([atlasModule, topo]) => {
      const atlas = ((atlasModule as { default?: unknown }).default ?? atlasModule) as Topology<{
        countries: GeometryCollection
      }>
      const countries = atlas.objects.countries
      const land = topo.feature(atlas, countries) as unknown as FeatureCollection<Polygon | MultiPolygon>
      // A wash index per country (0–2), so atlas-style skins can colour neighbours apart.
      land.features.forEach((f, i) => {
        f.properties = { ...f.properties, wash: i % 3 }
      })
      const coastlines = {
        type: 'Feature',
        properties: {},
        geometry: topo.mesh(atlas, countries, (a, b) => a === b),
      } as Feature<MultiLineString>
      const borders = {
        type: 'Feature',
        properties: {},
        geometry: topo.mesh(atlas, countries, (a, b) => a !== b),
      } as Feature<MultiLineString>
      return { land, coastlines, borders }
    },
  )
  return pending
}

const line = (coords: [number, number][], props: Record<string, unknown> = {}): Feature<LineString> => ({
  type: 'Feature',
  properties: props,
  geometry: { type: 'LineString', coordinates: coords },
})

/** Meridians and parallels every 15°. */
export function graticule(step = 15): FeatureCollection<LineString> {
  const features: Feature<LineString>[] = []
  for (let lon = -180; lon < 180; lon += step) {
    const pts: [number, number][] = []
    for (let lat = -80; lat <= 80; lat += 2.5) pts.push([lon, lat])
    features.push(line(pts, { kind: lon === 0 ? 'prime' : 'meridian' }))
  }
  for (let lat = -75; lat <= 75; lat += step) {
    if (lat === 0) continue
    const pts: [number, number][] = []
    for (let lon = -180; lon <= 180; lon += 2) pts.push([lon, lat])
    features.push(line(pts, { kind: 'parallel' }))
  }
  return { type: 'FeatureCollection', features }
}

/** Equator, tropics and polar circles (obliquity of the ecliptic ≈ 23.436°). */
export function specialParallels(): FeatureCollection<LineString> {
  const ε = 23.436
  const rows: [number, string][] = [
    [0, 'Equator'],
    [ε, 'Tropic of Cancer'],
    [-ε, 'Tropic of Capricorn'],
    [90 - ε, 'Arctic Circle'],
    [-(90 - ε), 'Antarctic Circle'],
  ]
  return {
    type: 'FeatureCollection',
    features: rows.map(([lat, name]) => {
      const pts: [number, number][] = []
      for (let lon = -180; lon <= 180; lon += 2) pts.push([lon, lat])
      return line(pts, { name, kind: lat === 0 ? 'equator' : 'circle' })
    }),
  }
}

/** A world-covering polygon used to wash raster maps with a tint. */
export const WORLD_POLYGON: Feature<Polygon> = {
  type: 'Feature',
  properties: {},
  geometry: {
    type: 'Polygon',
    coordinates: [
      [
        [-180, -85],
        [180, -85],
        [180, 85],
        [-180, 85],
        [-180, -85],
      ],
    ],
  },
}
