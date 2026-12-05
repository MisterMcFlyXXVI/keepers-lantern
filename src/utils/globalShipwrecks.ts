import { SHIPWRECKS } from '../data/shipwrecks'
import { createOverpassLoader, elementPosition, pickTags, type OsmElement, type OsmFeature } from '../lib/overpass'
import { haversineNm } from './crossovers'

/**
 * All Charted Shipwrecks: `historic=wreck` and `seamark:type=wreck` from
 * OpenStreetMap for the waters in view. With "Named Wrecks Only" (the default)
 * the query itself asks only for wrecks with a name, which keeps the thousands
 * of unnamed charted obstructions off the globe and off the wire.
 */

export type WreckVariant = 'named' | 'all'

const KEEP = /^(name(:en)?|seamark:(name|type|wreck:.*)|historic|wreck:.*|start_date|wikipedia|wikidata|wikimedia_commons|image|description|inscription)$/

export function wreckName(tags: Record<string, string>): string | undefined {
  return tags['name:en'] ?? tags.name ?? tags['seamark:name']
}

/** Charted wreck categories in plain words (S-57 CATWRK). */
export const WRECK_CATEGORY: Record<string, string> = {
  non_dangerous: 'Non-dangerous wreck',
  dangerous: 'Dangerous wreck',
  distributed_remains: 'Distributed remains',
  mast_showing: 'Mast showing',
  hull_showing: 'Hull showing',
}

function parse(el: OsmElement): OsmFeature | null {
  const at = elementPosition(el)
  if (!at) return null
  const tags = pickTags(el.tags, (k) => KEEP.test(k))
  const name = wreckName(tags)
  // A featured wreck of the same name nearby is already on the globe in brass.
  if (name) {
    const n = name.toLowerCase()
    if (SHIPWRECKS.some((w) => haversineNm(w, at) < 30 && w.name.toLowerCase().includes(n.replace(/^(ss|hms|rms|uss|sms)\s+/, '')))) return null
  }
  return { id: `${el.type}/${el.id}`, ...at, name, tags }
}

const NAMED = '[~"^(name|seamark:name)$"~"."]'

export const worldWrecks = createOverpassLoader({
  id: 'osm-wrecks',
  cellDeg: 3,
  minZoom: 6,
  maxCells: 5,
  statements: (b, variant) => {
    const f = variant === 'all' ? '' : NAMED
    return [`node["historic"="wreck"]${f}(${b});`, `way["historic"="wreck"]${f}(${b});`, `node["seamark:type"="wreck"]${f}(${b});`].join('\n')
  },
  parse,
})
