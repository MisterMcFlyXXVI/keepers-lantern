/**
 * Key relay: a Vercel Serverless Function that keeps the site's metered keys on
 * the server, so they are never compiled into the app's JavaScript.
 *
 * Set these in Vercel (Project → Settings → Environment Variables), without a
 * VITE_ prefix so Vite never puts them in the bundle:
 *
 *   OWM_KEY            OpenWeatherMap key, for the live clouds (first choice), wind and pressure layers
 *   OPENWATERS_TOKEN   OpenWaters AIS token, for the ship radar
 *
 * Either may be left unset: the app then quietly uses its open, keyless feeds.
 *
 *   GET /api/relay?op=status                      → { "owm": true, "openwaters": false, "nasa": false }
 *   GET /api/relay?op=owm-tile&layer=wind&z=3&x=4&y=2 → an OpenWeatherMap tile (PNG); layer is
 *       clouds (the default), wind or pressure, and nothing else can be asked for
 *   GET /api/relay?op=openwaters-vessels&bbox=w,s,e,n → OpenWaters' vessel snapshot (JSON)
 *   GET /api/relay?op=openwaters-token            → { "token": "…" } for the AIS WebSocket,
 *       same-site requests only. A browser WebSocket cannot be relayed by a serverless
 *       function, so the stream still needs the token at run time; it is handed out on
 *       request instead of shipped inside every copy of the app, and can be rotated
 *       without a rebuild.
 */

interface Req {
  method?: string
  query: Record<string, string | string[] | undefined>
  headers: Record<string, string | string[] | undefined>
}
interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
  send: (body: unknown) => void
  end: () => void
}

const OWM_KEY = process.env.OWM_KEY ?? ''
const OPENWATERS_TOKEN = process.env.OPENWATERS_TOKEN ?? ''
// Read only to report whether it is set; api/nasa-tile.ts uses it.
const NASA_TOKEN = process.env.NASA_EARTHDATA_TOKEN ?? ''
const TIMEOUT_MS = 10_000

/** The only OpenWeatherMap map layers the relay will fetch: a fixed list, so no other path can be asked for. */
const OWM_LAYERS: Record<string, string> = {
  clouds: 'clouds_new',
  wind: 'wind_new',
  pressure: 'pressure_new',
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
const int = (v: string) => (/^\d{1,7}$/.test(v) ? Number(v) : NaN)

/** True when the request comes from a page on this same site (not another origin). */
function sameSite(req: Req): boolean {
  const site = one(req.headers['sec-fetch-site'])
  if (site) return site === 'same-origin' || site === 'same-site'
  // Older browsers: compare the Origin or Referer host with this host.
  const host = one(req.headers['x-forwarded-host']) || one(req.headers.host)
  const from = one(req.headers.origin) || one(req.headers.referer)
  try {
    return !!host && new URL(from).host === host
  } catch {
    return false
  }
}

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
  const op = one(req.query.op)

  if (op === 'status') {
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=3600')
    return res.status(200).json({ owm: !!OWM_KEY, openwaters: !!OPENWATERS_TOKEN, nasa: !!NASA_TOKEN })
  }

  if (op === 'owm-tile') {
    if (!OWM_KEY) return bad(res, 404, 'No OpenWeatherMap key is set on the server.')
    const name = one(req.query.layer) || 'clouds'
    const layer = Object.prototype.hasOwnProperty.call(OWM_LAYERS, name) ? OWM_LAYERS[name] : undefined
    if (!layer) return bad(res, 400, 'Pass layer=clouds, wind or pressure.')
    const z = int(one(req.query.z))
    const x = int(one(req.query.x))
    const y = int(one(req.query.y))
    if (!(z >= 0 && z <= 10) || !(x >= 0 && x < 2 ** z) || !(y >= 0 && y < 2 ** z)) return bad(res, 400, 'Pass z (0–10), x and y tile numbers.')
    try {
      const r = await fetch(`https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${encodeURIComponent(OWM_KEY)}`, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        redirect: 'error',
      })
      if (!r.ok) return bad(res, 502, `OpenWeatherMap answered ${r.status}.`)
      res.setHeader('Content-Type', 'image/png')
      res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=1800')
      return res.status(200).send(Buffer.from(await r.arrayBuffer()))
    } catch {
      return bad(res, 504, 'OpenWeatherMap did not answer.')
    }
  }

  if (op === 'openwaters-vessels') {
    if (!sameSite(req)) return bad(res, 403, 'Same-site requests only.')
    const parts = one(req.query.bbox).split(',').map(Number)
    const [w, s, e, n] = parts
    const ok = parts.length === 4 && parts.every(Number.isFinite) && w >= -540 && e <= 540 && w < e && s >= -90 && n <= 90 && s < n && e - w <= 20 && n - s <= 20
    if (!ok) return bad(res, 400, 'Pass bbox=w,s,e,n (at most 20° each way).')
    const key = OPENWATERS_TOKEN ? `&key=${encodeURIComponent(OPENWATERS_TOKEN)}` : ''
    try {
      const r = await fetch(`https://ais.openwaters.io/v1/vessels?bbox=${parts.join(',')}${key}`, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error' })
      if (!r.ok) return bad(res, 502, `OpenWaters answered ${r.status}.`)
      res.setHeader('Content-Type', 'application/json')
      res.setHeader('Cache-Control', 'private, no-store')
      return res.status(200).send(await r.text())
    } catch {
      return bad(res, 504, 'OpenWaters did not answer.')
    }
  }

  if (op === 'openwaters-token') {
    if (!sameSite(req)) return bad(res, 403, 'Same-site requests only.')
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(200).json({ token: OPENWATERS_TOKEN })
  }

  return bad(res, 400, 'Unknown op. Use status, owm-tile, openwaters-vessels or openwaters-token.')
}
