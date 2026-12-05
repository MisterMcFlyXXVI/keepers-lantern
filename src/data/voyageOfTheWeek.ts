import type { Selection } from '../state'
import { isWaypoint } from '../lib/curves'
import { VOYAGES } from './voyages'

/**
 * "Voyage of the Week": short narrated tours that step across the globe from a
 * historic voyage to a light, a wreck, an old chart and the night sky. The tour
 * for the week is picked by ISO week number, so everyone sees the same one.
 */

export interface TourStop {
  chapter: string
  title: string
  narration: string
  selection: Selection
  /** How close to fly in. */
  zoom: number
  /** A voyage track to switch on for this stop. */
  voyageId?: string
  /** A historic chart to lay over the globe, at a faded opacity. */
  chart?: { id: string; opacity: number }
  /** Scroll the reading to tonight's star chart once it has opened. */
  showSky?: boolean
}

export interface Tour {
  id: string
  title: string
  subtitle: string
  stops: TourStop[]
}

const waypoint = (voyageId: string, name: string): Selection => ({
  kind: 'waypoint',
  voyageId,
  index: Math.max(0, VOYAGES.find((v) => v.id === voyageId)?.route.filter(isWaypoint).findIndex((w) => w.name === name) ?? 0),
})

export const TOURS: Tour[] = [
  {
    id: 'outer-cape',
    title: 'The Outer Cape',
    subtitle: 'Pilgrims, pirates and the lights of Massachusetts Bay',
    stops: [
      {
        chapter: 'I',
        title: 'Land at last',
        narration:
          'On 9 November 1620, after more than nine weeks at sea, the Mayflower raised the high sand cliffs of Cape Cod. She was far north of the Virginia land her passengers had a patent for. When she tried to run south, the shoals and breakers off the cape turned her back, and she rounded into the shelter of the cape’s hook instead.',
        selection: waypoint('mayflower', 'Cape Cod sighted'),
        zoom: 6.5,
        voyageId: 'mayflower',
      },
      {
        chapter: 'II',
        title: 'The oldest light station',
        narration:
          'Across the bay, Boston Light was first lit in 1716, making it the oldest light station in what became the United States. Retreating British troops blew the tower up in 1776. The tower standing on Little Brewster Island today was built in 1783. Open the Horizon Sightline in the reading to see how far its lantern can see.',
        selection: { kind: 'lighthouse', id: 'boston-light' },
        zoom: 8,
      },
      {
        chapter: 'III',
        title: 'The pirate ship on the bars',
        narration:
          'In a nor’easter on the night of 26 April 1717, Samuel Bellamy’s Whydah Gally was driven onto the bars off Wellfleet and broke apart. Only two of the roughly 146 men aboard reached the shore alive. Her wreck was found in 1984, and her bell, cast “THE WHYDAH GALLY 1716”, was raised the next year. She was the first pirate shipwreck ever positively identified.',
        selection: { kind: 'wreck', id: 'whydah' },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'An old survey, faded',
        narration:
          'This is an old U.S. Geological Survey sheet of the Outer Cape, laid faintly over today’s coast. Slide the chart opacity to compare. The outer bars move with every winter storm, which is why the Whydah’s timbers lie scattered under shifting sand.',
        selection: { kind: 'point', lng: -69.975, lat: 41.93 },
        zoom: 10,
        chart: { id: 'usgs-outer-cape', opacity: 0.5 },
      },
      {
        chapter: 'V',
        title: 'Tonight’s sky over the cape',
        narration:
          'End where the keepers did: under the night sky. The chart below shows which navigational stars and planets stand over the Outer Cape tonight, and where each one lies by compass. These are the stars that sailors coming home to Massachusetts Bay steered by.',
        selection: { kind: 'point', lng: -70.06, lat: 42.04 },
        zoom: 8,
        showSky: true,
      },
    ],
  },
]

function isoWeek(d: Date): number {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7))
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1)
  return Math.ceil(((t.getTime() - yearStart) / 86_400_000 + 1) / 7)
}

export function tourOfTheWeek(now = new Date()): Tour {
  return TOURS[isoWeek(now) % TOURS.length]
}
