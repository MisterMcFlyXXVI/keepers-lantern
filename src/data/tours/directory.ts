import { isWaypoint } from '../../lib/curves'
import { TOURS } from './voyageOfTheWeek'
import { VOYAGES } from '../voyages/voyages'
import { TOURS_WARTIME, WARTIME_TOUR_ERA } from './toursWartime'

/**
 * The Voyages & Tours Directory: every historic voyage and guided tour, grouped
 * by region or theme. Each id appears exactly once (checked in development).
 */

export interface DirectoryGroup {
  title: string
  ids: string[]
}

export const VOYAGE_GROUPS: DirectoryGroup[] = [
  { title: 'Around the World', ids: ['magellan', 'golden-hind', 'endeavour', 'beagle', 'challenger'] },
  { title: 'Ancient Seas', ids: ['pytheas', 'hanno-periplus-500bc', 'st-paul-malta-60'] },
  { title: 'Atlantic & Northern Europe', ids: ['mayflower', 'sea-venture-deliverance-patience-1609', 'carpathia'] },
  { title: 'Indian Ocean, Asia & Australia', ids: ['zheng-he', 'da-gama', 'investigator', 'cutty-sark'] },
  { title: 'The Pacific', ids: ['kon-tiki', 'polynesian-star-compass', 'hokulea-1976', 'bounty-launch-1789', 'trieste-1960'] },
  { title: 'Polar Seas', ids: ['fram', 'gjoa', 'jeannette-1879', 'franklin-1845', 'endurance', 'james-caird-1916', 'south-pole-race-1911', 'mawson-aae-1911'] },
  { title: 'The Norse & Viking World', ids: ['erik-red-greenland-982', 'leif-erikson-vinland-1000', 'ohthere-white-sea-890', 'varangian-route-900', 'ingvar-caspian-1036'] },
  { title: 'Overland Expeditions', ids: ['marco-polo-1271', 'lewis-clark-1804', 'humboldt-1799', 'trans-siberian-1916'] },
]

export const TOUR_GROUPS: DirectoryGroup[] = [
  { title: 'The Americas & the Caribbean', ids: ['outer-cape', 'sea-venture-1609', 'graveyard-atlantic', 'pirate-republic', 'sea-dogs', 'gales-of-november'] },
  { title: 'Europe & the Mediterranean', ids: ['hebrides', 'middle-sea', 'bronze-triremes'] },
  { title: 'The Pacific', ids: ['star-compass-pacific'] },
  { title: 'The Norse & Viking World', ids: ['saga-longships'] },
  { title: 'Indian Ocean & Asia', ids: ['spice-monsoon', 'south-china-sea', 'silk-spice-routes'] },
  { title: 'Southern & Polar Seas', ids: ['roaring-forties', 'high-arctic', 'race-bottom-world'] },
  { title: 'Across the Oceans', ids: ['deep-finds', 'pioneers-sky'] },
  { title: 'Ancient Wonders & Sacred Sites', ids: ['ancient-crossroads'] },
  { title: 'Across the Continents', ids: ['overland-continents'] },
  { title: 'Wartime Campaigns', ids: TOURS_WARTIME.map((t) => t.id) },
]

/** The span of history each tour visits, for the directory's era line. */
export const TOUR_ERA: Record<string, string> = {
  'outer-cape': '1620–1717',
  'graveyard-atlantic': '1718–1870',
  'pirate-republic': '1715–1718',
  'sea-dogs': '1568–1588',
  'gales-of-november': '1958–1975',
  hebrides: '1810–1862',
  'middle-sea': '480 BC–AD 1571',
  'spice-monsoon': '1405–1622',
  'south-china-sea': '12th century–1883',
  'roaring-forties': '1488–1878',
  'high-arctic': '1553–1906',
  'deep-finds': 'Found 1985–2024',
  'ancient-crossroads': 'c. 2560–586 BC',
  'silk-spice-routes': 'c. 400 BC–AD 1500',
  'race-bottom-world': '1911–1916',
  'sea-venture-1609': '1609–1610',
  'overland-continents': '1271–1806',
  'pioneers-sky': '1919–1937',
  'saga-longships': 'AD 930–1070',
  'star-compass-pacific': 'c. AD 1000–1976',
  'bronze-triremes': 'c. 1300 BC–AD 60',
  ...WARTIME_TOUR_ERA,
}

export const voyageStops = (id: string) => VOYAGES.find((v) => v.id === id)?.route.filter(isWaypoint).length ?? 0

/** Ids missing from, or repeated in, the groups. Empty when the directory is complete. */
export function directoryProblems(): string[] {
  const check = (groups: DirectoryGroup[], all: string[], what: string) => {
    const listed = groups.flatMap((g) => g.ids)
    return [
      ...all.filter((id) => !listed.includes(id)).map((id) => `${what} ${id} not in the directory`),
      ...listed.filter((id, i) => listed.indexOf(id) !== i || !all.includes(id)).map((id) => `${what} ${id} repeated or unknown`),
    ]
  }
  return [
    ...check(VOYAGE_GROUPS, VOYAGES.map((v) => v.id), 'Voyage'),
    // The Tours tab also lists the wartime campaigns, so both sets belong here.
    ...check(TOUR_GROUPS, [...TOURS, ...TOURS_WARTIME].map((t) => t.id), 'Tour'),
    ...[...TOURS, ...TOURS_WARTIME].filter((t) => !TOUR_ERA[t.id]).map((t) => `Tour ${t.id} has no era`),
  ]
}

/** How many journeys each directory tab really lists. */
export const listedCount = (groups: DirectoryGroup[]) => groups.reduce((n, g) => n + g.ids.length, 0)

// In development, say at once if a voyage or tour is missing from the directory.
if (import.meta.env?.DEV) {
  const problems = directoryProblems()
  if (problems.length) console.warn(`[directory] ${problems.join('; ')}`)
}

/** The Tours tab's filters. Every journey is in at least one. */
export type JourneyTheme = 'maritime' | 'pirates' | 'ancient' | 'polar' | 'overland' | 'wartime'

export const JOURNEY_FILTERS: { id: 'all' | JourneyTheme; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'maritime', label: 'Maritime' },
  { id: 'pirates', label: 'Pirates' },
  { id: 'ancient', label: 'Ancient & Biblical' },
  { id: 'polar', label: 'Polar' },
  { id: 'overland', label: 'Overland & Air' },
  { id: 'wartime', label: 'Wartime Campaigns' },
]

const THEMES: Record<string, JourneyTheme[]> = {
  // Voyages
  pytheas: ['maritime', 'ancient', 'polar'],
  'golden-hind': ['maritime', 'pirates'],
  fram: ['maritime', 'polar'],
  gjoa: ['maritime', 'polar'],
  endurance: ['maritime', 'polar'],
  'james-caird-1916': ['maritime', 'polar'],
  'jeannette-1879': ['maritime', 'polar'],
  'franklin-1845': ['maritime', 'polar'],
  'south-pole-race-1911': ['polar'],
  'mawson-aae-1911': ['maritime', 'polar'],
  'lewis-clark-1804': ['overland'],
  'marco-polo-1271': ['overland', 'ancient'],
  'humboldt-1799': ['overland'],
  'trans-siberian-1916': ['overland'],
  'leif-erikson-vinland-1000': ['maritime', 'polar'],
  'erik-red-greenland-982': ['maritime', 'polar'],
  'ohthere-white-sea-890': ['maritime', 'polar'],
  'varangian-route-900': ['maritime', 'overland'],
  'ingvar-caspian-1036': ['maritime', 'overland'],
  'hanno-periplus-500bc': ['maritime', 'ancient'],
  'st-paul-malta-60': ['maritime', 'ancient'],
  // Tours
  'outer-cape': ['maritime', 'pirates'],
  'graveyard-atlantic': ['maritime', 'pirates'],
  'pirate-republic': ['maritime', 'pirates'],
  'sea-dogs': ['maritime', 'pirates'],
  'south-china-sea': ['maritime', 'pirates'],
  'middle-sea': ['maritime', 'ancient'],
  'high-arctic': ['maritime', 'polar'],
  'ancient-crossroads': ['ancient'],
  'silk-spice-routes': ['maritime', 'ancient'],
  'race-bottom-world': ['maritime', 'polar'],
  'overland-continents': ['overland'],
  'pioneers-sky': ['overland', 'polar'],
  'saga-longships': ['maritime', 'polar'],
  'bronze-triremes': ['maritime', 'ancient'],
  ...Object.fromEntries(TOURS_WARTIME.map((t): [string, JourneyTheme[]] => [t.id, t.id === 'war-rome' ? ['wartime', 'ancient'] : ['wartime']])),
}

/** The filters a voyage or tour answers to (maritime unless listed otherwise). */
export const journeyThemes = (id: string): JourneyTheme[] => THEMES[id] ?? ['maritime']
