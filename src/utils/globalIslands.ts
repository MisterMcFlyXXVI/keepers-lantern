import { createOverpassLoader, elementPosition, pickTags, type OsmElement, type OsmFeature } from '../lib/overpass'

/**
 * Islands & Historic Capes: islands, archipelagos and capes from OpenStreetMap
 * that carry a Wikipedia or Wikidata link, so every one opens onto a written
 * history rather than a bare name.
 */

const KEEP = /^(name(:en)?|place|natural|wikipedia|wikidata|wikimedia_commons|image|ele|population)$/

function parse(el: OsmElement): OsmFeature | null {
  const at = elementPosition(el)
  if (!at) return null
  const tags = pickTags(el.tags, (k) => KEEP.test(k))
  if (!tags.wikipedia && !tags.wikidata) return null
  return { id: `${el.type}/${el.id}`, ...at, name: tags['name:en'] ?? tags.name, tags }
}

export function islandKind(tags: Record<string, string>): 'island' | 'archipelago' | 'cape' {
  if (tags.natural === 'cape') return 'cape'
  return tags.place === 'archipelago' ? 'archipelago' : 'island'
}

const LINKED = '[~"^(wikipedia|wikidata)$"~"."]'

export const worldIslands = createOverpassLoader({
  id: 'osm-islands',
  cellDeg: 5,
  minZoom: 5.5,
  statements: (b) =>
    [`nwr["place"~"^(island|archipelago)$"]${LINKED}(${b});`, `node["natural"="cape"]${LINKED}(${b});`].join('\n'),
  parse,
})
