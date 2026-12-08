import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { createOverpassLoader, elementPosition, pickTags, type OsmElement, type OsmFeature } from '../lib/overpass'
import { haversineNm } from './crossovers'

/**
 * All World Lighthouses: every lighthouse and major light OpenStreetMap knows,
 * fetched for the coast in view. The hand-written Featured Historic Beacons
 * stay as brass pins; OSM lights within a kilometre and a half of one are left
 * out so a famous light never appears twice.
 */

const KEEP = /^(name(:en)?|seamark:(name|type|light:.*)|man_made|operator|start_date|height|wikipedia|wikidata|wikimedia_commons|image|heritage|disused.*|ruins)$/

const COLOUR: Record<string, string> = { white: 'W', red: 'R', green: 'G', yellow: 'Y', amber: 'Y', orange: 'Y', blue: 'Bu' }

/** The first light description on a feature: unnumbered tags, else sector 1. */
function lightTag(tags: Record<string, string>, key: string): string | undefined {
  return tags[`seamark:light:${key}`] ?? tags[`seamark:light:1:${key}`]
}

/**
 * Builds a chart-style characteristic ("Fl (2) W 10s") from OpenSeaMap tags
 * (`seamark:light:character=Fl`, `:group=2`, `:colour=white`, `:period=10`).
 */
export function composeCharacter(tags: Record<string, string>): string | undefined {
  const raw = lightTag(tags, 'character')
  if (!raw) return undefined
  const group = lightTag(tags, 'group')?.replace(/[()\s]/g, '')
  const period = parseFloat(lightTag(tags, 'period') ?? '')
  const colours = (lightTag(tags, 'colour') ?? 'white')
    .split(/[;,]/)
    .map((c) => COLOUR[c.trim().toLowerCase()])
    .filter(Boolean)
  const col = colours.length ? colours : ['W']
  const per = Number.isFinite(period) && period > 0 ? ` ${period}s` : ''
  const grp = group && /^[\d+]+$/.test(group) ? ` (${group})` : ''
  const c = raw.trim()
  if (/^Al/i.test(c)) return `Alt ${col.join(' ')}${per || ' 10s'}`
  if (/^FFl/i.test(c)) return `F ${col.join('')} Fl${per || ' 10s'}`
  if (/^(V|U|I)?Q/i.test(c)) return `Q ${col.join('')}`
  const base = /^LFl/i.test(c) ? 'LFl' : /^Oc/i.test(c) ? 'Oc' : /^Iso/i.test(c) ? 'Iso' : /^F$/i.test(c) ? 'F' : 'Fl'
  if (base === 'F') return `F ${col.join('')}`
  return `${base}${grp} ${col.join('')}${per || ' 5s'}`
}

export function lightName(tags: Record<string, string>): string | undefined {
  return tags['name:en'] ?? tags.name ?? tags['seamark:name'] ?? tags['seamark:light:name']
}

function parse(el: OsmElement): OsmFeature | null {
  const at = elementPosition(el)
  if (!at) return null
  if (LIGHTHOUSES.some((l) => haversineNm(l, at) < 0.8)) return null
  const tags = pickTags(el.tags, (k) => KEEP.test(k))
  return { id: `${el.type}/${el.id}`, ...at, name: lightName(tags), tags }
}

export const worldLighthouses = createOverpassLoader({
  id: 'osm-lighthouses',
  cellDeg: 4,
  minZoom: 6,
  statements: (b) =>
    [`node["man_made"="lighthouse"](${b});`, `way["man_made"="lighthouse"](${b});`, `node["seamark:type"="light_major"](${b});`].join('\n'),
  parse,
})
