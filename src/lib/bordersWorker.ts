import type { Feature, FeatureCollection, LineString, MultiPolygon, Polygon } from 'geojson'
import { clipToLand, frontierLines, LandMask, landIndex, roughArea, smoothFrontiers, splitAntimeridian, type LandPoly, type Poly } from './bordersGeometry'

/**
 * The Historic Borders worker: smooths, clips and traces one snapshot at a time
 * off the main thread (see lib/bordersGeometry), and answers on-land questions
 * for the territory dossier. The page hands it the Natural Earth land it has
 * already loaded, so the land is downloaded once.
 */

export interface ProcessRequest {
  type: 'process'
  id: number
  features: Feature<Polygon | MultiPolygon, Record<string, unknown>>[]
  smooth: boolean
  clip: boolean
  /** False skips tracing frontier lines (the wartime zones draw their own fronts). */
  lines?: boolean
}
export interface OnLandRequest {
  type: 'onLand'
  id: number
  lon: number
  lat: number
}
export interface LandRequest {
  type: 'land'
  id: number
  features: Feature<Polygon | MultiPolygon>[]
}
export type WorkerRequest = ProcessRequest | OnLandRequest | LandRequest
/** A request before the page gives it an id. */
export type WorkerAsk = Omit<ProcessRequest, 'id'> | Omit<OnLandRequest, 'id'> | Omit<LandRequest, 'id'>

export interface ProcessResult {
  type: 'process'
  id: number
  fills: Feature<MultiPolygon, Record<string, unknown>>[]
  lines: FeatureCollection<LineString, { kind: 'fixed' | 'fluid' }>
}
export interface OnLandResult {
  type: 'onLand'
  id: number
  onLand: boolean
}
export interface ErrorResult {
  type: 'error'
  id: number
  message: string
}
export type WorkerResult = ProcessResult | OnLandResult | ErrorResult

let giveLand: (features: Feature<Polygon | MultiPolygon>[]) => void = () => {}
const landP: Promise<{ land: LandPoly[]; mask: LandMask }> = new Promise<Feature<Polygon | MultiPolygon>[]>((resolve) => (giveLand = resolve)).then((features) => {
  const polys: Poly[] = []
  for (const f of features) {
    const g = f.geometry
    for (const p of g.type === 'Polygon' ? [g.coordinates as Poly] : (g.coordinates as Poly[])) polys.push(...splitAntimeridian(p))
  }
  const idx = landIndex(polys)
  return { land: idx, mask: new LandMask(idx) }
})
const land = () => landP

const polysOf = (g: Polygon | MultiPolygon): Poly[] => (g.type === 'Polygon' ? [g.coordinates as Poly] : (g.coordinates as Poly[]))

async function process(req: ProcessRequest): Promise<ProcessResult> {
  const { land: idx, mask } = await land()
  const split = req.features.map((f) => polysOf(f.geometry).flatMap(splitAntimeridian))
  const shaped = req.smooth ? smoothFrontiers(split, 2) : split
  const fills = req.features.map((f, i) => {
    const polys = req.clip ? clipToLand(shaped[i], idx) : shaped[i]
    return {
      type: 'Feature' as const,
      properties: { ...f.properties, area: Math.round(roughArea(polys) * 100) / 100 },
      geometry: { type: 'MultiPolygon' as const, coordinates: polys },
    }
  })
  const lines = req.lines === false ? [] : frontierLines(
    shaped.map((polys, i) => ({ polys, fluid: req.features[i].properties.fluid === true })),
    mask,
    req.clip,
  )
  return {
    type: 'process',
    id: req.id,
    fills,
    lines: {
      type: 'FeatureCollection',
      features: lines.map((l) => ({ type: 'Feature', properties: { kind: l.kind }, geometry: { type: 'LineString', coordinates: l.coords } })),
    },
  }
}

const ctx = self as unknown as { onmessage: ((e: MessageEvent<WorkerRequest>) => void) | null; postMessage: (m: WorkerResult) => void }

ctx.onmessage = (e) => {
  const req = e.data
  if (req.type === 'land') return giveLand(req.features)
  const run: Promise<WorkerResult> =
    req.type === 'process' ? process(req) : land().then(({ mask }) => ({ type: 'onLand', id: req.id, onLand: mask.at(req.lon, req.lat) }))
  run.then(
    (r) => ctx.postMessage(r),
    (err: unknown) => ctx.postMessage({ type: 'error', id: req.id, message: String(err) }),
  )
}
