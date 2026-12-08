import type { Feature, FeatureCollection, MultiLineString, MultiPolygon, Point, Position } from 'geojson'
import type { GeometryCollection, MultiLineString as TopoMultiLine, Topology } from 'topojson-specification'

/**
 * World time zones from Natural Earth's 1:10m `ne_10m_time_zones` (public domain),
 * simplified and shipped as TopoJSON in `data/earth/timeZones.topo.json` so the overlay
 * works offline with no keys. Natural Earth gives each zone's standard offset;
 * the live clock in the HUD comes from tz-lookup and includes daylight saving.
 *
 * The International Date Line is the set of borders between zones east and west
 * of UTC near ±180°, extracted when the file was built, then carried to the poles.
 */
export interface ZoneProps {
  zone: number
  label: string
  places: string
}

export interface TimeZoneData {
  zones: FeatureCollection<MultiPolygon, ZoneProps>
  borders: Feature<MultiLineString>
  dateline: Feature<MultiLineString>
  labels: FeatureCollection<Point, { label: string }>
}

type Objects = { zones: GeometryCollection<ZoneProps>; dateline: TopoMultiLine }

let pending: Promise<TimeZoneData> | null = null

export function loadTimeZones(): Promise<TimeZoneData> {
  pending ??= Promise.all([import('../data/earth/timeZones.topo.json'), import('topojson-client')]).then(([mod, topo]) => {
    const t = ((mod as { default?: unknown }).default ?? mod) as unknown as Topology<Objects>
    const zones = topo.feature(t, t.objects.zones) as unknown as FeatureCollection<MultiPolygon, ZoneProps>
    const borders: Feature<MultiLineString> = { type: 'Feature', properties: {}, geometry: topo.mesh(t, t.objects.zones, (a, b) => a !== b) }
    const dl = topo.feature(t, t.objects.dateline) as unknown as Feature<MultiLineString>
    const dateline: Feature<MultiLineString> = { type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: extendToPoles(dl.geometry.coordinates) } }
    return { zones, borders, dateline, labels: labelPoints(zones) }
  })
  return pending
}

/** Carry the date line from its northern and southern ends to the poles along their meridians. */
function extendToPoles(lines: Position[][]): Position[][] {
  const pts = lines.flat()
  if (!pts.length) return lines
  const north = pts.reduce((a, b) => (b[1] > a[1] ? b : a))
  const south = pts.reduce((a, b) => (b[1] < a[1] ? b : a))
  return [...lines, [north, [north[0], 90]], [south, [south[0], -90]]]
}

function inRing(x: number, y: number, ring: Position[]) {
  let c = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
  }
  return c
}

/** Planar area of a ring, for picking each zone's largest piece. */
function area(ring: Position[]) {
  let s = 0
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) s += (ring[j][0] + ring[i][0]) * (ring[j][1] - ring[i][1])
  return Math.abs(s / 2)
}

/**
 * One label per zone piece large enough to read, placed at the point of a coarse
 * grid that lies deepest inside the piece (kept between 60°S and 70°N, where the
 * zones are worth reading).
 */
function labelPoints(zones: FeatureCollection<MultiPolygon, ZoneProps>): FeatureCollection<Point, { label: string }> {
  const out: Feature<Point, { label: string }>[] = []
  for (const f of zones.features) {
    for (const poly of f.geometry.coordinates) {
      const ring = poly[0]
      if (area(ring) < 60) continue
      let minX = 180, maxX = -180, minY = 90, maxY = -90
      for (const [x, y] of ring) {
        minX = Math.min(minX, x)
        maxX = Math.max(maxX, x)
        minY = Math.min(minY, y)
        maxY = Math.max(maxY, y)
      }
      minY = Math.max(minY, -60)
      maxY = Math.min(maxY, 70)
      if (maxY <= minY) continue
      let best: Position | null = null
      let bestD = -1
      const N = 14
      for (let i = 1; i < N; i++)
        for (let j = 1; j < N; j++) {
          const x = minX + ((maxX - minX) * i) / N
          const y = minY + ((maxY - minY) * j) / N
          if (!inRing(x, y, ring) || poly.slice(1).some((h) => inRing(x, y, h))) continue
          let d = Infinity
          for (const [rx, ry] of ring) d = Math.min(d, (rx - x) ** 2 + (ry - y) ** 2)
          // Prefer low latitudes a little: labels near the equator stay in view longer.
          d *= 1 - Math.abs(y) / 200
          if (d > bestD) {
            bestD = d
            best = [x, y]
          }
        }
      if (best) out.push({ type: 'Feature', properties: { label: f.properties.label }, geometry: { type: 'Point', coordinates: best } })
    }
  }
  return { type: 'FeatureCollection', features: out }
}
