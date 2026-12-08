import { coastDistanceNm, coastReady, prepareCoast } from '../lib/landLookup'
import { COASTAL_LANDMARKS } from '../data/places/coastalLandmarks'
import { createOverpassLoader, elementPosition, pickTags, type Bbox, type OsmElement, type OsmFeature } from '../lib/overpass'

/**
 * Nautical Landmarks & Ports.
 *
 * Over 80 famous coastal forts, batteries, naval dockyards and canals are
 * bundled (`data/places/coastalLandmarks.ts`) and drawn at any zoom with no request.
 * Around them, named coastal and maritime places come from OpenStreetMap once
 * the globe is zoomed in to 8.5 or closer, for at most a 1.5° × 1.5° box about
 * the view's centre (nodes and ways only, at most 120 per request):
 *
 * - Coastal forts, castles, batteries and watchtowers (`historic=fort|castle`,
 *   `man_made=watchtower`). These are kept only within a few nautical miles of
 *   the sea coast, measured on the device from Natural Earth's coastline, so
 *   inland castles and forest fire towers stay off the chart.
 * - Harbours, marinas and docks (`harbour=yes`, `seamark:type=harbour`,
 *   `leisure=marina`).
 * - Canal locks (`lock=yes`, `waterway=lock_gate`), lightships
 *   (`seamark:type=light_vessel`) and museum ships (`historic=ship`).
 * - Named reefs, shoals and straits (`natural=reef|shoal|strait`).
 *
 * Every request goes through the shared Overpass queue (spacing, three-mirror
 * failover, response cache); loaded grid cells are kept for the visit. When
 * every mirror is busy, a light Wikidata lookup of forts, castles and harbours
 * in the same box stands in, and Overpass is tried again shortly after.
 */

export type LandmarkKind = 'fort' | 'harbour' | 'lock' | 'canal' | 'lightship' | 'hazard' | 'strait'

export const LANDMARK_LABEL: Record<LandmarkKind, string> = {
  fort: 'Coastal fort',
  harbour: 'Harbour',
  lock: 'Canal lock',
  canal: 'Ship canal',
  lightship: 'Lightship',
  hazard: 'Reef or shoal',
  strait: 'Strait',
}

/** Lower draws first and keeps its label when space is short. */
export const LANDMARK_RANK: Record<LandmarkKind, number> = { fort: 1, hazard: 2, strait: 2, lightship: 3, harbour: 4, lock: 5, canal: 3 }

/** Forts and castles count as coastal within this distance of the sea (Natural Earth 1:50m puts some shore forts 3 nm "inland"). */
const FORT_COAST_NM = 5
const TOWER_COAST_NM = 3

const KEEP =
  /^(name(:en)?|seamark:(name|type|harbour:.*|light_vessel:.*|light:.*)|historic|castle_type|fortification_type|defensive_works|man_made|tower:type|harbour|leisure|waterway|lock|lock:height|natural|start_date|construction_date|operator|heritage|wikipedia|wikidata|wikimedia_commons|image|description|ele|depth|capacity|ship:type|ref)$/

export function landmarkName(tags: Record<string, string>): string | undefined {
  return tags['name:en'] ?? tags.name ?? tags['seamark:name']
}

export function landmarkKind(tags: Record<string, string>): LandmarkKind | null {
  if (tags['seamark:type'] === 'light_vessel' || tags.historic === 'ship') return 'lightship'
  if (tags.historic === 'fort' || tags.historic === 'castle' || tags.man_made === 'watchtower') return 'fort'
  if (tags.natural === 'reef' || tags.natural === 'shoal') return 'hazard'
  if (tags.natural === 'strait') return 'strait'
  if (tags.lock === 'yes' || tags.waterway === 'lock_gate') return 'lock'
  if (tags.waterway === 'canal') return 'canal'
  if (tags.harbour === 'yes' || tags['seamark:type'] === 'harbour' || tags.leisure === 'marina') return 'harbour'
  return null
}

/** A plain-words line under the title: "Star fort", "Marina", "Coral reef"… */
export function landmarkSubtitle(tags: Record<string, string>): string {
  if (tags['kl:subtitle']) return tags['kl:subtitle']
  const kind = landmarkKind(tags)
  if (tags.historic === 'ship') return tags['ship:type'] ? `Museum ship · ${tags['ship:type']}` : 'Museum ship'
  if (kind === 'fort') {
    if (tags.man_made === 'watchtower') return 'Coastal watchtower'
    const t = tags.fortification_type ?? tags.castle_type
    const word = t ? t.replace(/_/g, ' ') : tags.historic === 'castle' ? 'castle' : 'fort'
    return `Coastal ${word}`
  }
  if (kind === 'harbour') return tags.leisure === 'marina' ? 'Marina' : 'Harbour'
  if (kind === 'hazard') return tags.natural === 'shoal' ? 'Shoal' : 'Reef'
  return kind ? LANDMARK_LABEL[kind] : 'Landmark'
}

function parse(el: OsmElement): OsmFeature | null {
  const at = elementPosition(el)
  if (!at) return null
  const fromWikidata = el.tags?.['kl:source'] === 'wikidata'
  const tags = pickTags(el.tags, (k) => KEEP.test(k) || k === 'kl:source')
  const name = landmarkName(tags)
  const kind = landmarkKind(tags)
  if (!name || !kind) return null
  // Only the forts and towers that look out to sea. The loader awaits the coastline index
  // (prepare, below) before parsing; if it could not be built, a fort is left out rather than let through unchecked.
  if (kind === 'fort') {
    if (!coastReady()) return null
    const limit = tags.man_made === 'watchtower' ? TOWER_COAST_NM : FORT_COAST_NM
    if (coastDistanceNm(at.lat, at.lon, limit) === Infinity) return null
  }
  return { id: fromWikidata ? `wikidata/${tags.wikidata}` : `${el.type}/${el.id}`, ...at, name, tags }
}

// ---- Wikidata stand-in -------------------------------------------------------------------
// Wikidata classes (instance of, or of a direct subclass): fortification, fort, castle, port, harbour.
const WIKIDATA_CLASSES: Record<string, Record<string, string>> = {
  Q57821: { historic: 'fort' },
  Q1785071: { historic: 'fort' },
  Q23413: { historic: 'castle' },
  Q44782: { harbour: 'yes' },
  Q283202: { harbour: 'yes' },
}
const WIKIDATA_SPARQL = 'https://query.wikidata.org/sparql'

/** Forts, castles and harbours with coordinates in the box, from Wikidata, in Overpass's shape. */
export async function wikidataLandmarks([s, w, n, e]: Bbox, signal?: AbortSignal): Promise<OsmElement[]> {
  const query = `SELECT ?item ?itemLabel ?coord ?class ?article WHERE {
  SERVICE wikibase:box {
    ?item wdt:P625 ?coord .
    bd:serviceParam wikibase:cornerSouthWest "Point(${w} ${s})"^^geo:wktLiteral .
    bd:serviceParam wikibase:cornerNorthEast "Point(${e} ${n})"^^geo:wktLiteral .
  }
  VALUES ?class { ${Object.keys(WIKIDATA_CLASSES).map((q) => `wd:${q}`).join(' ')} }
  ?item wdt:P31/wdt:P279? ?class .
  OPTIONAL { ?article schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} LIMIT 120`
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 12_000)
  signal?.addEventListener('abort', () => ctrl.abort(), { once: true })
  try {
    const res = await fetch(`${WIKIDATA_SPARQL}?format=json&query=${encodeURIComponent(query)}`, {
      headers: { Accept: 'application/sparql-results+json' },
      signal: ctrl.signal,
    })
    if (!res.ok) throw new Error(`Wikidata ${res.status}`)
    const json = (await res.json()) as { results?: { bindings?: Record<string, { value: string }>[] } }
    const out = new Map<string, OsmElement>()
    for (const b of json.results?.bindings ?? []) {
      const qid = b.item?.value.split('/').pop()
      const m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.coord?.value ?? '')
      const cls = b.class?.value.split('/').pop() ?? ''
      const label = b.itemLabel?.value
      // An unlabelled item comes back labelled with its own Q-number.
      if (!qid || !m || !label || label === qid || out.has(qid)) continue
      const article = b.article?.value ? decodeURIComponent(b.article.value.split('/wiki/')[1] ?? '').replace(/_/g, ' ') : ''
      out.set(qid, {
        type: 'node',
        id: -Number(qid.slice(1)),
        lat: Number(m[2]),
        lon: Number(m[1]),
        tags: { name: label, wikidata: qid, 'kl:source': 'wikidata', ...(article ? { wikipedia: `en:${article}` } : {}), ...WIKIDATA_CLASSES[cls] },
      })
    }
    return [...out.values()]
  } finally {
    clearTimeout(timer)
  }
}

export const LANDMARK_MIN_ZOOM = 8.5

export const worldLandmarks = createOverpassLoader({
  id: 'osm-landmarks',
  cellDeg: 0.5,
  minZoom: LANDMARK_MIN_ZOOM,
  maxCells: 9,
  // At most 1.5° × 1.5° about the view's centre, sent as one box.
  maxSpanDeg: 1.5,
  outLimit: 120,
  seed: COASTAL_LANDMARKS,
  fallback: wikidataLandmarks,
  // Nodes and ways only: relation geometry is the slow part of an Overpass query.
  statements: (b) =>
    [
      `nw["historic"~"^(fort|castle)$"]["name"](${b});`,
      `nw["man_made"="watchtower"]["name"](${b});`,
      `nw["harbour"="yes"]["name"](${b});`,
      `nw["seamark:type"="harbour"](${b});`,
      `nw["leisure"="marina"]["name"](${b});`,
      `nw["lock"="yes"]["name"](${b});`,
      `node["waterway"="lock_gate"]["name"](${b});`,
      `nw["seamark:type"="light_vessel"](${b});`,
      `nw["historic"="ship"]["name"](${b});`,
      `nw["natural"~"^(reef|shoal|strait)$"]["name"](${b});`,
    ].join('\n'),
  parse,
  prepare: prepareCoast,
})
