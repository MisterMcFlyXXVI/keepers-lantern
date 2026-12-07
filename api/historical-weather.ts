/**
 * Actual weather on a past day, from Open-Meteo's Historical Weather API (ERA5
 * reanalysis, 1940 onward; free, no key). Past days never change, so answers
 * are cached at the edge for a month.
 *
 *   GET /api/historical-weather?lat=47.0&lon=-85.1&date=1975-11-10
 *     → { date, tempMaxC, tempMinC, windMaxKn, gustMaxKn, windFromDeg, pressureMinHpa,
 *         pressureMaxHpa, precipMm, hourly: [{ t, tempC, windKn, pressureHpa, precipMm }] }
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

const ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive'
const TIMEOUT_MS = 15_000

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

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
  const lat = Number(one(req.query.lat))
  const lon = Number(one(req.query.lon))
  const date = one(req.query.date)
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return bad(res, 400, 'Pass lat and lon in degrees.')
  const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? Date.parse(`${date}T00:00:00Z`) : NaN
  // ERA5 starts in 1940 and reaches to about five days ago.
  if (!Number.isFinite(day) || day < Date.UTC(1940, 0, 1) || day > Date.now() - 5 * 86_400_000) return bad(res, 400, 'Pass a date=YYYY-MM-DD between 1940 and five days ago.')

  const q = new URLSearchParams({
    latitude: lat.toFixed(3),
    longitude: lon.toFixed(3),
    start_date: date,
    end_date: date,
    hourly: 'temperature_2m,wind_speed_10m,wind_gusts_10m,wind_direction_10m,pressure_msl,precipitation',
    wind_speed_unit: 'kn',
    timezone: 'GMT',
  })
  try {
    const r = await fetch(`${ARCHIVE}?${q}`, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error' })
    if (!r.ok) return bad(res, 502, `Open-Meteo answered ${r.status}.`)
    const j = (await r.json()) as { hourly?: Record<string, unknown> }
    const h = j.hourly ?? {}
    const col = (k: string) => (Array.isArray(h[k]) ? (h[k] as (number | null)[]) : [])
    const times = Array.isArray(h.time) ? (h.time as string[]) : []
    const [temp, wind, gust, dir, pres, rain] = ['temperature_2m', 'wind_speed_10m', 'wind_gusts_10m', 'wind_direction_10m', 'pressure_msl', 'precipitation'].map(col)
    const nums = (a: (number | null)[]) => a.filter((v): v is number => typeof v === 'number')
    const max = (a: (number | null)[]) => (nums(a).length ? Math.max(...nums(a)) : null)
    const min = (a: (number | null)[]) => (nums(a).length ? Math.min(...nums(a)) : null)
    const r1 = (v: number | null) => (v === null ? null : Math.round(v * 10) / 10)
    const windiest = wind.reduce<number>((best, v, i) => (typeof v === 'number' && v > ((wind[best] as number | null) ?? -1) ? i : best), 0)
    const body = {
      date,
      tempMaxC: r1(max(temp)),
      tempMinC: r1(min(temp)),
      windMaxKn: r1(max(wind)),
      gustMaxKn: r1(max(gust)),
      windFromDeg: typeof dir[windiest] === 'number' ? dir[windiest] : null,
      pressureMinHpa: r1(min(pres)),
      pressureMaxHpa: r1(max(pres)),
      precipMm: nums(rain).length ? r1(nums(rain).reduce((a, b) => a + b, 0)) : null,
      hourly: times.map((t, i) => ({ t: `${t}:00Z`, tempC: temp[i] ?? null, windKn: wind[i] ?? null, pressureHpa: pres[i] ?? null, precipMm: rain[i] ?? null })),
    }
    if (body.tempMaxC === null && body.windMaxKn === null) return bad(res, 404, 'No reanalysis for that place and day.')
    res.setHeader('Cache-Control', 's-maxage=2592000, stale-while-revalidate=2592000')
    return res.status(200).json(body)
  } catch {
    return bad(res, 504, 'Open-Meteo did not answer.')
  }
}
