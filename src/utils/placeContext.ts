import { continentOf } from '../data/earth/continents'
import { physiographyAt, physiographyNear, type PhysioHit } from '../data/earth/physiography'
import { oceanAt, seaAt } from '../data/earth/seaRegions'
import { landAt, type LandFix } from '../lib/landLookup'
import { fetchWithTimeout } from '../lib/net'
import { elementPosition } from '../lib/overpass'
import { nominatimReverse, type NominatimResult } from './nominatimQueue'
import { overpassQuery } from './overpassQueue'
import { fetchWikiSummary, type WikiSummary } from '../lib/wikipedia'
import { bearingDeg, findCrossovers, haversineNm } from './crossovers'

/**
 * Tap-anywhere context: where on Earth a point is, what rises or lies near it,
 * and who has held it. Three free, key-less sources:
 *
 *  - On the device: land or sea, the nearest coast and whose it is (Natural Earth
 *    outlines, lib/landLookup.ts), the named sea and ocean at sea
 *    (data/earth/seaRegions.ts), and the great ranges, rifts, ridges, trenches and
 *    seas of a curated physiographic lookup (data/earth/physiography.ts).
 *    Approximate, but never unavailable.
 *  - OpenStreetMap's Nominatim reverse geocoder, through a 1.1 s queue
 *    (nominatimQueue.ts), for the country, region, town and island on land and
 *    close inshore. Not asked about open sea, where it has nothing to say.
 *  - Within 75 nautical miles: the curated physiography and the atlas's own
 *    entries, on the device; only when both are empty, a light 20 nm
 *    OpenStreetMap (Overpass) query for named peaks, ridges, bays and straits.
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
  /** The place Nominatim matched (town, county…), with its Wikidata item. */
  place?: NamedArea
  /** Nominatim could not be reached: names below the country are missing and worth asking for again. */
  partial?: boolean
  /** Great ranges, rifts, ridges, trenches and seas at or near the point (curated, on the device). */
  physiography: PhysioHit[]
}

export interface NearbyFeature {
  id: string
  name: string
  /** What it is: "Ocean trench", "Lighthouse", "Peak · 1,345 m"… */
  kind: string
  /** To the nearest edge for curated physiography; to the point otherwise. */
  distanceNm: number
  bearing: number
  tags: Record<string, string>
  /** Curated physiography, the atlas's own entries, or the OpenStreetMap fallback. */
  source: 'physiography' | 'atlas' | 'osm'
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

/** What a point is, from the on-device land and sea lookup plus Nominatim's answer (if any). */
export function composePlace(lat: number, lon: number, fix: LandFix, nom: NominatimResult | null, nominatimFailed = false): PlaceFacts {
  const atSea = !fix.onLand
  const coastNm = fix.nearest?.nm ?? Infinity
  const a = nom?.address ?? {}
  const waters: Water[] = []
  const region = atSea ? seaAt(lat, lon) : undefined
  if (atSea) {
    if (region) waters.push({ kind: region.kind, name: region.name })
    if (!region?.enclosed) waters.push({ kind: 'ocean', name: oceanAt(lat, lon) })
  } else if (nom?.category === 'natural' && nom.name && ['water', 'bay', 'strait'].includes(nom.type ?? '')) {
    waters.push({ kind: (waterKind(nom.name) ?? 'water') as WaterKind, name: nom.name, wikidataId: nom.extratags?.wikidata })
  }
  waters.sort((x, y) => WATER_ORDER.indexOf(x.kind) - WATER_ORDER.indexOf(y.kind))

  const isIsland = ['island', 'islet', 'archipelago'].includes(nom?.addresstype ?? nom?.type ?? '')
  const island: NamedArea | undefined =
    isIsland && nom?.name
      ? { name: nom.name, wikidataId: nom.extratags?.wikidata }
      : a.island
        ? { name: a.island }
        : a.archipelago
          ? { name: a.archipelago }
          : undefined

  const lake = !!region?.lake
  const inshore = atSea && !lake && coastNm <= 12
  const countryName = a.country ?? (atSea ? (inshore ? fix.nearest?.country : undefined) : fix.onLand)
  const regionName = a.state ?? a.region ?? a.province
  const locality = a.city ?? a.town ?? a.village ?? a.municipality ?? a.hamlet ?? a.county
  const zoneOwner = lake ? undefined : fix.nearest?.country
  let maritimeZone: NamedArea | undefined
  if (inshore && zoneOwner) maritimeZone = { name: `Territorial sea of ${zoneOwner} (approx.)`, description: 'Within 12 nautical miles of the coast' }
  else if (atSea && zoneOwner && coastNm <= 200)
    maritimeZone = { name: `the exclusive economic zone of ${zoneOwner} (approx.)`, description: 'Within 200 nautical miles of the coast' }

  return {
    internationalWaters: atSea && !inshore && !lake,
    maritimeZone,
    waters,
    country: countryName ? { name: countryName, code: a.country_code?.toUpperCase() } : undefined,
    region: regionName && regionName !== countryName ? { name: regionName } : undefined,
    locality,
    continent: atSea && !inshore ? undefined : continentOf(a.country_code),
    island,
    place: nom?.name && !isIsland ? { name: nom.name, wikidataId: nom.extratags?.wikidata } : undefined,
    partial: nominatimFailed || undefined,
    physiography: physiographyAt(lat, lon, atSea),
  }
}

export async function fetchPlace(lat: number, lon: number, signal?: AbortSignal): Promise<PlaceFacts> {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const fix = await landAt(lat, lng)
  // Nominatim is asked only on land and close inshore: out at sea it has no address to give.
  const ask = !!fix.onLand || (fix.nearest?.nm ?? Infinity) <= 12
  let nom: NominatimResult | null = null
  let failed = false
  if (ask) {
    try {
      nom = await nominatimReverse(lat, lng, signal)
    } catch (e) {
      if (signal?.aborted) throw e
      failed = true
    }
  }
  return composePlace(lat, lng, fix, nom, failed)
}

/* ------------------------------------------------------------ physiography */

/** The OpenStreetMap fallback: only small features, close in, and quickly. */
const OSM_FALLBACK_NM = 20
const OSM_FALLBACK_TIMEOUT_MS = 5000
const CATALOG_KINDS = new Set(['lighthouse', 'wreck', 'maritime', 'pirate'])

const OSM_KIND: Record<string, string> = { peak: 'Peak', ridge: 'Ridge', bay: 'Bay', strait: 'Strait' }

/**
 * What lies within 75 nm of a tap, instantly and on the device:
 *  1. the curated physiography (data/earth/physiography.ts): ranges, plateaus, arcs,
 *     trenches, ridges, shelves and rifts, measured to their nearest edge;
 *  2. the atlas's own curated entries (lights, wrecks, wonders, battles,
 *     straits, observatories, islands…).
 * Only when both come back empty, and the browser is online, a light
 * OpenStreetMap query asks for named peaks, ridges, bays and straits within
 * 20 nm, giving up after 5 s. It never throws: an empty list hides the card.
 */
export async function fetchNearbyFeatures(lat: number, lon: number, signal?: AbortSignal): Promise<NearbyFeature[]> {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const origin = { lat, lon: lng }
  let atSea: boolean | undefined
  try {
    atSea = !(await landAt(lat, lng)).onLand
  } catch {
    atSea = undefined
  }
  const local: NearbyFeature[] = physiographyNear(lat, lng, NEARBY_RADIUS_NM, atSea)
    .slice(0, 8)
    .map(({ feature, edgeNm, bearing }) => ({
      id: `physio:${feature.id}`,
      name: feature.name,
      kind: feature.kind,
      distanceNm: edgeNm,
      bearing: bearing ?? 0,
      tags: {},
      source: 'physiography' as const,
    }))
  const catalog: NearbyFeature[] = findCrossovers(origin, { radiusNm: NEARBY_RADIUS_NM })
    .items.filter((c) => CATALOG_KINDS.has(c.kind))
    .slice(0, 6)
    .map((c) => ({
      id: `atlas:${c.key}`,
      name: c.title,
      kind: c.subtitle.split(' · ')[0],
      distanceNm: c.distanceNm,
      bearing: c.bearing,
      tags: {},
      source: 'atlas' as const,
    }))
  if (local.length + catalog.length > 0) return [...local, ...catalog]
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return []
  try {
    return await fetchOsmFallback(lat, lng, signal)
  } catch {
    return []
  }
}

async function fetchOsmFallback(lat: number, lng: number, outer?: AbortSignal): Promise<NearbyFeature[]> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(new DOMException('Timed out', 'TimeoutError')), OSM_FALLBACK_TIMEOUT_MS)
  const onAbort = () => ctrl.abort(outer?.reason)
  outer?.addEventListener('abort', onAbort, { once: true })
  try {
    const at = `around:${Math.round(OSM_FALLBACK_NM * 1852)},${lat.toFixed(4)},${lng.toFixed(4)}`
    const query = `[out:json][timeout:5];
nwr["natural"~"^(peak|ridge|bay|strait)$"]["name"](${at});
out center tags 40;`
    // A reader's own tap goes ahead of background map loading.
    const json = await overpassQuery(query, { signal: ctrl.signal, priority: 10 })
    const origin = { lat, lon: lng }
    const out: NearbyFeature[] = []
    const seen = new Set<string>()
    for (const el of json.elements ?? []) {
      const tags = el.tags ?? {}
      const kind = OSM_KIND[tags.natural ?? '']
      const name = tags['name:en'] ?? tags.name
      const pos = elementPosition(el)
      if (!kind || !name || !pos || seen.has(`${kind}:${name}`)) continue
      seen.add(`${kind}:${name}`)
      const ele = tags.ele && /^\d+(\.\d+)?$/.test(tags.ele) ? `${Math.round(Number(tags.ele)).toLocaleString()} m` : undefined
      out.push({ id: `${el.type}/${el.id}`, name, kind: ele ? `${kind} · ${ele}` : kind, distanceNm: haversineNm(origin, pos), bearing: bearingDeg(origin, pos), tags, source: 'osm' })
    }
    // Nearest first.
    return out.sort((a, b) => a.distanceNm - b.distanceNm).slice(0, 8)
  } finally {
    clearTimeout(timer)
    outer?.removeEventListener('abort', onAbort)
  }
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
  // Wikidata's query service can be slow; the card never waits on it for more than 6 s.
  // Our own timeout or a garbled reply means "no rulers to show", never an error.
  let j: { results?: { bindings?: Record<string, { value: string }>[] } }
  try {
    const res = await fetchWithTimeout(url, { timeout: 6_000, signal, headers: { Accept: 'application/sparql-results+json' } })
    if (!res.ok) return []
    j = (await res.json()) as typeof j
  } catch (e) {
    // Called off by the caller (the reader moved on): let them see it was cancelled.
    if (signal?.aborted) throw e
    return []
  }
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

/** The Wikidata item whose rulers are most telling: the island, else the matched place, region or country. */
export function sovereigntySubject(p: PlaceFacts): NamedArea | undefined {
  return [p.island, p.place, p.region, p.country].find((a) => a?.wikidataId)
}
