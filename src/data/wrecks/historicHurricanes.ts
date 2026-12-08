import type { MaritimePoi } from '../places/maritimeLandmarks'

/**
 * Historic Hurricanes & Tempests: ten landmark storms of maritime history,
 * drawn by components/HurricanesLayer.tsx as tracks coloured by Saffir-Simpson
 * category, with the storm's dated positions along the way.
 *
 * Each storm also has one atlas entry (category `hurricane`), so search, the
 * Spatial Crossovers, Saved Treasures, Surprise Me and the sky on the date reach
 * it. Under the Historic Era Slider a storm shows once its year has come.
 *
 * Tracks are drawn from published reconstructions and simplified to a few
 * positions a day or less. Before 1851 nobody plotted a storm's centre, so the
 * 1609, 1715 and 1780 tracks are schematic, following where ships and islands
 * met the storm; their winds were never measured. The nor’easters and the 1975
 * gale were not hurricanes, so they carry no Saffir-Simpson category.
 */

/** Saffir-Simpson category, TS for tropical storm, ET for an extratropical gale or nor’easter, U where winds were never measured. */
export type StormCategory = 'TS' | '1' | '2' | '3' | '4' | '5' | 'ET' | 'U'

export interface StormFix {
  lon: number
  lat: number
  /** As written: "8 Sep 1900". */
  date: string
  /** Sustained wind in knots, where it is known. */
  windKt?: number
  cat: StormCategory
}

export interface HistoricStorm {
  id: string
  name: string
  year: number
  /** The kind of storm, short: "Category 4 hurricane". */
  kind: string
  /** Peak strength, as written. */
  peak: string
  track: StormFix[]
  /** True when the track is a schematic reconstruction, not a plotted best track. */
  schematic?: boolean
}

export interface StormEntry extends MaritimePoi {
  category: 'hurricane'
  stormId: string
}

export const STORM_COLORS: Record<StormCategory, string> = {
  TS: '#5EB7D9',
  '1': '#F4E07A',
  '2': '#F2B544',
  '3': '#EF8538',
  '4': '#E0453A',
  '5': '#C2338C',
  ET: '#9AA7CF',
  U: '#D9A55B',
}

export const STORM_CATEGORY_LABEL: Record<StormCategory, string> = {
  TS: 'Tropical storm',
  '1': 'Category 1',
  '2': 'Category 2',
  '3': 'Category 3',
  '4': 'Category 4',
  '5': 'Category 5',
  ET: 'Gale / nor’easter',
  U: 'Unmeasured',
}

export const HISTORIC_STORMS: HistoricStorm[] = [
  {
    id: 'storm-1609-sea-venture',
    name: '1609 Sea Venture Hurricane',
    year: 1609,
    kind: 'Hurricane (unmeasured)',
    peak: 'Not measured; three days and nights of storm, by William Strachey’s account',
    schematic: true,
    track: [
      { lon: -59.5, lat: 27.5, date: '23 Jul 1609', cat: 'U' },
      { lon: -61.5, lat: 29.5, date: '24 Jul 1609', cat: 'U' },
      { lon: -63.2, lat: 31.2, date: '26 Jul 1609', cat: 'U' },
      { lon: -64.7, lat: 32.4, date: '28 Jul 1609', cat: 'U' },
      { lon: -66, lat: 34.5, date: '29 Jul 1609', cat: 'U' },
    ],
  },
  {
    id: 'storm-1715-treasure-fleet',
    name: '1715 Treasure Fleet Hurricane',
    year: 1715,
    kind: 'Hurricane (unmeasured)',
    peak: 'Not measured; it drove eleven of twelve ships onto the Florida reefs',
    schematic: true,
    track: [
      { lon: -75.5, lat: 24.3, date: '29 Jul 1715', cat: 'U' },
      { lon: -78.2, lat: 26.3, date: '30 Jul 1715', cat: 'U' },
      { lon: -80.3, lat: 27.7, date: '31 Jul 1715', cat: 'U' },
      { lon: -81.6, lat: 29.6, date: '1 Aug 1715', cat: 'U' },
    ],
  },
  {
    id: 'storm-1780-great-hurricane',
    name: 'Great Hurricane of 1780',
    year: 1780,
    kind: 'Hurricane (unmeasured)',
    peak: 'Not measured; estimated by modern writers at Category 5 strength',
    schematic: true,
    track: [
      { lon: -56.5, lat: 12.3, date: '9 Oct 1780', cat: 'U' },
      { lon: -59.6, lat: 13.1, date: '10 Oct 1780', cat: 'U' },
      { lon: -61.1, lat: 14.2, date: '11 Oct 1780', cat: 'U' },
      { lon: -62.5, lat: 16.2, date: '12 Oct 1780', cat: 'U' },
      { lon: -64.5, lat: 18.6, date: '13 Oct 1780', cat: 'U' },
      { lon: -66.8, lat: 22.2, date: '15 Oct 1780', cat: 'U' },
      { lon: -65.8, lat: 27, date: '17 Oct 1780', cat: 'U' },
      { lon: -63, lat: 32, date: '18 Oct 1780', cat: 'U' },
    ],
  },
  {
    id: 'storm-1900-galveston',
    name: '1900 Galveston Hurricane',
    year: 1900,
    kind: 'Category 4 hurricane',
    peak: 'About 120 kt (140 mph) at landfall',
    track: [
      { lon: -61, lat: 16.5, date: '27 Aug 1900', windKt: 35, cat: 'TS' },
      { lon: -68, lat: 17.6, date: '30 Aug 1900', windKt: 40, cat: 'TS' },
      { lon: -74, lat: 19.6, date: '1 Sep 1900', windKt: 40, cat: 'TS' },
      { lon: -79.5, lat: 22, date: '3 Sep 1900', windKt: 40, cat: 'TS' },
      { lon: -83, lat: 24, date: '5 Sep 1900', windKt: 70, cat: '1' },
      { lon: -87.5, lat: 26.4, date: '6 Sep 1900', windKt: 100, cat: '3' },
      { lon: -92, lat: 28, date: '7 Sep 1900', windKt: 115, cat: '4' },
      { lon: -95, lat: 29.2, date: '8 Sep 1900', windKt: 120, cat: '4' },
      { lon: -97.5, lat: 33, date: '9 Sep 1900', windKt: 40, cat: 'TS' },
      { lon: -95, lat: 40, date: '10 Sep 1900', windKt: 40, cat: 'ET' },
      { lon: -86, lat: 44, date: '11 Sep 1900', windKt: 45, cat: 'ET' },
      { lon: -72, lat: 47.5, date: '12 Sep 1900', windKt: 50, cat: 'ET' },
    ],
  },
  {
    id: 'storm-1935-labor-day',
    name: '1935 Labor Day Hurricane',
    year: 1935,
    kind: 'Category 5 hurricane',
    peak: 'About 160 kt (185 mph), 892 mb at landfall on the Florida Keys',
    track: [
      { lon: -73.5, lat: 23.5, date: '30 Aug 1935', windKt: 35, cat: 'TS' },
      { lon: -76, lat: 23.8, date: '31 Aug 1935', windKt: 60, cat: 'TS' },
      { lon: -78.5, lat: 24.2, date: '1 Sep 1935', windKt: 100, cat: '3' },
      { lon: -80.7, lat: 24.9, date: '2 Sep 1935', windKt: 160, cat: '5' },
      { lon: -82.3, lat: 26.3, date: '3 Sep 1935', windKt: 110, cat: '3' },
      { lon: -83, lat: 29.1, date: '4 Sep 1935', windKt: 85, cat: '2' },
      { lon: -80.5, lat: 34, date: '5 Sep 1935', windKt: 40, cat: 'TS' },
      { lon: -75, lat: 37.5, date: '6 Sep 1935', windKt: 50, cat: 'TS' },
    ],
  },
  {
    id: 'storm-1938-new-england',
    name: '1938 New England Hurricane (“Long Island Express”)',
    year: 1938,
    kind: 'Category 5 hurricane at peak, Category 3 at landfall',
    peak: 'About 140 kt (160 mph) north of the Bahamas; about 105 kt (120 mph) at landfall on Long Island',
    track: [
      { lon: -23, lat: 14, date: '10 Sep 1938', windKt: 35, cat: 'TS' },
      { lon: -40, lat: 16, date: '13 Sep 1938', windKt: 60, cat: 'TS' },
      { lon: -55, lat: 19, date: '16 Sep 1938', windKt: 90, cat: '2' },
      { lon: -67, lat: 22.5, date: '18 Sep 1938', windKt: 125, cat: '4' },
      { lon: -72.5, lat: 26.5, date: '19 Sep 1938', windKt: 140, cat: '5' },
      { lon: -75, lat: 31, date: '20 Sep 1938', windKt: 125, cat: '4' },
      { lon: -73, lat: 40.7, date: '21 Sep 1938', windKt: 105, cat: '3' },
      { lon: -72.5, lat: 44, date: '21 Sep 1938', windKt: 65, cat: '1' },
      { lon: -75, lat: 50, date: '22 Sep 1938', windKt: 40, cat: 'ET' },
    ],
  },
  {
    id: 'storm-1944-typhoon-cobra',
    name: 'Typhoon Cobra (Halsey’s Typhoon)',
    year: 1944,
    kind: 'Typhoon',
    peak: 'Not measured at its centre; winds aboard the fleet were estimated at over 100 kt',
    track: [
      { lon: 135, lat: 10.5, date: '15 Dec 1944', cat: 'U' },
      { lon: 131, lat: 12.8, date: '16 Dec 1944', cat: 'U' },
      { lon: 128.8, lat: 14, date: '17 Dec 1944', cat: 'U' },
      { lon: 127.6, lat: 15, date: '18 Dec 1944', cat: 'U' },
      { lon: 127, lat: 17.5, date: '19 Dec 1944', cat: 'U' },
      { lon: 128.5, lat: 21, date: '20 Dec 1944', cat: 'U' },
    ],
  },
  {
    id: 'storm-1962-ash-wednesday',
    name: '1962 Ash Wednesday Nor’easter',
    year: 1962,
    kind: 'Nor’easter (extratropical storm)',
    peak: 'Gales over five high tides of a spring tide, 6–8 March',
    track: [
      { lon: -82, lat: 33, date: '5 Mar 1962', cat: 'ET' },
      { lon: -77, lat: 34.5, date: '6 Mar 1962', cat: 'ET' },
      { lon: -72.5, lat: 37, date: '7 Mar 1962', cat: 'ET' },
      { lon: -71, lat: 37.8, date: '7 Mar 1962', cat: 'ET' },
      { lon: -73.5, lat: 38, date: '8 Mar 1962', cat: 'ET' },
      { lon: -68, lat: 39.5, date: '9 Mar 1962', cat: 'ET' },
    ],
  },
  {
    id: 'storm-1975-great-lakes-gale',
    name: '1975 Great Lakes Gale of November',
    year: 1975,
    kind: 'November gale (extratropical storm)',
    peak: 'Gusts over 70 kt on Lake Superior, waves near 25 ft',
    track: [
      { lon: -100, lat: 36.5, date: '9 Nov 1975', cat: 'ET' },
      { lon: -95, lat: 40.5, date: '9 Nov 1975', cat: 'ET' },
      { lon: -91, lat: 44.5, date: '10 Nov 1975', cat: 'ET' },
      { lon: -87.6, lat: 46.5, date: '10 Nov 1975', cat: 'ET' },
      { lon: -83.5, lat: 49, date: '10 Nov 1975', cat: 'ET' },
      { lon: -80, lat: 51.5, date: '11 Nov 1975', cat: 'ET' },
    ],
  },
  {
    id: 'storm-1991-perfect-storm',
    name: '1991 “Perfect Storm” (Halloween Nor’easter)',
    year: 1991,
    kind: 'Nor’easter, briefly an unnamed hurricane',
    peak: 'Gales for days; a hurricane of about 65 kt on 1 November; a Scotian Shelf buoy recorded a wave of about 100 ft',
    track: [
      { lon: -63, lat: 44.5, date: '28 Oct 1991', cat: 'ET' },
      { lon: -62, lat: 42, date: '29 Oct 1991', cat: 'ET' },
      { lon: -65, lat: 40.5, date: '30 Oct 1991', cat: 'ET' },
      { lon: -68, lat: 39.5, date: '31 Oct 1991', cat: 'ET' },
      { lon: -68.5, lat: 38.5, date: '1 Nov 1991', windKt: 65, cat: '1' },
      { lon: -66, lat: 41.5, date: '2 Nov 1991', windKt: 45, cat: 'TS' },
      { lon: -64.5, lat: 44.5, date: '2 Nov 1991', windKt: 40, cat: 'TS' },
    ],
  },
]

const SCHEMATIC = 'Nobody plotted this storm’s centre: the line is schematic, following where ships and islands met it.'

const entry = (s: Omit<StormEntry, 'category' | 'route' | 'routeKind'>): StormEntry => ({ ...s, category: 'hurricane' })

export const STORM_ENTRIES: StormEntry[] = [
  entry({
    id: 'storm-1609-sea-venture',
    stormId: 'storm-1609-sea-venture',
    name: '1609 Sea Venture Hurricane',
    place: 'Western Atlantic, south-east of Bermuda',
    lat: 31.2,
    lon: -63.2,
    approx: true,
    date: '24 Jul 1609',
    dateWhat: 'The storm strikes the Third Supply',
    lede: 'The tempest that wrecked the Sea Venture on Bermuda and saved Jamestown.',
    facts: [
      { label: 'Ships', value: 'Nine ships of the Virginia Company’s Third Supply, bound for Jamestown' },
      { label: 'Lost', value: 'The flagship Sea Venture, run onto Bermuda’s reef; all 150 aboard reached shore' },
      { label: 'Track', value: SCHEMATIC },
    ],
    story:
      'On 24 July 1609 a hurricane scattered the Third Supply on its way to Virginia. Aboard the flagship Sea Venture the crew bailed for three days with nine feet of water in the hold, until Admiral Sir George Somers sighted Bermuda and ran her onto the reef.\n\nThe castaways built two pinnaces, Deliverance and Patience, and reached a starving Jamestown in May 1610 with food that helped save the colony. William Strachey’s account of the storm is thought to lie behind Shakespeare’s The Tempest.',
    wiki: 'Sea Venture',
  }),
  entry({
    id: 'storm-1715-treasure-fleet',
    stormId: 'storm-1715-treasure-fleet',
    name: '1715 Treasure Fleet Hurricane',
    place: 'Treasure Coast, east Florida',
    lat: 27.75,
    lon: -80.37,
    approx: true,
    date: '31 Jul 1715',
    dateWhat: 'The Plate Fleet is driven ashore',
    lede: 'A hurricane drives Spain’s homeward treasure fleet onto the Florida reefs.',
    facts: [
      { label: 'Fleet', value: 'Eleven Spanish ships of the combined Plate Fleet, out of Havana on 24 July, and the French Grifón' },
      { label: 'Lost', value: 'Every Spanish ship and about 1,000 people; only the Grifón escaped' },
      { label: 'Track', value: SCHEMATIC },
    ],
    story:
      'The fleet left Havana late in the season, loaded with silver from Mexico and Peru, and turned north up the Florida Straits. On the night of 30–31 July a hurricane drove the ships onto the reefs between Sebastian Inlet and Fort Pierce.\n\nSpanish salvors recovered much of the silver, which drew pirates to the wrecks, Henry Jennings among them. Coins still wash up on this “Treasure Coast” after storms.',
    wiki: '1715 Treasure Fleet',
  }),
  entry({
    id: 'storm-1780-great-hurricane',
    stormId: 'storm-1780-great-hurricane',
    name: 'Great Hurricane of 1780',
    place: 'Lesser Antilles, Caribbean',
    lat: 13.1,
    lon: -59.6,
    approx: true,
    date: '10 Oct 1780',
    dateWhat: 'Strikes Barbados',
    lede: 'The deadliest Atlantic hurricane on record, in the middle of a naval war.',
    facts: [
      { label: 'Deaths', value: 'About 22,000 across Barbados, St Lucia, Martinique, St Eustatius and the fleets' },
      { label: 'Fleets', value: 'British and French squadrons of the American War of Independence lost ships and thousands of sailors' },
      { label: 'Track', value: SCHEMATIC },
    ],
    story:
      'The hurricane crossed Barbados on 10 October 1780, stripping the bark from trees, then passed over St Lucia, Martinique and St Eustatius. A French convoy off Martinique lost some forty ships and about 4,000 soldiers.\n\nAdmiral Rodney’s British squadron lost ships at St Lucia and at sea. With war fleets on both sides crippled, the storm changed the balance of the Caribbean campaign.',
    wiki: 'Great Hurricane of 1780',
  }),
  entry({
    id: 'storm-1900-galveston',
    stormId: 'storm-1900-galveston',
    name: '1900 Galveston Hurricane',
    place: 'Galveston Island, Texas',
    lat: 29.3,
    lon: -94.8,
    date: '8 Sep 1900',
    dateWhat: 'Landfall at Galveston',
    lede: 'The deadliest natural disaster in United States history.',
    facts: [
      { label: 'Strength', value: 'Category 4 at landfall, about 120 kt' },
      { label: 'Storm surge', value: 'About 15 ft, over an island whose highest point was under 9 ft' },
      { label: 'Deaths', value: 'Between 6,000 and 12,000' },
    ],
    story:
      'Galveston was the richest city in Texas, built on a low barrier island. The storm crossed Cuba, strengthened in the Gulf of Mexico and came ashore on the night of 8 September 1900, when a surge of about 15 feet swept across the whole island.\n\nThe city answered by building a 17-foot seawall and raising its ground level by as much as 17 feet behind it, jacking up hundreds of buildings.',
    wiki: '1900 Galveston hurricane',
  }),
  entry({
    id: 'storm-1935-labor-day',
    stormId: 'storm-1935-labor-day',
    name: '1935 Labor Day Hurricane',
    place: 'Upper Matecumbe Key, Florida Keys',
    lat: 24.9,
    lon: -80.65,
    date: '2 Sep 1935',
    dateWhat: 'Landfall on the Florida Keys',
    lede: 'The strongest hurricane ever to strike the United States, small and savage.',
    facts: [
      { label: 'Strength', value: 'Category 5, about 160 kt, central pressure 892 mb' },
      { label: 'Deaths', value: 'About 400, including more than 250 First World War veterans building the Overseas Highway' },
      { label: 'Railway', value: 'A rescue train was swept from the rails at Islamorada; the Overseas Railroad was never rebuilt' },
    ],
    story:
      'The storm grew from a tropical storm to Category 5 in less than two days and crossed the middle Keys on the evening of Labor Day, 2 September 1935. Its 892 mb is still the lowest pressure measured at a United States landfall.\n\nA storm surge of 18 to 20 feet swept the Keys. Many of the dead were veterans in government work camps, and the rescue train sent for them was overturned. Ernest Hemingway, sailing from Key West to help, wrote an angry article asking who had murdered the vets.',
    wiki: '1935 Labor Day hurricane',
  }),
  entry({
    id: 'storm-1938-new-england',
    stormId: 'storm-1938-new-england',
    name: '1938 New England Hurricane',
    place: 'Westhampton, Long Island, New York',
    lat: 40.8,
    lon: -72.6,
    date: '21 Sep 1938',
    dateWhat: 'Landfall on Long Island',
    lede: 'The “Long Island Express” races north and strikes New England unwarned.',
    facts: [
      { label: 'Strength', value: 'Category 3 at landfall, about 105 kt; Category 5 at its peak' },
      { label: 'Forward speed', value: 'Up to about 60 mph, one of the fastest-moving hurricanes recorded' },
      { label: 'Deaths', value: 'About 700' },
    ],
    story:
      'Forecasters expected the storm to curve out to sea. Instead it ran north at express-train speed and crossed Long Island on the afternoon of 21 September 1938, near high tide, then crossed Connecticut and Rhode Island.\n\nThe surge cut new inlets through the Long Island barrier beaches, flooded downtown Providence and swept away the coast of Rhode Island. Watch Hill and Napatree Point were levelled.',
    wiki: '1938 New England hurricane',
  }),
  entry({
    id: 'storm-1944-typhoon-cobra',
    stormId: 'storm-1944-typhoon-cobra',
    name: 'Typhoon Cobra (Halsey’s Typhoon)',
    place: 'Philippine Sea, east of Luzon',
    lat: 15,
    lon: 127.6,
    approx: true,
    date: '18 Dec 1944',
    dateWhat: 'Third Fleet caught in the typhoon',
    lede: 'A typhoon sinks three US destroyers in the middle of the Pacific war.',
    facts: [
      { label: 'Fleet', value: 'Admiral William Halsey’s Third Fleet, refuelling east of the Philippines' },
      { label: 'Lost', value: 'Destroyers Hull, Monaghan and Spence capsized; about 790 men died and 146 aircraft were lost' },
      { label: 'Aftermath', value: 'A court of inquiry found Halsey had erred; the Navy set up weather stations and better typhoon warnings' },
    ],
    story:
      'On 17 December 1944 the Third Fleet was trying to refuel at sea when the weather worsened. Forecasts placed the storm far from its true position, and the fleet steered into its path.\n\nOn 18 December three destroyers, light on fuel and top-heavy, rolled over and sank. The disaster led the Navy to set up the weather centre on Guam that became the Joint Typhoon Warning Center. Herman Wouk drew on it for The Caine Mutiny.',
    wiki: 'Typhoon Cobra',
  }),
  entry({
    id: 'storm-1962-ash-wednesday',
    stormId: 'storm-1962-ash-wednesday',
    name: '1962 Ash Wednesday Nor’easter',
    place: 'Mid-Atlantic coast, off Delaware Bay',
    lat: 37.8,
    lon: -71.5,
    approx: true,
    date: '7 Mar 1962',
    dateWhat: 'The storm stalls off the coast',
    lede: 'A nor’easter stalls for five high tides and reshapes the Atlantic coast.',
    facts: [
      { label: 'Kind', value: 'An extratropical storm, blocked by high pressure to the north' },
      { label: 'Tides', value: 'Its gales coincided with a spring tide, piling water on the coast through five high tides' },
      { label: 'Damage', value: 'From North Carolina to New York; about 40 deaths and thousands of homes lost' },
    ],
    story:
      'Over Ash Wednesday, 7 March 1962, a deep low stalled off the Mid-Atlantic coast, held in place by high pressure to the north. Its north-east gales blew across hundreds of miles of sea for three days while the tides ran high at new Moon.\n\nBarrier islands from the Outer Banks to Long Island were overwashed and cut through. The storm changed how the United States builds on its coast.',
    wiki: 'Ash Wednesday Storm of 1962',
  }),
  entry({
    id: 'storm-1975-great-lakes-gale',
    stormId: 'storm-1975-great-lakes-gale',
    name: '1975 Great Lakes Gale of November',
    place: 'Lake Superior',
    lat: 47.1,
    lon: -86.6,
    approx: true,
    date: '10 Nov 1975',
    dateWhat: 'The gale crosses Lake Superior',
    lede: 'The “gales of November” storm that sank the Edmund Fitzgerald.',
    facts: [
      { label: 'Kind', value: 'A deep extratropical low that crossed the upper Great Lakes' },
      { label: 'On the lake', value: 'Gusts over 70 kt and waves near 25 ft on eastern Lake Superior' },
      { label: 'Lost', value: 'The ore carrier Edmund Fitzgerald, with all 29 crew, about 17 miles from Whitefish Bay' },
    ],
    story:
      'The low formed over the southern Plains on 9 November 1975 and tracked north-east across Wisconsin and Upper Michigan. On Lake Superior the wind swung round to the north-west and built huge seas down the long fetch of the lake.\n\nThe Edmund Fitzgerald, running for shelter behind Whitefish Point with the Arthur M. Anderson behind her, vanished from radar on the evening of 10 November. Gordon Lightfoot’s song made the storm famous.',
    wiki: 'SS Edmund Fitzgerald',
  }),
  entry({
    id: 'storm-1991-perfect-storm',
    stormId: 'storm-1991-perfect-storm',
    name: '1991 “Perfect Storm”',
    place: 'North Atlantic, off Nova Scotia and New England',
    lat: 42,
    lon: -62,
    approx: true,
    date: '30 Oct 1991',
    dateWhat: 'The Halloween Nor’easter at its height',
    lede: 'A nor’easter feeds on the remains of Hurricane Grace and swallows the Andrea Gail.',
    facts: [
      { label: 'Kind', value: 'A nor’easter that absorbed Hurricane Grace, later becoming an unnamed hurricane' },
      { label: 'Seas', value: 'A wave of about 100 ft was recorded by a buoy on the Scotian Shelf' },
      { label: 'Lost', value: 'The Gloucester swordfishing boat Andrea Gail and her six crew, near Sable Island' },
    ],
    story:
      'A cold front, a high over Canada and the remains of Hurricane Grace met off Nova Scotia at the end of October 1991. A National Weather Service forecaster called it the perfect situation for a storm, and Sebastian Junger’s book gave it its name.\n\nThe storm moved backwards, west towards New England, battering the coast from Maine to the Carolinas at Halloween. Out on the Grand Banks the Andrea Gail sent her last radio call on 28 October.',
    wiki: '1991 Perfect Storm',
  }),
]

export const findStorm = (id: string) => HISTORIC_STORMS.find((s) => s.id === id)
export const stormOf = (entryId: string) => {
  const e = STORM_ENTRIES.find((x) => x.id === entryId)
  return e ? findStorm(e.stormId) : undefined
}

/** Whether a storm has happened by the Era Slider's year (always, with the slider off). */
export const stormInEra = (s: HistoricStorm, on: boolean, year: number) => !on || s.year <= year

/** The track as [lon, lat] pairs. */
export const stormPath = (s: HistoricStorm): [number, number][] => s.track.map((f) => [f.lon, f.lat])

/** Highest category reached, for the reading's readout. */
export function peakCategory(s: HistoricStorm): StormCategory {
  const order: StormCategory[] = ['U', 'ET', 'TS', '1', '2', '3', '4', '5']
  return s.track.reduce<StormCategory>((best, f) => (order.indexOf(f.cat) > order.indexOf(best) ? f.cat : best), s.track[0].cat)
}
