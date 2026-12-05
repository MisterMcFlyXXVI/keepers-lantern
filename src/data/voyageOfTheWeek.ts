import type { Selection } from '../state'
import { isWaypoint } from '../lib/curves'
import { VOYAGES } from './voyages'

/**
 * "Voyage of the Week": short narrated tours that step across the globe from a
 * historic voyage to a light, a wreck, an old chart and the night sky. The tour
 * for the week is picked by ISO week number, so everyone sees the same one, and
 * the reader can choose any of the others from the tour card.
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
  {
    id: 'graveyard-atlantic',
    title: 'Graveyard of the Atlantic',
    subtitle: 'Shoals, storms and Blackbeard on the Outer Banks',
    stops: [
      {
        chapter: 'I',
        title: 'Where two oceans meet',
        narration:
          'Off Cape Hatteras the warm Gulf Stream runs north and meets cold water coming down from the Labrador Sea. Between them lie the Diamond Shoals, shifting sandbanks that reach miles out to sea. Thousands of ships have been lost along this coast, which is why it is called the Graveyard of the Atlantic. The striped tower was lit in 1870 and is the tallest brick lighthouse in the United States. In 1999 the whole tower was moved inland, away from the eroding beach.',
        selection: { kind: 'lighthouse', id: 'cape-hatteras' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'The ironclad under tow',
        narration:
          'USS Monitor fought the first battle between ironclad warships at Hampton Roads in March 1862. Nine months later she was being towed south when a storm caught her off Hatteras. Water poured in around her turret, and on 31 December she went down with sixteen men. Her wreck was found upside down in 1973, and her turret was raised in 2002.',
        selection: { kind: 'wreck', id: 'uss-monitor' },
        zoom: 8,
      },
      {
        chapter: 'III',
        title: 'Blackbeard runs aground',
        narration:
          'In June 1718 Blackbeard’s flagship, Queen Anne’s Revenge, ran onto a sandbar at the entrance to Beaufort Inlet. Many people suspect he wrecked her on purpose, to break up his crew and keep more of the loot. The wreck was found in 1996, and divers have since raised her cannons, anchors and thousands of other objects.',
        selection: { kind: 'wreck', id: 'queen-annes-revenge' },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'The last fight at Ocracoke',
        narration:
          'Five months later, Lieutenant Robert Maynard of the Royal Navy found Blackbeard anchored inside Ocracoke Inlet. On 22 November 1718 the two crews fought hand to hand on the deck of Maynard’s sloop, and Blackbeard was killed. An old survey sheet of the inlet is laid faintly over today’s coast. Slide the chart opacity to compare the shifting sands.',
        selection: { kind: 'pirate', id: 'ocracoke' },
        zoom: 9.5,
        chart: { id: 'usgs-ocracoke', opacity: 0.5 },
      },
      {
        chapter: 'V',
        title: 'Tonight’s sky over Hatteras',
        narration:
          'The Outer Banks are among the darkest places on the U.S. East Coast. The chart below shows which navigational stars and planets stand over the cape tonight. Use the 48-hour sky forecast to find a clear, dark window.',
        selection: { kind: 'point', lng: -75.53, lat: 35.23 },
        zoom: 8,
        showSky: true,
      },
    ],
  },
  {
    id: 'pirate-republic',
    title: 'Pirate Republic of Nassau',
    subtitle: 'The golden age of piracy, 1715–1718',
    stops: [
      {
        chapter: 'I',
        title: 'A treasure fleet on the reef',
        narration:
          'On 31 July 1715 a hurricane drove the homeward Spanish treasure fleet onto the reefs of Florida’s east coast. Most of the ships were lost along with about a thousand men, and the Spanish set up a camp on the beach to salvage the silver. News of the wrecks drew raiders from all over the Caribbean. In January 1716 Henry Jennings attacked the salvage camp and carried a fortune in silver to Nassau.',
        selection: { kind: 'point', lng: -80.45, lat: 27.86 },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'The Republic of Pirates',
        narration:
          'New Providence had no working government after the war, and its shallow harbour could take pirate sloops but not navy frigates. Benjamin Hornigold, Edward Teach (later called Blackbeard), Charles Vane, Calico Jack Rackham and Anne Bonny all sailed from Nassau. At its height, more than a thousand pirates called the town home.',
        selection: { kind: 'pirate', id: 'nassau' },
        zoom: 8,
      },
      {
        chapter: 'III',
        title: 'Blackbeard at Charleston',
        narration:
          'In May 1718 Blackbeard brought his ships to the bar of Charleston harbour, captured every vessel that tried to come or go, and took hostages. His price for their release was not gold but a chest of medicine. He got it and sailed away.',
        selection: { kind: 'pirate', id: 'charleston-blockade' },
        zoom: 8,
      },
      {
        chapter: 'IV',
        title: 'Pardon or the gallows',
        narration:
          'In July 1718 Woodes Rogers sailed into Nassau as royal governor with a pardon for every pirate who would give up the trade. Hundreds accepted. Charles Vane did not; he sent a burning ship drifting toward the navy squadron and escaped. In December, Rogers hanged eight pirates who had gone back to sea, and the republic was over.',
        selection: { kind: 'point', lng: -77.35, lat: 25.08 },
        zoom: 11,
      },
      {
        chapter: 'V',
        title: 'Tonight’s sky over Nassau',
        narration:
          'Pirates steered by the same stars that rise over the Bahamas tonight. The chart below shows which navigational stars and planets are up, and where each one lies by compass.',
        selection: { kind: 'point', lng: -77.4, lat: 25.05 },
        zoom: 8,
        showSky: true,
      },
    ],
  },
  {
    id: 'hebrides',
    title: 'Scottish Hebrides & Northern Lights',
    subtitle: 'The Stevenson lights and the merry dancers',
    stops: [
      {
        chapter: 'I',
        title: 'A tower on a drowned reef',
        narration:
          'The Bell Rock is covered by the sea at high tide. Robert Stevenson built a lighthouse on it between 1807 and 1810, working only in the hours when the tide was low. It is the oldest sea-washed lighthouse still standing. His sons and grandsons went on to build lights all around Scotland’s coasts, and the family became known as the Lighthouse Stevensons.',
        selection: { kind: 'lighthouse', id: 'bell-rock' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'The son’s masterpiece',
        narration:
          'Skerryvore stands on a reef about twenty kilometres south-west of Tiree, in the Atlantic. Robert’s son Alan Stevenson built it between 1838 and 1844. At 48 metres it is the tallest lighthouse in Scotland. The writer Robert Louis Stevenson, Alan’s nephew, was a member of the same family.',
        selection: { kind: 'lighthouse', id: 'skerryvore' },
        zoom: 8,
      },
      {
        chapter: 'III',
        title: 'The edge of the world',
        narration:
          'St Kilda lies far out in the Atlantic, west of the Outer Hebrides. People lived here for thousands of years, eating seabirds and their eggs. By 1930 the community had become too small to survive, and on 29 August of that year the last islanders were taken off to the mainland at their own request.',
        selection: { kind: 'point', lng: -8.58, lat: 57.81 },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'The Butt of Lewis',
        narration:
          'The northern tip of the Outer Hebrides faces open ocean all the way to the Arctic. Its red-brick lighthouse looks out over some of the roughest seas around Britain. In dark winter months, with little light pollution, this is one of the best places in the country to see the aurora.',
        selection: { kind: 'point', lng: -6.26, lat: 58.515 },
        zoom: 9,
      },
      {
        chapter: 'V',
        title: 'Under the merry dancers',
        narration:
          'In Scotland the northern lights are called the merry dancers, and in Gaelic “na fir chlis”. They need a strong burst of solar activity, a clear sky and real darkness, so look low on the northern horizon after astronomical twilight. Use the 48-hour sky forecast below to find a clear, dark window.',
        selection: { kind: 'point', lng: -6.3, lat: 58.4 },
        zoom: 7,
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

export function tourById(id: string | null | undefined): Tour | undefined {
  return TOURS.find((t) => t.id === id)
}

export function tourOfTheWeek(now = new Date()): Tour {
  return TOURS[isoWeek(now) % TOURS.length]
}
