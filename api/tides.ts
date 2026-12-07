/**
 * NOAA CO-OPS tide predictions for the nearest U.S. tide station. No key needed.
 *
 *   GET /api/tides?lat=41.49&lon=-71.33
 *     → { station: { id, name, state, lat, lon } | null, distanceNm,
 *         predictions: [{ t: ISO 8601 UTC, ft, m, type: 'H' | 'L' }] }
 *
 * The station list (about 3,000 prediction stations) is kept in memory while the
 * function is warm and re-read daily. Predictions are NOAA's harmonic high and
 * low waters, MLLW datum, asked in GMT so the app can show them in any clock.
 * Answers are cached at the edge for 30 minutes.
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

interface Station {
  id: string
  name: string
  state: string
  lat: number
  lon: number
}

const STATIONS_URL = 'https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations.json?type=tidepredictions'
const DATA_URL = 'https://api.tidesandcurrents.noaa.gov/api/prod/datagetter'
/** Farther than this from every station, there is no NOAA tide for the place. */
const MAX_NM = 30
const TIMEOUT_MS = 12_000
const DAY_MS = 86_400_000
const FT_TO_M = 0.3048

let stations: { at: number; list: Promise<Station[]> } | null = null

function loadStations(): Promise<Station[]> {
  if (stations && Date.now() - stations.at < DAY_MS) return stations.list
  const list = fetch(STATIONS_URL, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error' })
    .then((r) => {
      if (!r.ok) throw new Error(`CO-OPS stations ${r.status}`)
      return r.json() as Promise<{ stations?: { id?: unknown; name?: unknown; state?: unknown; lat?: unknown; lng?: unknown }[] }>
    })
    .then((j) =>
      (j.stations ?? []).flatMap((s) => {
        const lat = Number(s.lat)
        const lon = Number(s.lng)
        if (typeof s.id !== 'string' || !Number.isFinite(lat) || !Number.isFinite(lon)) return []
        return [{ id: s.id, name: String(s.name ?? s.id), state: String(s.state ?? ''), lat, lon }]
      }),
    )
  stations = { at: Date.now(), list }
  // A failed read is not kept: the next request tries again.
  list.catch(() => {
    stations = null
  })
  return list
}

const rad = (d: number) => (d * Math.PI) / 180
function distanceNm(aLat: number, aLon: number, bLat: number, bLon: number) {
  const dφ = rad(bLat - aLat)
  const dλ = rad(bLon - aLon)
  const h = Math.sin(dφ / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(dλ / 2) ** 2
  return 2 * 3440.065 * Math.asin(Math.min(1, Math.sqrt(h)))
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''
const ymd = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, '')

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
  // Number('') is 0, so an empty parameter must be rejected before it becomes
  // a request for the tide at 0°N, 0°E.
  const rawLat = one(req.query.lat).trim()
  const rawLon = one(req.query.lon).trim()
  if (!rawLat || !rawLon) return bad(res, 400, 'Pass lat and lon in degrees.')
  const lat = Number(rawLat)
  const lon = Number(rawLon)
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return bad(res, 400, 'Pass lat and lon in degrees.')

  try {
    const list = await loadStations()
    let best: Station | null = null
    let bestNm = Infinity
    for (const s of list) {
      const d = distanceNm(lat, lon, s.lat, s.lon)
      if (d < bestNm) {
        best = s
        bestNm = d
      }
    }
    if (!best || bestNm > MAX_NM) {
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=86400')
      return res.status(200).json({ station: null, distanceNm: null, predictions: [] })
    }
    // From six hours ago, so the last turn is known too, through the next two days.
    const begin = new Date(Date.now() - 6 * 3600_000)
    const q = new URLSearchParams({
      begin_date: ymd(begin),
      range: '60',
      station: best.id,
      product: 'predictions',
      datum: 'MLLW',
      time_zone: 'gmt',
      interval: 'hilo',
      units: 'english',
      format: 'json',
      application: 'keepers_lantern',
    })
    const r = await fetch(`${DATA_URL}?${q}`, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error' })
    if (!r.ok) return bad(res, 502, `CO-OPS answered ${r.status}.`)
    const j = (await r.json()) as { predictions?: { t?: string; v?: string; type?: string }[]; error?: unknown }
    const predictions = (j.predictions ?? []).flatMap((p) => {
      const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/.exec(p.t ?? '')
      const ft = Number(p.v)
      if (!m || !Number.isFinite(ft) || (p.type !== 'H' && p.type !== 'L')) return []
      const t = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5])
      return [{ t: new Date(t).toISOString(), ft: Math.round(ft * 100) / 100, m: Math.round(ft * FT_TO_M * 100) / 100, type: p.type }]
    })
    res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=3600')
    return res.status(200).json({
      station: best,
      distanceNm: Math.round(bestNm * 10) / 10,
      predictions,
    })
  } catch {
    return bad(res, 504, 'NOAA CO-OPS did not answer.')
  }
}
