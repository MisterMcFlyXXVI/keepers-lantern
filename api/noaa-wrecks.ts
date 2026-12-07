/**
 * NOAA Office of Coast Survey wrecks & obstructions for one 1° cell, from NOAA's
 * public ArcGIS service (no key). The app asks cell by cell, so answers are
 * shared and cached at the edge for a day.
 *
 *   GET /api/noaa-wrecks?cell=-76,35   (the cell's south-west corner, whole degrees)
 *     → { wrecks: [{ id, name, kind, lat, lon, depth, depthUnit, yearSunk, quality, history }],
 *         truncated }   truncated is true when NOAA held more than we asked for.
 */

interface Req {
  method?: string
  query: Record<string, string | string[] | undefined>
}
interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
}

const SERVICE = 'https://wrecks.nauticalcharts.noaa.gov/arcgis/rest/services/public_wrecks/Wrecks_And_Obstructions/MapServer/0/query'
const TIMEOUT_MS = 15_000
const MAX_HISTORY = 4000

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

function bad(res: Res, code: number, error: string) {
  res.setHeader('Cache-Control', 'no-store')
  res.status(code).json({ error })
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : null)
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null)

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return bad(res, 405, 'Only GET and HEAD are allowed.')
  }
  const m = /^(-?\d{1,3}),(-?\d{1,2})$/.exec(one(req.query.cell))
  const w = m ? Number(m[1]) : NaN
  const s = m ? Number(m[2]) : NaN
  if (!(w >= -180 && w < 180 && s >= -90 && s < 90)) return bad(res, 400, 'Pass cell=west,south in whole degrees.')

  const q = new URLSearchParams({
    where: '1=1',
    geometry: `${w},${s},${w + 1},${s + 1}`,
    geometryType: 'esriGeometryEnvelope',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: '*',
    returnGeometry: 'true',
    outSR: '4326',
    resultRecordCount: '1000',
    f: 'json',
  })
  try {
    const r = await fetch(`${SERVICE}?${q}`, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error' })
    if (!r.ok) return bad(res, 502, `NOAA answered ${r.status}.`)
    const j = (await r.json()) as {
      features?: { attributes?: Record<string, unknown>; geometry?: { x?: number; y?: number } }[]
      exceededTransferLimit?: boolean
      error?: unknown
    }
    if (j.error) return bad(res, 502, 'NOAA reported an error.')
    const wrecks = (j.features ?? []).flatMap((f) => {
      const a = f.attributes ?? {}
      // Field names vary in case between NOAA's layers.
      const get = (k: string) => a[k] ?? a[k.toUpperCase()]
      const lon = num(f.geometry?.x) ?? num(get('londec'))
      const lat = num(f.geometry?.y) ?? num(get('latdec'))
      if (lon === null || lat === null) return []
      const id = num(get('recrd')) ?? num(get('fid')) ?? num(get('objectid'))
      const name = str(get('vesslterms'))
      const year = num(get('yearsunk'))
      const history = str(get('history'))
      return [
        {
          id: id === null ? `${lat.toFixed(5)},${lon.toFixed(5)}` : String(id),
          name: name && !/^(unknown|obstruction)$/i.test(name) ? name : null,
          kind: str(get('feature_type')),
          lat: Math.round(lat * 1e5) / 1e5,
          lon: Math.round(lon * 1e5) / 1e5,
          depth: num(get('depth')),
          depthUnit: str(get('sounding_type')),
          yearSunk: year !== null && year > 0 ? year : null,
          quality: str(get('gp_quality')),
          history: history ? history.slice(0, MAX_HISTORY) : null,
        },
      ]
    })
    res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800')
    // ArcGIS caps a page at resultRecordCount, so a dense cell needs to say so.
    return res.status(200).json({ wrecks, truncated: j.exceededTransferLimit === true })
  } catch {
    return bad(res, 504, 'NOAA did not answer.')
  }
}
