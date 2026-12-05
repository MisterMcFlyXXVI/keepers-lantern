import { coastDistanceNm, coastReady } from '../lib/landLookup'
import { createOverpassLoader, elementPosition, pickTags, type OsmElement, type OsmFeature } from '../lib/overpass'

/**
 * Nautical Landmarks & Ports: named coastal and maritime places from
 * OpenStreetMap, loaded for the view once the globe is zoomed in to 7 or closer.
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
 * Every request goes through the shared Overpass queue (spacing, mirror
 * failover, response cache); loaded grid cells are kept for the visit.
 */

export type LandmarkKind = 'fort' | 'harbour' | 'lock' | 'lightship' | 'hazard' | 'strait'

export const LANDMARK_LABEL: Record<LandmarkKind, string> = {
  fort: 'Coastal fort',
  harbour: 'Harbour',
  lock: 'Canal lock',
  lightship: 'Lightship',
  hazard: 'Reef or shoal',
  strait: 'Strait',
}

/** Lower draws first and keeps its label when space is short. */
export const LANDMARK_RANK: Record<LandmarkKind, number> = { fort: 1, hazard: 2, strait: 2, lightship: 3, harbour: 4, lock: 5 }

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
  if (tags.harbour === 'yes' || tags['seamark:type'] === 'harbour' || tags.leisure === 'marina') return 'harbour'
  return null
}

/** A plain-words line under the title: "Star fort", "Marina", "Coral reef"… */
export function landmarkSubtitle(tags: Record<string, string>): string {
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
  const tags = pickTags(el.tags, (k) => KEEP.test(k))
  const name = landmarkName(tags)
  const kind = landmarkKind(tags)
  if (!name || !kind) return null
  // Only the forts and towers that look out to sea.
  if (kind === 'fort' && coastReady()) {
    const limit = tags.man_made === 'watchtower' ? TOWER_COAST_NM : FORT_COAST_NM
    if (coastDistanceNm(at.lat, at.lon, limit) === Infinity) return null
  }
  return { id: `${el.type}/${el.id}`, ...at, name, tags }
}

export const LANDMARK_MIN_ZOOM = 7

export const worldLandmarks = createOverpassLoader({
  id: 'osm-landmarks',
  cellDeg: 1,
  minZoom: LANDMARK_MIN_ZOOM,
  maxCells: 4,
  statements: (b) =>
    [
      `nwr["historic"~"^(fort|castle)$"]["name"](${b});`,
      `nwr["man_made"="watchtower"]["name"](${b});`,
      `nwr["harbour"="yes"]["name"](${b});`,
      `nwr["seamark:type"="harbour"](${b});`,
      `nwr["leisure"="marina"]["name"](${b});`,
      `nwr["lock"="yes"]["name"](${b});`,
      `node["waterway"="lock_gate"]["name"](${b});`,
      `nwr["seamark:type"="light_vessel"](${b});`,
      `nwr["historic"="ship"]["name"](${b});`,
      `nwr["natural"~"^(reef|shoal|strait)$"]["name"](${b});`,
    ].join('\n'),
  parse,
})
