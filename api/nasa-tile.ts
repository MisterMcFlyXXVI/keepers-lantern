/**
 * NASA GIBS ocean tiles, through our own server.
 *
 * Set NASA_EARTHDATA_TOKEN in Vercel (no VITE_ prefix, so it never reaches the
 * app's bundle) and the token is sent to GIBS as `Authorization: Bearer …`. GIBS
 * also serves these layers publicly, so when the token is unset, refused (401 or
 * 403, as when a 60-day Earthdata token runs out) the tile is fetched again
 * without it. The browser never sees the token.
 *
 *   GET /api/nasa-tile?layer=sst&date=2026-12-06&z=3&x=4&y=2 → the PNG tile
 *
 * Only the layers in LAYERS can be asked for; the GIBS address is built here.
 */

interface Req {
  method?: string
  query: Record<string, string | string[] | undefined>
}
interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
  send: (body: unknown) => void
}

/** The allowlist: our short name → the GIBS layer and its tile matrix set. */
const LAYERS: Record<string, { id: string; matrix: string; maxZoom: number }> = {
  // GHRSST Level 4 MUR Global Foundation SST (v4.1), the 1 km daily analysis.
  sst: { id: 'GHRSST_L4_MUR_Sea_Surface_Temperature', matrix: 'GoogleMapsCompatible_Level7', maxZoom: 7 },
  // Chlorophyll a: VIIRS (Suomi NPP) first, MODIS Aqua as its backup. The old
  // MODIS_Aqua_Chlorophyll_A layer stopped in 2022; these L2 layers replaced it.
  'chl-viirs': { id: 'VIIRS_SNPP_L2_Chlorophyll_A', matrix: 'GoogleMapsCompatible_Level7', maxZoom: 7 },
  'chl-modis': { id: 'MODIS_Aqua_L2_Chlorophyll_A', matrix: 'GoogleMapsCompatible_Level7', maxZoom: 7 },
}

const TOKEN = process.env.NASA_EARTHDATA_TOKEN ?? ''
const TIMEOUT_MS = 10_000

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
const int = (v: string) => (/^\d{1,7}$/.test(v) ? Number(v) : NaN)

function bad(res: Res, code: number, error: string) {
  res.setHeader('Cache-Control', 'no-store')
  res.status(code).json({ error })
}

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return bad(res, 405, 'Only GET and HEAD are allowed.')
  }
  const name = one(req.query.layer)
  const layer = Object.prototype.hasOwnProperty.call(LAYERS, name) ? LAYERS[name] : undefined
  if (!layer) return bad(res, 400, `Pass layer=${Object.keys(LAYERS).join(', ')}.`)
  const date = one(req.query.date)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) return bad(res, 400, 'Pass date=YYYY-MM-DD.')
  const z = int(one(req.query.z))
  const x = int(one(req.query.x))
  const y = int(one(req.query.y))
  if (!(z >= 0 && z <= layer.maxZoom) || !(x >= 0 && x < 2 ** z) || !(y >= 0 && y < 2 ** z)) return bad(res, 400, `Pass z (0–${layer.maxZoom}), x and y tile numbers.`)

  const url = `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${layer.id}/default/${date}/${layer.matrix}/${z}/${y}/${x}.png`
  const get = (auth: boolean) =>
    fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      redirect: 'error',
      headers: auth ? { Authorization: `Bearer ${TOKEN}` } : undefined,
    })
  try {
    let r = await get(!!TOKEN)
    // A missing, expired or refused token: the public, keyless tile instead.
    if (TOKEN && (r.status === 401 || r.status === 403)) r = await get(false)
    if (!r.ok) {
      // A day GIBS has not published yet answers 400 or 404: say "not found", briefly cached.
      res.setHeader('Cache-Control', 's-maxage=300')
      return res.status(r.status === 400 || r.status === 404 ? 404 : 502).json({ error: `GIBS answered ${r.status}.` })
    }
    res.setHeader('Content-Type', r.headers.get('content-type') ?? 'image/png')
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400')
    return res.status(200).send(Buffer.from(await r.arrayBuffer()))
  } catch {
    return bad(res, 504, 'NASA GIBS did not answer.')
  }
}
