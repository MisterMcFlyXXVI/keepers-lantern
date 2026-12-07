/**
 * Native Land Digital (native-land.ca) through the site, with the site's key.
 * Since late 2024 Native Land asks every request for a free API key; it is kept on
 * the server as NATIVE_LAND_KEY and never sent to the browser.
 *
 *   GET /api/native-land?maps=territories,treaties,languages&position=37.4,-77.0
 *     → { features: [{ category, name, slug, color, url }] }
 *       Everything mapped at that point: territories, treaties and languages.
 *
 *   GET /api/native-land?maps=territories&cell=-80,30
 *     → { features: GeoJSON territories whose outline touches that 10° cell }
 *       The whole territories map is read once while the function is warm (it is
 *       large) and handed out cell by cell, lightly simplified, so the browser
 *       never downloads the world to draw one coast. Cached at the edge for a day.
 *
 *   GET /api/native-land?op=status → { key: boolean }
 *
 * Without a key every data request answers 503, and the app keeps to its bundled
 * nations (and tries Native Land's public address directly).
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

/** The endpoint as published by Native Land Digital (index.php, maps= and position=). */
const API = 'https://native-land.ca/api/index.php'
/** Their documented full-GeoJSON download, tried if index.php?maps=territories does not answer. */
const FULL_GEOJSON = 'https://native-land.ca/api/polygons/geojson/territories'
const TIMEOUT_MS = 20_000
const DAY_MS = 86_400_000
const CELL = 10
const MAPS = new Set(['territories', 'treaties', 'languages'])

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

function bad(res: Res, code: number, error: string) {
  res.setHeader('Cache-Control', 'no-store')
  res.status(code).json({ error })
}

type Ring = number[][]
interface NlFeature {
  type?: string
  id?: unknown
  properties?: Record<string, unknown>
  geometry?: { type?: string; coordinates?: unknown }
}

const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '')

/** Which map a feature comes from: Native Land's own field, else the path of its page. */
function categoryOf(p: Record<string, unknown>, asked: string[]): string {
  const c = str(p.category) || str(p.type)
  if (MAPS.has(c)) return c
  const url = `${str(p.description)} ${str(p.url)}`
  for (const m of MAPS) if (url.includes(`/${m}/`)) return m
  if (/treaty|purchase|cession/i.test(str(p.Name) || str(p.name))) return 'treaties'
  return asked.length === 1 ? asked[0] : 'territories'
}

function slim(f: NlFeature, asked: string[]) {
  const p = f.properties ?? {}
  return {
    category: categoryOf(p, asked),
    name: str(p.Name) || str(p.name),
    slug: str(p.Slug) || str(p.slug),
    color: str(p.color),
    url: str(p.description) || str(p.url),
  }
}

async function getJson(url: string): Promise<unknown> {
  const r = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), redirect: 'follow', headers: { Accept: 'application/json' } })
  if (!r.ok) throw new Error(`Native Land ${r.status}`)
  return r.json()
}

const asFeatures = (j: unknown): NlFeature[] =>
  Array.isArray(j) ? (j as NlFeature[]) : j && typeof j === 'object' && Array.isArray((j as { features?: unknown }).features) ? ((j as { features: NlFeature[] }).features) : []

// --- The whole territories map, kept while warm ---------------------------------------------

interface Indexed {
  f: NlFeature
  bbox: [number, number, number, number]
}
let territories: { at: number; list: Promise<Indexed[]> } | null = null

function ringsOf(g: NlFeature['geometry']): Ring[][] {
  if (!g || !Array.isArray(g.coordinates)) return []
  if (g.type === 'Polygon') return [g.coordinates as Ring[]]
  if (g.type === 'MultiPolygon') return g.coordinates as Ring[][]
  return []
}

function bboxOf(polys: Ring[][]): [number, number, number, number] {
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity
  for (const poly of polys)
    for (const ring of poly)
      for (const pt of ring) {
        const [x, y] = pt
        if (typeof x !== 'number' || typeof y !== 'number') continue
        if (x < w) w = x
        if (x > e) e = x
        if (y < s) s = y
        if (y > n) n = y
      }
  return [w, s, e, n]
}

/** Rounds to ~100 m and drops points closer than ~1 km to the one kept before. */
function simplifyRing(ring: Ring): Ring {
  const out: Ring = []
  let px = NaN, py = NaN
  for (const pt of ring) {
    const x = Math.round(pt[0] * 1000) / 1000
    const y = Math.round(pt[1] * 1000) / 1000
    if (out.length && Math.abs(x - px) < 0.01 && Math.abs(y - py) < 0.01) continue
    out.push([x, y])
    px = x
    py = y
  }
  const first = out[0]
  const last = out[out.length - 1]
  if (first && last && (first[0] !== last[0] || first[1] !== last[1])) out.push([first[0], first[1]])
  return out.length >= 4 ? out : []
}

function loadTerritories(key: string): Promise<Indexed[]> {
  if (territories && Date.now() - territories.at < DAY_MS) return territories.list
  const k = encodeURIComponent(key)
  const list = getJson(`${API}?maps=territories&key=${k}`)
    .then((j) => {
      const f = asFeatures(j)
      if (!f.length) throw new Error('empty')
      return f
    })
    .catch(() => getJson(`${FULL_GEOJSON}?key=${k}`).then(asFeatures))
    .then((features) =>
      features.flatMap((f) => {
        const polys = ringsOf(f.geometry)
        if (!polys.length) return []
        const simple = polys.map((poly) => poly.map(simplifyRing).filter((r) => r.length)).filter((poly) => poly.length)
        if (!simple.length) return []
        const p = f.properties ?? {}
        const slimmed: NlFeature = {
          type: 'Feature',
          properties: { name: str(p.Name) || str(p.name), slug: str(p.Slug) || str(p.slug), color: str(p.color), url: str(p.description) || str(p.url) },
          geometry: { type: 'MultiPolygon', coordinates: simple },
        }
        return [{ f: slimmed, bbox: bboxOf(simple) }]
      }),
    )
  territories = { at: Date.now(), list }
  list.catch(() => {
    territories = null
  })
  return list
}

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    return bad(res, 405, 'Only GET and HEAD are allowed.')
  }
  const key = process.env.NATIVE_LAND_KEY ?? ''
  if (one(req.query.op) === 'status') {
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ key: !!key })
  }
  const maps = one(req.query.maps)
    .split(',')
    .map((m) => m.trim())
    .filter((m) => MAPS.has(m))
  if (!maps.length) return bad(res, 400, 'Pass maps=territories, treaties and/or languages.')
  if (!key) return bad(res, 503, 'NATIVE_LAND_KEY is not set.')

  // A point: everything Native Land maps there.
  const pos = /^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/.exec(one(req.query.position))
  if (pos) {
    const lat = Number(pos[1])
    const lon = Number(pos[2])
    if (!(Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return bad(res, 400, 'position is lat,lon.')
    const q = `maps=${maps.join(',')}&position=${lat.toFixed(4)},${lon.toFixed(4)}&key=${encodeURIComponent(key)}`
    try {
      const features = asFeatures(await getJson(`${API}?${q}`)).map((f) => slim(f, maps))
      res.setHeader('Cache-Control', 's-maxage=604800, stale-while-revalidate=2592000')
      return res.status(200).json({ features: features.filter((f) => f.name) })
    } catch {
      return bad(res, 502, 'Native Land did not answer.')
    }
  }

  // A 10° cell of the territories map.
  const cell = /^(-?\d{1,3}),(-?\d{1,2})$/.exec(one(req.query.cell))
  if (cell && maps.length === 1 && maps[0] === 'territories') {
    const w = Number(cell[1])
    const s = Number(cell[2])
    if (!(w >= -180 && w < 180 && s >= -90 && s < 90 && w % CELL === 0 && s % CELL === 0)) return bad(res, 400, 'cell is west,south on the 10° grid.')
    const e = w + CELL
    const n = s + CELL
    try {
      const all = await loadTerritories(key)
      const features = all.filter(({ bbox }) => bbox[0] <= e && bbox[2] >= w && bbox[1] <= n && bbox[3] >= s).map(({ f }) => f)
      res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800')
      return res.status(200).json({ type: 'FeatureCollection', features })
    } catch {
      return bad(res, 502, 'Native Land did not answer.')
    }
  }
  return bad(res, 400, 'Pass position=lat,lon, or maps=territories&cell=west,south.')
}
