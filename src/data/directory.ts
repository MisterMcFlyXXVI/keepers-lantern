import { isWaypoint } from '../lib/curves'
import { TOURS } from './voyageOfTheWeek'
import { VOYAGES } from './voyages'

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
  { title: 'Atlantic & Northern Europe', ids: ['pytheas', 'mayflower', 'carpathia'] },
  { title: 'Indian Ocean, Asia & Australia', ids: ['zheng-he', 'da-gama', 'investigator', 'cutty-sark'] },
  { title: 'The Pacific', ids: ['kon-tiki'] },
  { title: 'Polar Seas', ids: ['fram', 'gjoa', 'endurance'] },
]

export const TOUR_GROUPS: DirectoryGroup[] = [
  { title: 'The Americas & the Caribbean', ids: ['outer-cape', 'graveyard-atlantic', 'pirate-republic', 'sea-dogs', 'gales-of-november'] },
  { title: 'Europe & the Mediterranean', ids: ['hebrides', 'middle-sea'] },
  { title: 'Indian Ocean & Asia', ids: ['spice-monsoon', 'south-china-sea'] },
  { title: 'Southern & Polar Seas', ids: ['roaring-forties', 'high-arctic'] },
  { title: 'Across the Oceans', ids: ['deep-finds'] },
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
    ...check(TOUR_GROUPS, TOURS.map((t) => t.id), 'Tour'),
    ...TOURS.filter((t) => !TOUR_ERA[t.id]).map((t) => `Tour ${t.id} has no era`),
  ]
}
