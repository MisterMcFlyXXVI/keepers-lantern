import type { Map as MLMap, PointLike } from 'maplibre-gl'
import { AVIATION_STOPS, type AviationFlight } from '../data/voyages/aviationRoutes'
import { unwrap } from './curves'

/** The MapLibre layers of components/AviationLayer. */
export const AVIATION_LAYER = {
  zoneFill: 'aviation-zone-fill',
  zoneLine: 'aviation-zone-line',
  shadow: 'aviation-shadow',
  casing: 'aviation-casing',
  flown: 'aviation-flown',
  lost: 'aviation-lost',
  hit: 'aviation-hit',
  selected: 'aviation-selected',
  stop: 'aviation-stop',
  name: 'aviation-name',
} as const

const rad = Math.PI / 180
const deg = 180 / Math.PI

/**
 * Points along the great circle from a to b ([lon, lat]), about one every
 * `stepKm`, both ends included. Interpolated on the unit sphere, so a leg over
 * a pole or across the antimeridian comes out right; the caller unwraps.
 */
export function greatCircle(a: [number, number], b: [number, number], stepKm = 150): [number, number][] {
  const toVec = ([lon, lat]: [number, number]) => [Math.cos(lat * rad) * Math.cos(lon * rad), Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad)]
  const va = toVec(a)
  const vb = toVec(b)
  const dot = Math.max(-1, Math.min(1, va[0] * vb[0] + va[1] * vb[1] + va[2] * vb[2]))
  const ω = Math.acos(dot)
  if (ω < 1e-9) return [a, b]
  const n = Math.max(1, Math.ceil((ω * 6371) / stepKm))
  const out: [number, number][] = [a]
  for (let i = 1; i < n; i++) {
    const t = i / n
    const ka = Math.sin((1 - t) * ω) / Math.sin(ω)
    const kb = Math.sin(t * ω) / Math.sin(ω)
    const x = ka * va[0] + kb * vb[0]
    const y = ka * va[1] + kb * vb[1]
    const z = ka * va[2] + kb * vb[2]
    out.push([Math.atan2(y, x) * deg, Math.atan2(z, Math.hypot(x, y)) * deg])
  }
  out.push(b)
  return out
}

const stopPos = (id: string): [number, number] | undefined => {
  const s = AVIATION_STOPS.find((x) => x.id === id)
  return s ? [s.lon, s.lat] : undefined
}

/**
 * A flight as drawn: the great-circle arcs joined into one line with
 * continuous longitudes (never a jump at ±180°), split at `lostAfter` into the
 * part flown and the intended course never completed.
 */
export function flightLines(f: AviationFlight): { flown: [number, number][]; lost: [number, number][] } {
  const pts = f.path.map((p) => (typeof p === 'string' ? stopPos(p) : p)).filter((p): p is [number, number] => !!p)
  const cut = f.lostAfter ? f.path.indexOf(f.lostAfter) : -1
  const arcs: [number, number][] = []
  let cutAt = -1
  for (let i = 0; i < pts.length - 1; i++) {
    const seg = greatCircle(pts[i], pts[i + 1])
    if (i === cut) cutAt = arcs.length
    arcs.push(...(arcs.length ? seg.slice(1) : seg))
  }
  const line = unwrap(arcs)
  if (cutAt < 0) return { flown: line, lost: [] }
  return { flown: line.slice(0, cutAt + 1), lost: line.slice(cutAt) }
}

/** The airfield under a screen point, or the first airfield of a flight line tapped. */
export function aviationAt(map: MLMap, point: { x: number; y: number }): string | undefined {
  const r = 12
  const box: [PointLike, PointLike] = [
    [point.x - r, point.y - r],
    [point.x + r, point.y + r],
  ]
  if (map.getLayer(AVIATION_LAYER.stop)) {
    const hit = map.queryRenderedFeatures(box, { layers: [AVIATION_LAYER.stop] })[0]
    if (hit?.properties?.id) return hit.properties.id as string
  }
  if (map.getLayer(AVIATION_LAYER.hit)) {
    const hit = map.queryRenderedFeatures(box, { layers: [AVIATION_LAYER.hit] })[0]
    if (hit?.properties?.first) return hit.properties.first as string
  }
  if (map.getLayer(AVIATION_LAYER.zoneFill)) {
    const hit = map.queryRenderedFeatures([point.x, point.y], { layers: [AVIATION_LAYER.zoneFill] })[0]
    if (hit?.properties?.stop) return hit.properties.stop as string
  }
  return undefined
}
