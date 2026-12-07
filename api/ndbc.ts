/**
 * NOAA National Data Buoy Center: the latest observation from every reporting
 * station, parsed to JSON. NDBC publishes one plain-text table for the whole
 * network, refreshed about every half hour; we cache it at the edge for 15 min.
 *
 *   GET /api/ndbc → { updated, buoys: [{ id, lat, lon, time, waveM, waveFt, periodS,
 *                     waterC, waterF, windKn, gustKn, pressureHpa }] }
 *
 * A value NDBC does not report comes back as null. No key is needed.
 */

interface Req {
  method?: string
}
interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
}

const SOURCE = 'https://www.ndbc.noaa.gov/data/latest_obs/latest_obs.txt'
const TIMEOUT_MS = 12_000
const MS_TO_KN = 1.943844
const M_TO_FT = 3.28084

export interface Buoy {
  id: string
  lat: number
  lon: number
  /** Observation time, ISO 8601 UTC. */
  time: string
  waveM: number | null
  waveFt: number | null
  periodS: number | null
  waterC: number | null
  waterF: number | null
  windKn: number | null
  gustKn: number | null
  pressureHpa: number | null
}

const round = (v: number | null, d = 1) => (v === null ? null : Math.round(v * 10 ** d) / 10 ** d)

/** Parses NDBC's latest_obs.txt by its header names, so a reordered column still lands right. */
export function parseLatestObs(text: string): Buoy[] {
  const lines = text.split(/\r?\n/)
  const head = lines.find((l) => l.startsWith('#'))
  if (!head) return []
  const cols = head.replace(/^#/, '').trim().split(/\s+/)
  const at = (name: string) => cols.indexOf(name)
  const idx = {
    stn: at('STN'),
    lat: at('LAT'),
    lon: at('LON'),
    yy: at('YYYY'),
    mo: at('MM'),
    dd: at('DD'),
    hh: at('hh'),
    mn: at('mm'),
    wspd: at('WSPD'),
    gst: at('GST'),
    wvht: at('WVHT'),
    dpd: at('DPD'),
    pres: at('PRES'),
    wtmp: at('WTMP'),
  }
  if (idx.stn < 0 || idx.lat < 0 || idx.lon < 0) return []
  const out: Buoy[] = []
  for (const line of lines) {
    if (!line.trim() || line.startsWith('#')) continue
    const f = line.trim().split(/\s+/)
    // NDBC fills a missing sensor with "MM" or with a column-specific sentinel:
    // 99.0 for a height, period, speed or temperature, and 9999.0 for pressure.
    // (999 hPa is a real pressure in a deep low, so pressure must not use 999.)
    const num = (i: number, missing = Infinity) => {
      if (i < 0 || i >= f.length) return null
      const v = Number(f[i])
      return f[i] === 'MM' || !Number.isFinite(v) || v >= missing ? null : v
    }
    const lat = num(idx.lat)
    const lon = num(idx.lon)
    if (lat === null || lon === null || Math.abs(lat) > 90 || Math.abs(lon) > 180) continue
    const y = num(idx.yy)
    const mo = num(idx.mo)
    const d = num(idx.dd)
    const h = num(idx.hh)
    const mi = num(idx.mn)
    if (y === null || mo === null || d === null || h === null || mi === null) continue
    const waveM = num(idx.wvht, 99)
    const waterC = num(idx.wtmp, 99)
    const wind = num(idx.wspd, 99)
    const gust = num(idx.gst, 99)
    out.push({
      id: f[idx.stn],
      lat,
      lon,
      time: new Date(Date.UTC(y, mo - 1, d, h, mi)).toISOString(),
      waveM: round(waveM),
      waveFt: round(waveM === null ? null : waveM * M_TO_FT),
      periodS: round(num(idx.dpd, 99), 0),
      waterC: round(waterC),
      waterF: round(waterC === null ? null : (waterC * 9) / 5 + 32),
      windKn: round(wind === null ? null : wind * MS_TO_KN, 0),
      gustKn: round(gust === null ? null : gust * MS_TO_KN, 0),
      pressureHpa: round(num(idx.pres, 9999)),
    })
  }
  return out
}

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    res.setHeader('Cache-Control', 'no-store')
    return res.status(405).json({ error: 'Only GET and HEAD are allowed.' })
  }
  try {
    const r = await fetch(SOURCE, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'error' })
    if (!r.ok) {
      res.setHeader('Cache-Control', 'no-store')
      return res.status(502).json({ error: `NDBC answered ${r.status}.` })
    }
    const buoys = parseLatestObs(await r.text())
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800')
    return res.status(200).json({ updated: new Date().toISOString(), buoys })
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(504).json({ error: 'NDBC did not answer.' })
  }
}
