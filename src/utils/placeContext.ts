import { fetchWithTimeout } from '../lib/net'
import { OVERPASS_URL, elementPosition, type OsmElement } from '../lib/overpass'
import { fetchWikiSummary, type WikiSummary } from '../lib/wikipedia'
import { bearingDeg, haversineNm } from './crossovers'

/**
 * Tap-anywhere context: where on Earth a point is, what rises or lies near it,
 * and who has held it. Three free, key-less sources:
 *
 *  - BigDataCloud's client-side reverse geocoder: country, region, continent,
 *    and the named waters (ocean, marginal sea, strait, gulf) it reports in
 *    `localityInfo.informative`.
 *  - OpenStreetMap (Overpass): mountain ranges, ridges, named seas and charted
 *    undersea areas within 75 nautical miles.
 *  - Wikipedia's REST summary for the most specific place matched, and Wikidata
 *    for the sovereigns that have held it.
 */

export const NEARBY_RADIUS_NM = 75

export type WaterKind = 'ocean' | 'sea' | 'strait' | 'gulf' | 'bay' | 'channel' | 'sound' | 'water'

export interface NamedArea {
  name: string
  description?: string
  wikidataId?: string
}

export interface Water extends NamedArea {
  kind: WaterKind
}

export interface PlaceFacts {
  /** True when the point lies in no country's land or territorial sea. */
  internationalWaters: boolean
  /** An exclusive economic zone or territorial sea the geocoder names, if any. */
  maritimeZone?: NamedArea
  waters: Water[]
  country?: NamedArea & { code?: string }
  region?: NamedArea
  locality?: string
  continent?: string
  island?: NamedArea
}

export interface NearbyFeature {
  id: string
  name: string
  kind: 'Mountain range' | 'Ridge' | 'Sea' | 'Undersea feature' | 'Strait' | 'Bay'
  distanceNm: number
  bearing: number
  tags: Record<string, string>
}

export interface SovereignEntry {
  name: string
  start?: number
  end?: number
}

/* ------------------------------------------------------------ reverse geocode */

const WATER_ORDER: WaterKind[] = ['strait', 'channel', 'sound', 'bay', 'gulf', 'sea', 'ocean', 'water']

function waterKind(name: string, description = ''): WaterKind | null {
  const s = `${name} ${description}`.toLowerCase()
  if (/\bstrait\b|straits of/.test(s)) return 'strait'
  if (/\bchannel\b/.test(name.toLowerCase())) return 'channel'
  if (/\bsound\b/.test(name.toLowerCase())) return 'sound'
  if (/\bgulf\b/.test(s)) return 'gulf'
  if (/\bbay\b|\bbight\b/.test(name.toLowerCase())) return 'bay'
  if (/\bocean\b/.test(name.toLowerCase()) || /^ocean\b|\bocean (on|between|of)\b/.test(description.toLowerCase())) return 'ocean'
  if (/\bsea\b/.test(s)) return 'sea'
  if (/body of water|lagoon|estuary|inlet/.test(description.toLowerCase())) return 'water'
  return null
}

interface BdcEntry {
  name?: string
  description?: string
  order?: number
  adminLevel?: number
  wikidataId?: string
  isoCode?: string
}

interface BdcResponse {
  countryName?: string
  countryCode?: string
  principalSubdivision?: string
  city?: string
  locality?: string
  continent?: string
  localityInfo?: { administrative?: BdcEntry[]; informative?: BdcEntry[] }
}

export function parsePlace(j: BdcResponse): PlaceFacts {
  const admin = j.localityInfo?.administrative ?? []
  const info = j.localityInfo?.informative ?? []
  const waters: Water[] = []
  let maritimeZone: NamedArea | undefined
  let island: NamedArea | undefined
  let continent = j.continent || undefined
  for (const e of info) {
    if (!e.name) continue
    const d = e.description ?? ''
    if (/exclusive economic zone|territorial (sea|waters)|maritime boundar/i.test(`${e.name} ${d}`)) {
      maritimeZone ??= { name: e.name, description: d, wikidataId: e.wikidataId }
      continue
    }
    if (/^continent\b/i.test(d) || /\bcontinent$/i.test(d)) {
      continent ??= e.name
      continue
    }
    if (/time ?zone|utc[+−-]/i.test(`${e.name} ${d}`)) continue
    if (/\b(island|islet|atoll|archipelago)\b/i.test(d) && !island) {
      island = { name: e.name, description: d, wikidataId: e.wikidataId }
      continue
    }
    const kind = waterKind(e.name, d)
    if (kind && !waters.some((w) => w.name === e.name)) waters.push({ kind, name: e.name, description: d, wikidataId: e.wikidataId })
  }
  waters.sort((a, b) => WATER_ORDER.indexOf(a.kind) - WATER_ORDER.indexOf(b.kind))

  const country = admin.find((a) => a.adminLevel === 2) ?? (j.countryName ? { name: j.countryName } : undefined)
  const region = admin.find((a) => a.adminLevel === 4) ?? (j.principalSubdivision ? { name: j.principalSubdivision } : undefined)
  const countryName = country?.name || j.countryName
  return {
    internationalWaters: !countryName,
    maritimeZone,
    waters,
    country: countryName ? { name: countryName, description: country?.description, wikidataId: country?.wikidataId, code: j.countryCode } : undefined,
    region: region?.name && region.name !== countryName ? { name: region.name, description: region.description, wikidataId: region.wikidataId } : undefined,
    locality: j.city || j.locality || undefined,
    continent: continent || undefined,
    island,
  }
}

export async function fetchPlace(lat: number, lon: number, signal?: AbortSignal): Promise<PlaceFacts> {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const url =
    `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat.toFixed(5)}` +
    `&longitude=${lng.toFixed(5)}&localityLanguage=en`
  const res = await fetchWithTimeout(url, { timeout: 10_000, signal })
  if (!res.ok) throw new Error(`BigDataCloud ${res.status}`)
  return parsePlace((await res.json()) as BdcResponse)
}

/* ------------------------------------------------------------ physiography */

const FEATURE_KIND = (t: Record<string, string>): NearbyFeature['kind'] | null => {
  if (t.natural === 'mountain_range') return 'Mountain range'
  if (t.natural === 'ridge') return 'Ridge'
  if (t.natural === 'strait') return 'Strait'
  if (t.natural === 'bay') return 'Bay'
  if (t.place === 'sea' || t.place === 'ocean') return 'Sea'
  if (t['seamark:type'] === 'sea_area') return 'Undersea feature'
  return null
}

export async function fetchNearbyFeatures(lat: number, lon: number, signal?: AbortSignal): Promise<NearbyFeature[]> {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const r = Math.round(NEARBY_RADIUS_NM * 1852)
  const at = `around:${r},${lat.toFixed(4)},${lng.toFixed(4)}`
  const linked = '[~"^(wikipedia|wikidata)$"~"."]'
  const query = `[out:json][timeout:20];
(
  nwr["natural"="mountain_range"]["name"](${at});
  nwr["natural"="ridge"]["name"]${linked}(${at});
  nwr["place"~"^(sea|ocean)$"]["name"](${at});
  nwr["natural"~"^(strait|bay)$"]["name"]${linked}(${at});
  nwr["seamark:type"="sea_area"]["seamark:name"](${at});
);
out center tags 60;`
  const res = await fetchWithTimeout(OVERPASS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(query)}`,
    timeout: 25_000,
    signal,
  })
  if (!res.ok) throw new Error(`Overpass ${res.status}`)
  const json = (await res.json()) as { elements?: OsmElement[] }
  const origin = { lat, lon: lng }
  const out: NearbyFeature[] = []
  const seen = new Set<string>()
  for (const el of json.elements ?? []) {
    const tags = el.tags ?? {}
    const kind = FEATURE_KIND(tags)
    const name = tags['name:en'] ?? tags.name ?? tags['seamark:name']
    const pos = elementPosition(el)
    if (!kind || !name || !pos || seen.has(`${kind}:${name}`)) continue
    seen.add(`${kind}:${name}`)
    const category = tags['seamark:sea_area:category']
    out.push({
      id: `${el.type}/${el.id}`,
      name,
      kind,
      // A range's centre can be far off; what matters is that some of it lies within reach.
      distanceNm: haversineNm(origin, pos),
      bearing: bearingDeg(origin, pos),
      tags: { ...tags, ...(category ? { category } : {}) },
    })
  }
  const rank = (k: NearbyFeature['kind']) => ['Mountain range', 'Ridge', 'Undersea feature', 'Strait', 'Bay', 'Sea'].indexOf(k)
  return out.filter((f) => f.distanceNm <= NEARBY_RADIUS_NM * 3).sort((a, b) => rank(a.kind) - rank(b.kind) || a.distanceNm - b.distanceNm).slice(0, 8)
}

/* ------------------------------------------------------------ history */

/** The one place whose history is most worth reading here, most specific first. */
export function historySubject(p: PlaceFacts): { title: string; tags: Record<string, string>; why: string } | null {
  const tags = (a: NamedArea): Record<string, string> => (a.wikidataId ? { wikidata: a.wikidataId } : {})
  const narrow = p.waters.find((w) => ['strait', 'channel', 'sound', 'bay', 'gulf'].includes(w.kind))
  if (p.island) return { title: p.island.name, tags: tags(p.island), why: 'island' }
  if (narrow) return { title: narrow.name, tags: tags(narrow), why: narrow.kind }
  if (p.country) return { title: `History of ${p.country.name}`, tags: {}, why: 'territory' }
  const sea = p.waters.find((w) => w.kind === 'sea') ?? p.waters[0]
  if (sea) return { title: sea.name, tags: tags(sea), why: sea.kind }
  return null
}

export async function fetchPlaceHistory(p: PlaceFacts): Promise<WikiSummary | null> {
  const subject = historySubject(p)
  if (!subject) return null
  // "History of X" first for a country; fall back to the country's own article.
  const hit = await fetchWikiSummary(`place:${subject.title}`, { wikipedia: `en:${subject.title}`, ...subject.tags }, undefined, 'island')
  if (hit || !p.country || subject.why !== 'territory') return hit
  return fetchWikiSummary(`place:${p.country.name}`, { wikipedia: `en:${p.country.name}`, ...(p.country.wikidataId ? { wikidata: p.country.wikidataId } : {}) }, undefined, 'island')
}

/**
 * Sovereigns over a place from Wikidata: its "country" statements with their
 * start and end dates, the countries it was formerly part of, and what it replaced.
 */
export async function fetchSovereignty(qid: string, signal?: AbortSignal): Promise<SovereignEntry[]> {
  if (!/^Q\d+$/.test(qid)) return []
  const sparql = `SELECT ?c ?cLabel ?start ?end WHERE {
  { wd:${qid} p:P17 ?s . ?s ps:P17 ?c . OPTIONAL { ?s pq:P580 ?start } OPTIONAL { ?s pq:P582 ?end } }
  UNION { wd:${qid} p:P131 ?s . ?s ps:P131 ?c . ?s pq:P582 ?end . OPTIONAL { ?s pq:P580 ?start } }
  UNION { wd:${qid} wdt:P1365 ?c . OPTIONAL { ?c wdt:P571 ?start } OPTIONAL { ?c wdt:P576 ?end } }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} LIMIT 30`
  const url = `https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`
  const res = await fetchWithTimeout(url, { timeout: 15_000, signal, headers: { Accept: 'application/sparql-results+json' } })
  if (!res.ok) return []
  const j = (await res.json()) as { results?: { bindings?: Record<string, { value: string }>[] } }
  const year = (v?: { value: string }) => {
    const m = v?.value.match(/^(-?\d{1,4})-/)
    return m ? Number(m[1]) : undefined
  }
  const out: SovereignEntry[] = []
  for (const b of j.results?.bindings ?? []) {
    const name = b.cLabel?.value
    if (!name || /^Q\d+$/.test(name)) continue
    const e = { name, start: year(b.start), end: year(b.end) }
    const dup = out.find((o) => o.name === e.name && o.start === e.start)
    if (dup) {
      dup.end ??= e.end
      continue
    }
    out.push(e)
  }
  return out.sort((a, b) => (a.start ?? a.end ?? 9999) - (b.start ?? b.end ?? 9999))
}

/** The Wikidata item whose rulers are most telling: the island, else the region, else the country. */
export function sovereigntySubject(p: PlaceFacts): NamedArea | undefined {
  return [p.island, p.region, p.country].find((a) => a?.wikidataId)
}
