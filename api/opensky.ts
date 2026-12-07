/**
 * Live aircraft from the OpenSky Network, cut down to airborne flights above
 * 5,000 m (cruising airliners, which is what crosses the oceans). The whole
 * world is asked for once and shared by every visitor through the edge cache.
 *
 * Set OPENSKY_CLIENT_ID and OPENSKY_CLIENT_SECRET in Vercel (an OpenSky API
 * client) for a larger daily allowance; without them the anonymous public
 * allowance is used, which runs out after a few hundred requests a day.
 *
 *   GET /api/opensky → { time, aircraft: [[icao24, callsign, country, lon, lat, altM, speedKn|null, trackDeg|null], …] }
 */

interface Req {
  method?: string
}
interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
}

const STATES = 'https://opensky-network.org/api/states/all'
const TOKEN_URL = 'https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token'
const CLIENT_ID = process.env.OPENSKY_CLIENT_ID ?? ''
const CLIENT_SECRET = process.env.OPENSKY_CLIENT_SECRET ?? ''
const TIMEOUT_MS = 15_000
const MIN_ALT_M = 5000
const MS_TO_KN = 1.943844

let token: { value: string; until: number } | null = null

/** An OAuth2 client-credentials token, kept until a minute before it expires. */
async function bearer(): Promise<string | null> {
  if (!CLIENT_ID || !CLIENT_SECRET) return null
  if (token && Date.now() < token.until) return token.value
  try {
    const r = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ grant_type: 'client_credentials', client_id: CLIENT_ID, client_secret: CLIENT_SECRET }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!r.ok) return null
    const j = (await r.json()) as { access_token?: string; expires_in?: number }
    if (!j.access_token) return null
    token = { value: j.access_token, until: Date.now() + Math.max(60, (j.expires_in ?? 1800) - 60) * 1000 }
    return token.value
  } catch {
    return null
  }
}

function bad(res: Res, code: number, error: string, cache = 'no-store', extra: Record<string, unknown> = {}) {
  res.setHeader('Cache-Control', cache)
  res.status(code).json({ error, ...extra })
}

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return bad(res, 405, 'Only GET and HEAD are allowed.')
  }
  try {
    const auth = await bearer()
    const r = await fetch(STATES, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error', headers: auth ? { Authorization: `Bearer ${auth}` } : undefined })
    if (r.status === 429) {
      // A spent daily allowance lasts until it resets, so say so and let the app stop asking.
      return bad(res, 429, 'OpenSky’s free allowance is used up for now. Try again tomorrow.', 's-maxage=60', { quota: true })
    }
    if (!r.ok) return bad(res, 502, `OpenSky answered ${r.status}.`)
    const j = (await r.json()) as { time?: number; states?: unknown[][] | null }
    // A 200 with no states array is OpenSky saying "no picture", not "no aircraft".
    if (!Array.isArray(j.states)) return bad(res, 503, 'OpenSky did not return a live picture just now.')
    const aircraft: (string | number | null)[][] = []
    for (const s of j.states ?? []) {
      const lon = s[5]
      const lat = s[6]
      const alt = typeof s[7] === 'number' ? s[7] : typeof s[13] === 'number' ? s[13] : null
      if (s[8] === true || typeof lon !== 'number' || typeof lat !== 'number' || alt === null || alt < MIN_ALT_M) continue
      aircraft.push([
        String(s[0] ?? ''),
        typeof s[1] === 'string' ? s[1].trim() : '',
        typeof s[2] === 'string' ? s[2] : '',
        Math.round(lon * 1e3) / 1e3,
        Math.round(lat * 1e3) / 1e3,
        Math.round(alt),
        typeof s[9] === 'number' ? Math.round(s[9] * MS_TO_KN) : null,
        typeof s[10] === 'number' ? Math.round(s[10]) : null,
      ])
    }
    // One snapshot is shared by every visitor, so ten minutes of edge cache keeps
    // the anonymous (per-server) allowance alive and matches the layer's label.
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=900')
    return res.status(200).json({ time: j.time ?? Math.floor(Date.now() / 1000), aircraft })
  } catch {
    return bad(res, 504, 'OpenSky did not answer.')
  }
}
