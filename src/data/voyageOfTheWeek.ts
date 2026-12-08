import type { Selection } from '../state'
import { isWaypoint } from '../lib/curves'
import { TOURS_MORE } from './toursMore'
import { TOURS_WARTIME } from './toursWartime'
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
  /**
   * Where no listed chart covers the stop: ask Allmaps for a georeferenced map
   * over this point and lay the first regional one found, faded. Nothing is laid
   * if Allmaps has none or cannot be reached.
   */
  chartNear?: { lon: number; lat: number; opacity: number }
  /** Open the reading's dome on the event's own night (Time-Travel Sky) rather than tonight. */
  historicalSky?: boolean
  /** A wartime campaign phase to put on the globe (data/wartimeCampaigns). */
  campaign?: { id: string; phase: string }
  /** Where to fly, when it is not the selection's own place (a campaign's theater). */
  center?: [number, number]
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
  {
    id: 'gales-of-november',
    title: 'The Gales of November',
    subtitle: 'Lights and lost freighters of the Great Lakes',
    stops: [
      {
        chapter: 'I',
        title: 'The turning point of Superior',
        narration:
          'Every ship bound in or out of Lake Superior rounds Whitefish Point. Its iron tower of 1861 is the oldest working light on the lake. The eighty miles of shore to the west are called the Shipwreck Coast, and the museum at the point keeps the bell of the most famous Great Lakes wreck of all.',
        selection: { kind: 'lighthouse', id: 'whitefish-point' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: '“We are holding our own”',
        narration:
          'On 10 November 1975 the Edmund Fitzgerald was running for the shelter of Whitefish Point in a storm with waves of 35 feet. She vanished from radar about 17 miles short of it, with all 29 of her crew. Divers raised her bronze bell in 1995.',
        selection: { kind: 'wreck', id: 'edmund-fitzgerald' },
        zoom: 7.5,
      },
      {
        chapter: 'III',
        title: 'The lonely light',
        narration:
          'West along the Shipwreck Coast stands Crisp Point, one of the most remote stations on the Lakes, built in 1904 beside a life-saving station whose surfmen rowed out to wrecks in Superior’s storms. Volunteers have saved the tower from the lake that took the rest of the station.',
        selection: { kind: 'lighthouse', id: 'crisp-point' },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'A town loses its men',
        narration:
          'In November 1958 the limestone carrier Carl D. Bradley broke in half in a Lake Michigan storm. Only two of her 35 crew survived a night on a raft. Twenty-three of the dead came from the little port of Rogers City.',
        selection: { kind: 'wreck', id: 'carl-d-bradley' },
        zoom: 7.5,
      },
      {
        chapter: 'V',
        title: 'The sole survivor',
        narration:
          'Eight years later, almost to the week, the Daniel J. Morrell broke in two on Lake Huron. Dennis Hale clung to a raft for almost 40 hours in freezing spray, the only one of 29 men to live. The findings led the Coast Guard to order changes for the older lakers.',
        selection: { kind: 'wreck', id: 'daniel-j-morrell' },
        zoom: 7.5,
      },
    ],
  },
  {
    id: 'sea-dogs',
    title: 'Sea Dogs & Silver',
    subtitle: 'Drake, Hawkins and the war on the Spanish treasure',
    stops: [
      {
        chapter: 'I',
        title: 'The treachery at Ulúa',
        narration:
          'In September 1568 a Spanish fleet broke a truce and fell on John Hawkins’ ships in the harbour of San Juan de Ulúa. Only two English ships escaped. One was commanded by the young Francis Drake, who never forgave Spain.',
        selection: { kind: 'pirate', id: 'san-juan-de-ulua-1568' },
        zoom: 7,
      },
      {
        chapter: 'II',
        title: 'The silver trains of Panama',
        narration:
          'Four years later Drake struck at Nombre de Dios, where Peru’s silver crossed the isthmus. With the Cimarrons, Africans who had escaped slavery, he ambushed a mule train and took more silver than his men could carry.',
        selection: { kind: 'pirate', id: 'nombre-de-dios-1572' },
        zoom: 7,
      },
      {
        chapter: 'III',
        title: 'Into the Pacific',
        narration:
          'On his voyage around the world, Drake surprised the unguarded Pacific coast. Off Ecuador, the Golden Hind took the treasure ship nicknamed Cacafuego, laden with about 26 tons of silver.',
        selection: { kind: 'pirate', id: 'cacafuego-1579' },
        zoom: 5,
      },
      {
        chapter: 'IV',
        title: 'Singeing the King’s beard',
        narration:
          'In 1587 Drake raided the harbour of Cádiz and burned the ships and stores Philip II was gathering for the Armada. The invasion was delayed by a year.',
        selection: { kind: 'pirate', id: 'cadiz-1587' },
        zoom: 7,
      },
      {
        chapter: 'V',
        title: 'The Armada’s end',
        narration:
          'When the Armada came in 1588, it was beaten in the Channel and driven north around Scotland. Off the Giant’s Causeway, the galleass Girona was wrecked with about 1,300 men. Divers raised her gold in 1967.',
        selection: { kind: 'wreck', id: 'girona' },
        zoom: 8,
      },
    ],
  },
  {
    id: 'deep-finds',
    title: 'Found in the Deep',
    subtitle: 'The great wreck discoveries of the deep ocean',
    stops: [
      {
        chapter: 'I',
        title: 'The ship everyone looked for',
        narration:
          'In September 1985 a French–American team towing a camera sled across the North Atlantic saw a boiler on the seabed. Titanic had been found, 3,800 metres down. The search for great deep-sea wrecks had begun.',
        selection: { kind: 'wreck', id: 'titanic' },
        zoom: 5,
      },
      {
        chapter: 'II',
        title: 'Hood and Bismarck',
        narration:
          'In the Denmark Strait, HMS Hood blew up under Bismarck’s guns in May 1941, leaving three survivors. David Mearns found her in 2001, and her bell was raised in 2015. Robert Ballard had already found Bismarck, sunk three days after Hood.',
        selection: { kind: 'wreck', id: 'hms-hood' },
        zoom: 5,
      },
      {
        chapter: 'III',
        title: 'Lost and found in the Pacific',
        narration:
          'USS Indianapolis sank in twelve minutes in July 1945, and her loss went unnoticed for days. In 2017 the research ship Petrel found her 5,500 metres down in the Philippine Sea.',
        selection: { kind: 'wreck', id: 'uss-indianapolis' },
        zoom: 5,
      },
      {
        chapter: 'IV',
        title: 'The deepest wreck dive',
        narration:
          'Off Samar in 1944, the destroyer Johnston charged a battleship fleet. In 2021 Victor Vescovo dived to her in a submersible, about 6,460 metres down, the deepest wreck ever found and visited.',
        selection: { kind: 'wreck', id: 'uss-johnston' },
        zoom: 5,
      },
      {
        chapter: 'V',
        title: 'Endurance',
        narration:
          'In March 2022, under the sea ice of the Weddell Sea, unmanned submersibles found Shackleton’s Endurance 3,008 metres down, upright and with her name still across the stern.',
        selection: { kind: 'wreck', id: 'endurance-wreck' },
        zoom: 5,
      },
      {
        chapter: 'VI',
        title: 'The last ship',
        narration:
          'Two years later the same hunt went north. In 2024 an expedition found the Quest, the ship on which Shackleton died, about 390 metres down off Labrador.',
        selection: { kind: 'wreck', id: 'quest' },
        zoom: 6,
      },
    ],
  },
  {
    id: 'sea-venture-1609',
    title: '1609 Tempest: The Sea Venture & Rescue of Jamestown',
    subtitle: 'A hurricane, a reef, two cedar ships and a colony saved',
    stops: [
      {
        chapter: 'I',
        title: 'Plymouth Sound',
        narration:
          'On 2 June 1609 nine ships of the Third Supply sail from Plymouth with about 500 colonists for Virginia. In the new flagship Sea Venture ride the colony’s leaders: Admiral Sir George Somers and Governor Sir Thomas Gates, with Christopher Newport in command.',
        selection: waypoint('sea-venture-deliverance-patience-1609', 'Plymouth Sound'),
        zoom: 6,
        voyageId: 'sea-venture-deliverance-patience-1609',
      },
      {
        chapter: 'II',
        title: 'The hurricane',
        narration:
          'On 24 July, a week from Virginia, a hurricane scatters the fleet. For three days and nights the Sea Venture labours with nine feet of water in her hold while every man bails. In the dark, a ball of St Elmo’s fire flickers along the rigging.',
        selection: waypoint('sea-venture-deliverance-patience-1609', 'Hurricane & St Elmo’s fire'),
        zoom: 4.5,
        voyageId: 'sea-venture-deliverance-patience-1609',
      },
      {
        chapter: 'III',
        title: 'The reef off St George’s',
        narration:
          'On 28 July Somers sights land and drives the sinking ship onto the reef off St George’s Island, Bermuda. All 150 people and a dog get ashore. The sky below is the sky over the wreck that summer night; where Allmaps holds an old chart of Bermuda, it is laid faintly over the islands.',
        selection: { kind: 'wreck', id: 'sea-venture-1609' },
        zoom: 10,
        voyageId: 'sea-venture-deliverance-patience-1609',
        showSky: true,
        historicalSky: true,
        chartNear: { lon: -64.7, lat: 32.33, opacity: 0.55 },
      },
      {
        chapter: 'IV',
        title: 'Deliverance & Patience',
        narration:
          'For ten months the castaways live on the “Isle of Devils”, fishing, hunting wild hogs and arguing over whether to stay. From the Sea Venture’s timbers and Bermuda cedar they build two pinnaces at Buildings Bay: the Deliverance of about 80 tons and the Patience of about 30.',
        selection: { kind: 'point', lng: -64.69, lat: 32.37 },
        zoom: 11,
        voyageId: 'sea-venture-deliverance-patience-1609',
      },
      {
        chapter: 'V',
        title: 'Cape Henry',
        narration:
          'They sail on 10 May 1610, and after eleven days at sea sight the capes of the Chesapeake. The faded survey over Cape Henry shows the sands where the first Jamestown colonists had landed three years before.',
        selection: waypoint('sea-venture-deliverance-patience-1609', 'Cape Henry'),
        zoom: 9,
        voyageId: 'sea-venture-deliverance-patience-1609',
        chart: { id: 'usgs-chesapeake-capes', opacity: 0.5 },
      },
      {
        chapter: 'VI',
        title: 'Jamestown Island',
        narration:
          'At Jamestown they find a ruin after the Starving Time: of about 500 settlers, only some 60 are alive. Gates decides to abandon Virginia, but on 10 June 1610 Lord De La Warr’s relief fleet meets them in the James River, and the colony survives.',
        selection: waypoint('sea-venture-deliverance-patience-1609', 'Jamestown'),
        zoom: 10,
        voyageId: 'sea-venture-deliverance-patience-1609',
      },
    ],
  },
  {
    id: 'ancient-crossroads',
    title: 'Ancient Wonders & Biblical Crossroads',
    subtitle: 'From the pyramid builders to the towers of Babylon',
    stops: [
      {
        chapter: 'I',
        title: 'The pyramid and the pole star',
        narration:
          'Begin at Giza, where Khufu’s pyramid has stood for some 4,500 years, the last of the Seven Wonders still standing. Its sides were set to the cardinal points by watching the stars, and in the sky of its builders the pole star was Thuban, in Draco. The sky in the reading is shown for the traditional year of its completion.',
        selection: { kind: 'maritime', id: 'great-pyramid' },
        zoom: 13,
        historicalSky: true,
      },
      {
        chapter: 'II',
        title: 'Light and learning at Alexandria',
        narration:
          'On the Nile’s western edge, the Ptolemies built two wonders of a different kind: the Pharos, the first great lighthouse, and the Royal Library beside the palaces. The lighthouse fell to earthquakes; its stones lie on the harbour floor and in the walls of Fort Qaitbay. Nothing of the library has been found.',
        selection: { kind: 'maritime', id: 'pharos-alexandria' },
        zoom: 12,
      },
      {
        chapter: 'III',
        title: 'The mountain of the Law',
        narration:
          'Across the Gulf of Suez rises Jabal Musa, the traditional Mount Sinai. The globe draws it and two rival candidates as dotted, hatched zones, because the text never fixes the mountain on a map. Read the callout to see why each was proposed.',
        selection: { kind: 'maritime', id: 'mount-sinai' },
        zoom: 7,
      },
      {
        chapter: 'IV',
        title: 'Cedar and stone in Jerusalem',
        narration:
          'In Jerusalem, Solomon’s Temple was built with cedar and craftsmen from Hiram of Tyre, and burned by the Babylonians in 586 BC. It has never been excavated: the Temple Mount and the Ophel ridge below it are drawn as two zones of uncertainty.',
        selection: { kind: 'maritime', id: 'solomons-temple' },
        zoom: 15,
      },
      {
        chapter: 'V',
        title: 'The tower of Babylon',
        narration:
          'End at Babylon, the city that destroyed the Temple. Nebuchadnezzar II finished Etemenanki, the great ziggurat many scholars see behind the Tower of Babel, and the Hanging Gardens were said to rise nearby. The ziggurat’s foundations are known; the gardens have never been found.',
        selection: { kind: 'maritime', id: 'etemenanki' },
        zoom: 14,
      },
    ],
  },
  {
    id: 'silk-spice-routes',
    title: 'Ancient Silk & Spice Routes',
    subtitle: 'Riding the monsoon from Canton to Alexandria, and the incense road to Gaza',
    stops: [
      {
        chapter: 'I',
        title: 'Silk from Canton',
        narration:
          'Begin at Guangzhou, the great port of southern China, where Arab, Persian and Indian merchants lived in their own quarter under the Tang. Silk and porcelain went out; pepper, pearls and incense came in. Switch on Historic Trade & Spice Routes in Time & Maps and move the Era Slider to watch the routes come and go.',
        selection: { kind: 'maritime', id: 'silk-guangzhou' },
        zoom: 7,
      },
      {
        chapter: 'II',
        title: 'The throat of the trade',
        narration:
          'Every ship between China and India passed the Strait of Malacca, and waited here for the monsoon to turn. Srivijaya and then the Sultanate of Malacca grew rich by taxing it.',
        selection: { kind: 'maritime', id: 'silk-malacca' },
        zoom: 7,
      },
      {
        chapter: 'III',
        title: 'The pepper coast',
        narration:
          'On the Malabar coast, Calicut sold the black pepper that the whole world wanted. Zheng He’s fleets called here, and in 1498 so did Vasco da Gama, opening the sea road around Africa that would end this route’s long reign.',
        selection: { kind: 'maritime', id: 'silk-calicut' },
        zoom: 8,
      },
      {
        chapter: 'IV',
        title: 'The gate of the Gulf',
        narration:
          'Hormuz guarded the narrow entrance to the Persian Gulf, a market island where goods from India met caravans bound for Persia and Baghdad.',
        selection: { kind: 'maritime', id: 'silk-hormuz' },
        zoom: 8,
      },
      {
        chapter: 'V',
        title: 'Across the desert to the Nile',
        narration:
          'Roman ships from India landed at Berenike on the Red Sea coast of Egypt. From here camel trains carried the cargo across the desert to the Nile, and boats took it down to Alexandria and the Mediterranean.',
        selection: { kind: 'maritime', id: 'silk-berenike' },
        zoom: 8,
      },
      {
        chapter: 'VI',
        title: 'The incense road',
        narration:
          'Inland, another road ran north from Arabia: the caravans of frankincense and myrrh. Petra, the rose-red city of the Nabataeans, grew rich on their tolls. The sky in the reading is shown for the era of the trade.',
        selection: { kind: 'maritime', id: 'incense-petra' },
        zoom: 12,
        historicalSky: true,
      },
      {
        chapter: 'VII',
        title: 'Journey’s end at Alexandria',
        narration:
          'End at Alexandria, where the goods of India and China were sold on to the whole Mediterranean, under the light of the Pharos.',
        selection: { kind: 'maritime', id: 'silk-alexandria' },
        zoom: 10,
      },
    ],
  },
  {
    id: 'race-bottom-world',
    title: 'Race to the Bottom of the World: 1911–1915',
    subtitle: 'Amundsen, Scott, Mawson and Shackleton in the heroic age of Antarctic exploration',
    stops: [
      {
        chapter: 'I',
        title: 'Two bases on the ice',
        narration:
          'In the southern summer of 1911, two expeditions wait on opposite sides of the Ross Ice Shelf. Scott’s hut stands at Cape Evans on Ross Island; Amundsen has built Framheim on the floating ice of the Bay of Whales, a degree closer to the Pole.',
        selection: waypoint('south-pole-race-1911', 'Cape Evans, Ross Island (Scott)'),
        voyageId: 'south-pole-race-1911',
        zoom: 5,
      },
      {
        chapter: 'II',
        title: 'Up the Beardmore',
        narration:
          'Scott’s party hauls their own sledges up the Beardmore Glacier, the route Shackleton found in 1908. Far to the east, Amundsen’s dogs have already climbed an unknown glacier, the Axel Heiberg.',
        selection: waypoint('south-pole-race-1911', 'Beardmore Glacier'),
        voyageId: 'south-pole-race-1911',
        zoom: 5,
      },
      {
        chapter: 'III',
        title: '90° South',
        narration:
          'Amundsen reaches the Pole on 14 December 1911. Scott arrives 34 days later to find the Norwegian tent. Open the sky to see the midnight sun circling the horizon on the day the Norwegians arrived.',
        selection: waypoint('south-pole-race-1911', 'South Pole, 90°S'),
        voyageId: 'south-pole-race-1911',
        zoom: 3,
        historicalSky: true,
      },
      {
        chapter: 'IV',
        title: 'Eleven miles short',
        narration:
          'On the way back, Evans dies at the foot of the Beardmore and Oates walks out into a blizzard. Scott, Wilson and Bowers die in their tent in late March 1912, 11 miles from the food at One Ton Depot.',
        selection: waypoint('south-pole-race-1911', 'One Ton Depot, Ross Ice Shelf'),
        voyageId: 'south-pole-race-1911',
        zoom: 5,
      },
      {
        chapter: 'V',
        title: 'The home of the blizzard',
        narration:
          'Meanwhile Mawson has landed at Cape Denison, the windiest place at sea level on earth. On his Far Eastern sledging journey both his companions die, and he walks back alone, arriving hours after the Aurora has sailed.',
        selection: waypoint('mawson-aae-1911', 'Cape Denison, Commonwealth Bay'),
        voyageId: 'mawson-aae-1911',
        zoom: 6,
      },
      {
        chapter: 'VI',
        title: 'Beset in the Weddell Sea',
        narration:
          'In January 1915 Shackleton’s Endurance, bound to cross the continent, is frozen into the Weddell Sea pack. She drifts for ten months before the ice crushes her.',
        selection: waypoint('endurance', 'Beset in the Weddell Sea'),
        voyageId: 'endurance',
        zoom: 4,
      },
      {
        chapter: 'VII',
        title: 'Everyone home',
        narration:
          'From Elephant Island, Shackleton and five men sail the James Caird 800 miles to South Georgia and cross its mountains to Stromness. Every man of the Endurance is rescued. End here, where the heroic age’s greatest escape was completed.',
        selection: waypoint('james-caird-1916', 'Stromness whaling station'),
        voyageId: 'james-caird-1916',
        zoom: 7,
      },
    ],
  },
  {
    id: 'overland-continents',
    title: 'Overland Across Continents: Silk Road & Corps of Discovery',
    subtitle: 'Marco Polo’s caravans to Cathay, and Lewis and Clark up the Missouri to the Pacific',
    stops: [
      {
        chapter: 'I',
        title: 'Leaving Venice',
        narration:
          'In 1271 the 17-year-old Marco Polo leaves Venice with his father and uncle, bound for the court of Kublai Khan. This and the next stops follow his road east; switch on Lost Cities & Silk Road Oases in the Atlas to see the caravan cities along it.',
        selection: waypoint('marco-polo-1271', 'Venice'),
        voyageId: 'marco-polo-1271',
        zoom: 5,
      },
      {
        chapter: 'II',
        title: 'The roof of the world',
        narration:
          'From Hormuz the Polos turned inland, across Persia and up into Badakhshan, then over the high Pamir, where Marco wrote that fire burned weakly in the thin cold air.',
        selection: waypoint('marco-polo-1271', 'Pamir Plateau'),
        voyageId: 'marco-polo-1271',
        zoom: 6,
      },
      {
        chapter: 'III',
        title: 'The oasis at the mountains’ foot',
        narration:
          'Kashgar, at the western end of the Tarim Basin, was where every road over the mountains came down into the desert. The northern and southern Silk Roads met here again after skirting the Taklamakan.',
        selection: { kind: 'maritime', id: 'kashgar' },
        zoom: 9,
      },
      {
        chapter: 'IV',
        title: 'The caves of a thousand Buddhas',
        narration:
          'At Dunhuang, the gateway to China, travellers gave thanks for surviving the desert by paying for caves to be cut and painted at Mogao. The sky in the reading is shown for the year the first cave was dug.',
        selection: { kind: 'maritime', id: 'dunhuang-mogao' },
        zoom: 10,
        historicalSky: true,
      },
      {
        chapter: 'V',
        title: 'The Khan’s winter city',
        narration:
          'At Cambaluc, today’s Beijing, Marco marvelled at paper money and the Khan’s post-horse relays. He would serve Kublai for some 17 years.',
        selection: waypoint('marco-polo-1271', 'Cambaluc (Khanbaliq, Beijing)'),
        voyageId: 'marco-polo-1271',
        zoom: 7,
      },
      {
        chapter: 'VI',
        title: 'Winter among the Mandan',
        narration:
          'Five centuries later and half a world away, the Corps of Discovery winters at Fort Mandan on the upper Missouri. Here they hire Charbonneau, and with him Sacagawea, whose people will give them the horses to cross the mountains.',
        selection: waypoint('lewis-clark-1804', 'Fort Mandan'),
        voyageId: 'lewis-clark-1804',
        zoom: 6,
      },
      {
        chapter: 'VII',
        title: 'Over the Divide',
        narration:
          'At Lemhi Pass Lewis crosses the Continental Divide and finds not one easy portage to the Columbia but range after range of mountains. The dream of a water route across the continent ends here.',
        selection: waypoint('lewis-clark-1804', 'Lemhi Pass, Continental Divide'),
        voyageId: 'lewis-clark-1804',
        zoom: 7,
      },
      {
        chapter: 'VIII',
        title: 'Ocean in view',
        narration:
          'Down the Clearwater, the Snake and the Columbia to the Pacific. The Corps winters in the rain at Fort Clatsop. The sky in the reading is shown for their first month there.',
        selection: waypoint('lewis-clark-1804', 'Fort Clatsop'),
        voyageId: 'lewis-clark-1804',
        zoom: 8,
        historicalSky: true,
      },
    ],
  },
  {
    id: 'pioneers-sky',
    title: 'Pioneers of the Sky: 1919–1937 Transoceanic Flights',
    subtitle: 'From a bomber in an Irish bog to the last radio call near Howland Island',
    stops: [
      {
        chapter: 'I',
        title: 'Nose-down in a bog',
        narration:
          'In June 1919 Alcock and Brown fly a converted bomber from Newfoundland to Ireland, the first non-stop crossing of the Atlantic. Switch on Historic Aviation Crossings in the Atlas to see every flight’s great-circle arcs.',
        selection: { kind: 'maritime', id: 'ab-derrygimlagh' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'Over the top of the world',
        narration:
          'In May 1926 the airship Norge flies from Svalbard over the North Pole to Alaska. Open the sky on the event date: at the Pole the Sun neither rises nor sets, but circles the horizon.',
        selection: { kind: 'maritime', id: 'norge-north-pole' },
        zoom: 3,
        historicalSky: true,
      },
      {
        chapter: 'III',
        title: 'Paris at night',
        narration:
          'A year later Charles Lindbergh lands alone at Le Bourget after 33½ hours, to a crowd that swarms his plane.',
        selection: { kind: 'maritime', id: 'lindbergh-le-bourget' },
        zoom: 9,
        historicalSky: true,
      },
      {
        chapter: 'IV',
        title: 'Around the world by airship',
        narration:
          'In August 1929 the Graf Zeppelin crosses Siberia without a stop and comes down at Kasumigaura near Tokyo, before making the first non-stop flight across the Pacific.',
        selection: { kind: 'maritime', id: 'zeppelin-kasumigaura' },
        zoom: 7,
      },
      {
        chapter: 'V',
        title: 'An airport on an atoll',
        narration:
          'In November 1935 the China Clipper island-hops to Manila by Pan Am’s new bases. On Wake Island even the soil for the gardens was shipped in. Its navigator was Fred Noonan.',
        selection: { kind: 'maritime', id: 'clipper-wake' },
        zoom: 8,
      },
      {
        chapter: 'VI',
        title: 'The line 157 337',
        narration:
          'On 2 July 1937 Amelia Earhart and Fred Noonan leave Lae for Howland Island and are never seen again. The dotted line is the course they meant to fly; the hatched zones show where the search and the Nikumaroro theory look.',
        selection: { kind: 'maritime', id: 'earhart-howland' },
        zoom: 5,
        historicalSky: true,
      },
    ],
  },
  {
    id: 'saga-longships',
    title: 'Saga of the Longships: From Scandinavia to Vinland',
    subtitle: 'From Norway’s southern cape to the first Europeans in America',
    stops: [
      {
        chapter: 'I',
        title: 'The turning point of Norway',
        narration:
          'Lindesnes, the southernmost point of mainland Norway, was the great sea-mark of the Viking coast: ships bound west for Shetland, Orkney and Ireland, or south for Denmark, rounded it and set their course. Norway’s first lighthouse was lit here in 1655, but for the Norse the cape itself was the light.',
        selection: { kind: 'lighthouse', id: 'lindesnes' },
        zoom: 8,
      },
      {
        chapter: 'II',
        title: 'Five ships in the fjord',
        narration:
          'Around 1070 the people of Roskilde sank five old ships to block their fjord. Raised in 1962, they show the whole Viking fleet: the deep-sea knarr that carried settlers to Iceland and Greenland, a Baltic trader, a ferry, and two longships, one of them built in Dublin.',
        selection: { kind: 'wreck', id: 'skuldelev-ships' },
        zoom: 10,
      },
      {
        chapter: 'III',
        title: 'Law in the rift valley',
        narration:
          'The settlers of Iceland met each midsummer at Þingvellir to make law, without a king, from 930. Open the sky on the event date: at midsummer on 64° N the Sun barely sets, and the assembly ran in near-endless daylight.',
        selection: { kind: 'maritime', id: 'thingvellir' },
        zoom: 10,
        historicalSky: true,
      },
      {
        chapter: 'IV',
        title: 'Erik the Red’s green land',
        narration:
          'Outlawed from Iceland, Erik the Red sailed west, rounded Cape Farewell and chose the head of a sheltered fjord for his farm at Brattahlíð. In 985 or 986 he led the settlers out; of 25 ships, 14 arrived. His track is now on the globe.',
        selection: waypoint('erik-red-greenland-982', 'Eystribyggð: Brattahlíð (Eastern Settlement)'),
        zoom: 7,
        voyageId: 'erik-red-greenland-982',
      },
      {
        chapter: 'V',
        title: 'Vinland',
        narration:
          'Around 1000 his son Leif sailed past Helluland and Markland to a land of grapes and salmon, where he built houses and wintered. The Norse turf halls at L’Anse aux Meadows, found in 1960, are the proof: wood cut here with iron tools in 1021, nearly five centuries before Columbus.',
        selection: waypoint('leif-erikson-vinland-1000', 'Vinland: L’Anse aux Meadows (Newfoundland)'),
        zoom: 7,
        voyageId: 'leif-erikson-vinland-1000',
      },
    ],
  },
  {
    id: 'star-compass-pacific',
    title: 'Star Compass of the Pacific: Hawaiʻi to Tahiti',
    subtitle: 'The wayfinders’ sea road, from Kanaloa’s island to Hawaiki and Maui’s hook',
    stops: [
      {
        chapter: 'I',
        title: 'The way to Tahiti',
        narration:
          'Kealaikahiki, “the way to Tahiti”, is the channel off the western point of Kahoʻolawe where southbound canoes are said to have taken their departure. The navigator holds a star compass in his head: the horizon split into houses where stars rise and set. Open tonight’s sky and find the stars that would lead you south.',
        selection: waypoint('polynesian-star-compass', 'Kealaikahiki Channel'),
        zoom: 8,
        voyageId: 'polynesian-star-compass',
        showSky: true,
      },
      {
        chapter: 'II',
        title: 'Kanaloa’s island',
        narration:
          'Kahoʻolawe’s old name makes it the body of Kanaloa, god of the deep ocean and of voyaging; across the Pacific he is Tangaroa. Bombed for fifty years, it was reclaimed by Hawaiians from 1976, the same year Hōkūleʻa first sailed south.',
        selection: { kind: 'maritime', id: 'myth-kanaloa-kahoolawe' },
        zoom: 10,
      },
      {
        chapter: 'III',
        title: 'Reading the swells',
        narration:
          'In the doldrums the trade winds die and the stars are often hidden. Mau Piailug kept Hōkūleʻa on course in 1976 by feeling the long swells under the hull, swells raised by winds hundreds of miles away that hold their direction for days.',
        selection: waypoint('hokulea-1976', 'The Doldrums'),
        zoom: 5,
        voyageId: 'hokulea-1976',
      },
      {
        chapter: 'IV',
        title: 'Birds at dawn',
        narration:
          'Terns and noddies fly out from land to fish at dawn and home at dusk, so a navigator who sees them knows which way the island lies. After a month at sea, Hōkūleʻa’s crew sighted the low atoll of Mataiva almost exactly where Mau had expected it.',
        selection: waypoint('hokulea-1976', 'Mataiva, Tuamotus'),
        zoom: 8,
        voyageId: 'hokulea-1976',
      },
      {
        chapter: 'V',
        title: 'Taputapuātea',
        narration:
          'On Raiatea stands the great marae of Taputapuātea, the sacred centre of the voyaging world. Chiefs and navigators came here from distant islands, and a stone carried away from it founded new marae across the ocean.',
        selection: { kind: 'maritime', id: 'myth-taputapuatea' },
        zoom: 11,
      },
      {
        chapter: 'VI',
        title: 'Hawaiki',
        narration:
          'Every Polynesian people remembers Hawaiki, the homeland the canoes came from and where souls return. Raiatea was once called Havaiʻi; the hatched zone covers it and its neighbours Tahaʻa and Bora Bora, the most likely heart of that memory.',
        selection: { kind: 'maritime', id: 'hawaiki-raiatea' },
        zoom: 8,
      },
      {
        chapter: 'VII',
        title: 'Tupaia’s chart',
        narration:
          'In 1769 the Raiatean priest and navigator Tupaia joined Cook’s Endeavour. Off Rurutu he began drawing a chart of the islands he knew, 74 of them by name across some 2,000 miles of ocean: Polynesian geography set down on paper for the first time.',
        selection: waypoint('endeavour', 'Raiatea (Ulietea) — Tupaia’s island'),
        zoom: 7,
        voyageId: 'endeavour',
      },
      {
        chapter: 'VIII',
        title: 'Maui’s fishhook',
        narration:
          'In Aotearoa, Māui fished up the North Island with a magic hook, and the hook still lies at Cape Kidnappers, Te Matau-a-Māui. Look up from a southern night: the curve of Scorpius is Maui’s fishhook across the sky.',
        selection: { kind: 'maritime', id: 'myth-maui-fishhook' },
        zoom: 9,
        showSky: true,
      },
    ],
  },
  {
    id: 'bronze-triremes',
    title: 'Bronze & Triremes: Ancient Mediterranean Seas',
    subtitle: 'From a Bronze Age cargo to St Paul’s shipwreck, by way of rams, harbours and sea battles',
    stops: [
      {
        chapter: 'I',
        title: 'A cargo from the Bronze Age',
        narration:
          'About 1300 BC a merchant ship sank off Uluburun on the Lycian coast with ten tons of Cypriot copper, a ton of tin, glass ingots, ebony and gold. It is the richest picture we have of trade in the age of the pharaohs.',
        selection: { kind: 'wreck', id: 'uluburun' },
        zoom: 9,
      },
      {
        chapter: 'II',
        title: 'Triremes in the strait',
        narration:
          'In 480 BC the Greek triremes lured the Persian fleet into the narrow strait of Salamis and rammed it to pieces. Open the sky on the event date to see the September night over the strait.',
        selection: { kind: 'maritime', id: 'salamis' },
        zoom: 10,
        historicalSky: true,
      },
      {
        chapter: 'III',
        title: 'Carthage’s hidden fleet',
        narration:
          'Carthage kept its warships out of sight in the cothon, a circular harbour ringed with ship sheds round an island admiralty. From this city, about 500 BC, Hanno sailed out past the Pillars to Mount Cameroon. His track is now on the globe.',
        selection: { kind: 'maritime', id: 'cothon-carthage' },
        zoom: 13,
        voyageId: 'hanno-periplus-500bc',
      },
      {
        chapter: 'IV',
        title: 'Rams on the sea floor',
        narration:
          'On 10 March 241 BC Rome’s new fleet caught the Carthaginians off the Egadi Islands and ended the First Punic War. Divers and robots have since raised 27 bronze rams from the battlefield, some cast with the names of the Roman officials who passed them.',
        selection: { kind: 'wreck', id: 'aegates-rams' },
        zoom: 10,
      },
      {
        chapter: 'V',
        title: 'The first computer',
        narration:
          'Around 60 BC a ship loaded with Greek bronzes and marbles sank off Antikythera. Among its cargo was a box of gears that modelled the Sun, Moon and planets: the Antikythera mechanism.',
        selection: { kind: 'wreck', id: 'antikythera' },
        zoom: 10,
      },
      {
        chapter: 'VI',
        title: 'Actium',
        narration:
          'On 2 September 31 BC Agrippa’s fleet trapped Antony and Cleopatra at the mouth of the Ambracian Gulf. Cleopatra’s squadron broke away for Egypt and Antony followed; Octavian became master of Rome. Open the sky on the day of the battle.',
        selection: { kind: 'maritime', id: 'actium' },
        zoom: 10,
        historicalSky: true,
      },
      {
        chapter: 'VII',
        title: 'A harbour of concrete',
        narration:
          'Herod built Caesarea’s harbour in open sea with Roman concrete that set under water. Its moles now lie broken a few metres down. From here, in about AD 59, a prisoner named Paul was put aboard ship for Rome.',
        selection: { kind: 'maritime', id: 'caesarea-sebastos' },
        zoom: 13,
        voyageId: 'st-paul-malta-60',
      },
      {
        chapter: 'VIII',
        title: 'Shipwrecked on Malta',
        narration:
          'Driven for fourteen days by the Euraquilo gale, the grain ship ran aground in a Maltese bay. All 276 aboard reached shore. Luke’s account is one of the finest descriptions of seamanship to survive from the ancient world.',
        selection: waypoint('st-paul-malta-60', 'St Paul’s Bay, Malta (Melite)'),
        zoom: 10,
        voyageId: 'st-paul-malta-60',
      },
    ],
  },
  ...TOURS_MORE,
  ...TOURS_WARTIME,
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
