import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { findMaritime } from '../data/places/maritimeLandmarks'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { isWaypoint } from '../lib/curves'
import type { WikiSummary } from '../lib/wikipedia'
import type { OsmSelection, Selection } from '../state'
import { shortName, type GalleryQuery } from './wikimediaGallery'

/**
 * Which pictures to look for, for each kind of reading. Curated entries use
 * their Wikipedia article (an exact title where the plain name would land on
 * a disambiguation page) and a Commons search on the name; OpenStreetMap
 * features use their own `wikipedia`, `wikidata` and `wikimedia_commons` tags.
 */

/** Wikipedia titles where an entry's display name is not the article's own. */
const WIKI_TITLE: Record<string, string> = {
  'hms-terror': 'HMS Terror (1813)',
  'hms-erebus': 'HMS Erebus (1826)',
  vasa: 'Vasa (ship)',
  'sea-venture-1609': 'Sea Venture',
  'meduse-1816': 'French frigate Méduse (1810)',
  'essex-1820': 'Essex (whaleship)',
  'hms-wager-1741': 'HMS Wager (1739)',
  'flor-de-la-mar-1511': 'Flor de la Mar',
  'baychimo-1931': 'SS Baychimo',
  'ss-america': 'SS America (1939)',
  bismarck: 'German battleship Bismarck',
  'uss-arizona': 'USS Arizona (BB-39)',
  batavia: 'Batavia (1628 ship)',
  'endurance-wreck': 'Endurance (1912 ship)',
  antikythera: 'Antikythera wreck',
  yamato: 'Japanese battleship Yamato',
  hunley: 'H. L. Hunley (submarine)',
  quest: 'Quest (ship)',
  sultana: 'Sultana (steamboat)',
  'hms-royal-oak': 'HMS Royal Oak (08)',
  'hmas-sydney': 'HMAS Sydney (D48)',
  kronan: 'Kronan (ship)',
  mars: 'Mars (ship)',
  'la-belle': 'La Belle (ship)',
  belitung: 'Belitung shipwreck',
  uluburun: 'Uluburun shipwreck',
  kyrenia: 'Kyrenia ship',
  'rainbow-warrior': 'Rainbow Warrior (1955)',
}

/** Wikipedia titles for lights whose display name is not the article's own. */
const LIGHT_TITLE: Record<string, string> = {
  skagen: 'Skagen Lighthouse',
  'minots-ledge': "Minot's Ledge Light",
  'ponce-inlet': 'Ponce de Leon Inlet Light',
  'lanterna-genova': 'Lanterna',
  eckmuhl: "Phare d'Eckmühl",
  creach: "Phare du Créac'h",
}

/** Wikipedia titles use a straight apostrophe. */
const straight = (t: string) => t.replace(/[‘’]/g, "'")

/** Commons search words where the display name searches poorly. */
const SEARCH: Record<string, string> = {
  bismarck: 'Bismarck battleship',
  'endurance-wreck': 'Endurance Shackleton',
  'hms-terror': 'HMS Terror',
  'hms-erebus': 'HMS Erebus',
  yamato: 'Yamato battleship',
  quest: 'Quest Shackleton ship',
  mars: 'Mars 1564 shipwreck',
}

const LIGHT = /lighthouse|light ?house|light station|beacon|tower/i
const VESSEL = /ship|wreck|sank|sunk|foundered|vessel|galleon|liner|battleship|cruiser|carrier|submarine|steamer|freighter|frigate|barque|schooner|brig|carrack|ironclad|galley|dhow|junk|retour|indiaman/i
const PIRATE = /pirat|privateer|buccaneer|corsair|battle|siege|raid|sack|port|island|town|city|fleet|harbou?r|galleon|navy|fort|trial|execution|inlet|bay|cape|coast|route|treasure|earthquake|republic/i
const PLACE = /city|town|village|island|port|bay|cape|harbou?r|strait|sea|coast|river|archipelago|capital|peninsula|sound|channel|gulf|atoll|islet|headland|county|province|region|settlement|municipality/i

export function galleryFor(s: Selection): GalleryQuery | null {
  switch (s.kind) {
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      if (!l) return null
      return { key: `lighthouse:${l.id}`, wikiTitle: straight(LIGHT_TITLE[l.id] ?? l.name), expect: LIGHT, search: straight(l.name.replace(/\s*\(.*?\)/, '')), context: 'lighthouse' }
    }
    case 'wreck': {
      const w = SHIPWRECKS.find((x) => x.id === s.id)
      if (!w) return null
      const exact = WIKI_TITLE[w.id]
      return {
        key: `wreck:${w.id}`,
        wikiTitle: exact ?? straight(w.name),
        expect: exact ? undefined : VESSEL,
        search: SEARCH[w.id] ?? w.name,
        context: SEARCH[w.id] ? undefined : 'ship',
      }
    }
    case 'pirate': {
      const p = PIRATE_SITES.find((x) => x.id === s.id)
      if (!p) return null
      // A curated article and search find the period engravings, portraits and charts.
      if (p.wikiQuery) return { key: `pirate:${p.id}`, wikiTitle: p.wikiQuery.title, search: p.wikiQuery.search ?? p.wikiQuery.title }
      const name = shortName(p.name)
      return { key: `pirate:${p.id}`, wikiTitle: straight(name), expect: PIRATE, search: straight(name), context: p.kind === 'route' ? undefined : 'pirate' }
    }
    case 'waypoint': {
      const v = VOYAGES.find((x) => x.id === s.voyageId)
      const wp = v?.route.filter(isWaypoint)[s.index]
      if (!v || !wp) return null
      // The stop's place for the lead picture; the ship and her voyage for the plates.
      const place = wp.name.replace(/\s*\(.*?\)\s*/g, ' ').split(/[,—–]/)[0].trim()
      return { key: `waypoint:${v.id}:${s.index}`, wikiTitle: place, expect: PLACE, search: v.ship, context: 'ship', max: 3 }
    }
    case 'maritime': {
      const m = findMaritime(s.id)
      if (!m) return null
      return { key: `maritime:${m.id}`, wikiTitle: m.wiki, search: m.wiki, max: 4 }
    }
    case 'osm':
      return osmGallery(s, null)
    default:
      return null
  }
}

const OSM_CONTEXT: Record<string, string> = { lighthouse: 'lighthouse', wreck: 'wreck', island: '', landmark: '' }

/** Commons names from a feature's `wikimedia_commons` and `image` tags. */
function commonsTags(tags: Record<string, string>): string[] {
  const out: string[] = []
  for (const v of (tags.wikimedia_commons ?? '').split(';')) if (/^(File|Category):/i.test(v.trim())) out.push(v.trim())
  const img = tags.image
  if (img && /commons\.wikimedia\.org\/wiki\/File:/i.test(img)) out.push(img.trim())
  return out
}

/**
 * Pictures for an OpenStreetMap feature, once its Wikipedia article (if any)
 * is known. Without an article, the Commons search runs on the name only for
 * named features, and always on topic, so a common name does not wander.
 */
export function osmGallery(s: OsmSelection, hit: WikiSummary | null): GalleryQuery | null {
  const commons = commonsTags(s.tags)
  const name = hit?.title ?? s.name
  if (!hit && !commons.length && !s.name) return null
  return {
    key: `osm:${s.id}:${hit?.title ?? ''}`,
    wikiTitle: hit?.title,
    lang: hit?.lang,
    commons,
    search: name,
    context: hit ? undefined : OSM_CONTEXT[s.layer] || undefined,
  }
}
