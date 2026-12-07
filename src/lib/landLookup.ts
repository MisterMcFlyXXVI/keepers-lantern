import type { MultiPolygon, Polygon } from 'geojson'
import { loadWireframe } from './wireframe'

/**
 * Land, sea and the nearest coast, worked out on the device from the Natural
 * Earth 1:50m country outlines the globe already carries (world-atlas). No
 * network. Coastlines at this scale are generalised, so distances near the
 * shore are approximate (to a mile or two), and large lakes count as land.
 */

interface Ring {
  pts: number[] // lon, lat, lon, lat, …
  w: number
  s: number
  e: number
  n: number
}

interface Country {
  name: string
  rings: Ring[]
}

let index: Promise<Country[]> | null = null

function build(): Promise<Country[]> {
  index ??= loadWireframe().then(({ land }) =>
    land.features.map((f) => {
      const geom = f.geometry as Polygon | MultiPolygon
      const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates
      const rings: Ring[] = []
      for (const poly of polys)
        for (const ring of poly) {
          const pts: number[] = []
          let w = 180
          let s = 90
          let e = -180
          let n = -90
          for (const [x, y] of ring) {
            pts.push(x, y)
            if (x < w) w = x
            if (x > e) e = x
            if (y < s) s = y
            if (y > n) n = y
          }
          rings.push({ pts, w, s, e, n })
        }
      return { name: String((f.properties as { name?: string } | null)?.name ?? ''), rings }
    }),
  )
  return index
}

/** Even–odd rule over every ring of the country (outer rings and holes alike). */
function inside(c: Country, lon: number, lat: number): boolean {
  let hit = false
  for (const r of c.rings) {
    if (lon < r.w || lon > r.e || lat < r.s || lat > r.n) continue
    const p = r.pts
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const yi = p[i + 1]
      const yj = p[j + 1]
      if (yi > lat !== yj > lat && lon < ((p[j] - p[i]) * (lat - yi)) / (yj - yi) + p[i]) hit = !hit
    }
  }
  return hit
}

const NM_PER_DEG = 60

/** Longitude folded into −180…180, so points and 1° cells meet across the antimeridian. */
const normLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** Distance in nautical miles from a point to a segment, on a local flat projection around the point. */
function segmentNm(lon: number, lat: number, ax: number, ay: number, bx: number, by: number): number {
  const k = Math.cos((lat * Math.PI) / 180)
  const wrap = (d: number) => normLon(d)
  const x1 = wrap(ax - lon) * k * NM_PER_DEG
  const y1 = (ay - lat) * NM_PER_DEG
  const x2 = wrap(bx - lon) * k * NM_PER_DEG
  const y2 = (by - lat) * NM_PER_DEG
  const dx = x2 - x1
  const dy = y2 - y1
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, -(x1 * dx + y1 * dy) / len)) : 0
  return Math.hypot(x1 + t * dx, y1 + t * dy)
}

export interface LandFix {
  /** The country whose land the point is on, if any. */
  onLand?: string
  /** The nearest coast within `maxNm`, and whose it is. */
  nearest?: { country: string; nm: number }
}

/** Is the point on land, and how far is the nearest coast (searched out to `maxNm`)? */
export async function landAt(lat: number, rawLon: number, maxNm = 210): Promise<LandFix> {
  const countries = await build()
  const lon = normLon(rawLon)
  for (const c of countries) if (inside(c, lon, lat)) return { onLand: c.name, nearest: { country: c.name, nm: 0 } }
  const dLat = maxNm / NM_PER_DEG
  const dLon = Math.min(180, dLat / Math.max(0.05, Math.cos((lat * Math.PI) / 180)))
  let best: LandFix['nearest']
  for (const c of countries)
    for (const r of c.rings) {
      if (lat < r.s - dLat || lat > r.n + dLat) continue
      const west = lon - dLon
      const east = lon + dLon
      const overlaps = dLon >= 180 || (r.e >= west && r.w <= east) || r.e >= west + 360 || r.w <= east - 360
      if (!overlaps) continue
      const p = r.pts
      for (let i = 2; i < p.length; i += 2) {
        const d = segmentNm(lon, lat, p[i - 2], p[i - 1], p[i], p[i + 1])
        if (d <= maxNm && (!best || d < best.nm)) best = { country: c.name, nm: d }
      }
    }
  return { nearest: best }
}

// ---- distance to the sea coast ---------------------------------------------------
// Natural Earth's coastlines (country borders left out), bucketed into 1° cells so
// that many features can be measured synchronously once the index is built.

let coastCells: Map<string, number[]> | null = null
let coastBuild: Promise<void> | null = null

/** Builds the coastline index (once); resolves when `coastDistanceNm` is ready. */
export function prepareCoast(): Promise<void> {
  coastBuild ??= loadWireframe().then(({ coastlines }) => {
    const cells = new Map<string, number[]>()
    for (const line of coastlines.geometry.coordinates)
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1]
        const [bx, by] = line[i]
        // A segment jumping across the antimeridian is not a real coast: skip it.
        if (Math.abs(bx - ax) > 180) continue
        // A segment is filed under every cell its bounding box touches.
        for (let y = Math.floor(Math.min(ay, by)); y <= Math.floor(Math.max(ay, by)); y++)
          for (let x = Math.floor(Math.min(ax, bx)); x <= Math.floor(Math.max(ax, bx)); x++) {
            const k = `${x}:${y}`
            let c = cells.get(k)
            if (!c) cells.set(k, (c = []))
            c.push(ax, ay, bx, by)
          }
      }
    coastCells = cells
  })
  return coastBuild
}

export const coastReady = () => coastCells !== null

/**
 * Nautical miles to the nearest sea coast, searched out to `maxNm` (at most
 * about 30): Infinity when none is that close, or before `prepareCoast()` has
 * finished.
 */
export function coastDistanceNm(lat: number, rawLon: number, maxNm = 5): number {
  if (!coastCells) return Infinity
  const lon = normLon(rawLon)
  const reach = Math.min(0.5, maxNm / NM_PER_DEG / Math.max(0.2, Math.cos((lat * Math.PI) / 180)))
  let best = Infinity
  for (let y = Math.floor(lat - reach); y <= Math.floor(lat + reach); y++)
    for (let x = Math.floor(lon - reach); x <= Math.floor(lon + reach); x++) {
      // Cells past ±180° wrap round to the far side of the dateline.
      const segs = coastCells.get(`${Math.floor(normLon(x + 0.5))}:${y}`)
      if (!segs) continue
      for (let i = 0; i < segs.length; i += 4) {
        const d = segmentNm(lon, lat, segs[i], segs[i + 1], segs[i + 2], segs[i + 3])
        if (d < best) best = d
      }
    }
  return best <= maxNm ? best : Infinity
}
