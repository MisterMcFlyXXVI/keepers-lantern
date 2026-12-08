import type { MaritimePoi } from '../places/maritimeLandmarks'
import type { UncertaintyPolygon } from '../places/wonders'

/**
 * Historic Aviation Crossings: six pioneering transoceanic and polar flights,
 * 1919–1937, drawn by components/AviationLayer.tsx as dashed silver-gold
 * great-circle arcs with airfield and waypoint pins.
 *
 * Each named airfield or waypoint is an entry of the curated atlas (category
 * `aviation`), so search, Spatial Crossovers, Saved Treasures, Surprise Me, On
 * This Day and the sky on the event date all reach it. Bare [lon, lat] pairs in
 * a flight's `path` are unnumbered course points (other refuelling stops or
 * places flown over) that keep the line on the route actually flown.
 *
 * Legs are drawn as great circles between consecutive points, the shortest
 * path a navigator would plan, and their longitudes are unwrapped so a flight
 * across the Pacific never jumps across the map at ±180°. Positions of points
 * flown over at sea or in cloud are approximate and say so.
 */

export interface AviationFlight {
  id: string
  name: string
  aircraft: string
  crew: string
  /** As written: "20–21 May 1927". */
  span: string
  /** First and last year, for the Historic Era Slider. */
  years: [number, number]
  summary: string
  /** Stop ids and bare [lon, lat] course points, in the order flown. */
  path: (string | [number, number])[]
  /** The stop from which the rest of the path is the intended course, never completed. */
  lostAfter?: string
  /** Dotted, hatched zones where the flight's end is uncertain. */
  zones?: UncertaintyPolygon[]
}

export interface AviationStop extends MaritimePoi {
  category: 'aviation'
  flightId: string
}

/** A closed elliptical ring about a centre, radii in kilometres. */
function ellipse(lon: number, lat: number, rxKm: number, ryKm: number, steps = 48): [number, number][][] {
  const dLat = ryKm / 111.32
  const dLon = rxKm / (111.32 * Math.cos((lat * Math.PI) / 180))
  const ring: [number, number][] = []
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * 2 * Math.PI
    ring.push([+(lon + dLon * Math.cos(a)).toFixed(5), +(lat + dLat * Math.sin(a)).toFixed(5)])
  }
  ring.push(ring[0])
  return [ring]
}

export const AVIATION_FLIGHTS: AviationFlight[] = [
  {
    id: 'alcock-brown-1919',
    name: 'Alcock & Brown: First Non-Stop Transatlantic Flight',
    aircraft: 'Vickers Vimy IV, a converted First World War bomber with two Rolls-Royce Eagle engines',
    crew: 'Capt. John Alcock (pilot) and Lt. Arthur Whitten Brown (navigator)',
    span: '14–15 June 1919',
    years: [1919, 1919],
    summary:
      'The first aeroplane to cross the Atlantic without stopping flew from Newfoundland to Ireland in just under 16 hours, through fog, sleet and darkness. Brown navigated by sextant whenever the clouds parted, and Alcock fought an aircraft that iced up and once fell into a spin close to the sea.',
    path: ['ab-lesters-field', 'ab-derrygimlagh'],
  },
  {
    id: 'norge-1926',
    name: 'Amundsen, Ellsworth & Nobile: the Airship Norge across the Pole',
    aircraft: 'Airship Norge (N-1), a semi-rigid Italian airship of about 19,000 m³',
    crew: 'Roald Amundsen, Lincoln Ellsworth and designer-pilot Umberto Nobile, with 13 others and Nobile’s dog Titina',
    span: '11–14 May 1926',
    years: [1926, 1926],
    summary:
      'The first undisputed flight to the North Pole, and the first crossing of the Arctic Ocean by air. The Norge flew from Svalbard over the Pole and on across the unknown ice to Alaska, proving there was no land in the heart of the Arctic basin. The crew dropped Norwegian, American and Italian flags on the Pole.',
    path: ['norge-ny-alesund', 'norge-north-pole', [-156.79, 71.29], 'norge-teller'],
  },
  {
    id: 'lindbergh-1927',
    name: 'Lindbergh: the Spirit of St. Louis Solo Transatlantic Flight',
    aircraft: 'Ryan NYP “Spirit of St. Louis”, a single-engine monoplane with a Wright Whirlwind J-5C',
    crew: 'Charles A. Lindbergh, alone',
    span: '20–21 May 1927',
    years: [1927, 1927],
    summary:
      'Lindbergh flew alone and non-stop from New York to Paris in 33½ hours, winning the $25,000 Orteig Prize. The extra fuel tank in front of the cockpit blocked his forward view, so he looked out through a periscope and the side windows. He navigated by compass, clock and dead reckoning, and fought off sleep for most of the second day.',
    path: ['lindbergh-roosevelt-field', 'lindbergh-cape-cod', 'lindbergh-nova-scotia', 'lindbergh-st-johns', 'lindbergh-dingle-bay', 'lindbergh-le-bourget'],
  },
  {
    id: 'graf-zeppelin-1929',
    name: 'LZ 127 Graf Zeppelin: Round-the-World Flight',
    aircraft: 'LZ 127 Graf Zeppelin, a rigid airship 236.6 m long',
    crew: 'Dr. Hugo Eckener (commander), about 40 crew and some 20 passengers, among them the journalist Lady Grace Drummond-Hay',
    span: '8–29 August 1929',
    years: [1929, 1929],
    summary:
      'Paid for largely by the newspaper owner William Randolph Hearst, the Graf Zeppelin circled the world from Lakehurst back to Lakehurst in 21 days with only three stops on the way. The longest leg, Friedrichshafen to Tokyo, crossed Siberia non-stop over taiga that had hardly been mapped. The Pacific crossing to California was the first ever made by air without a stop.',
    path: [
      'zeppelin-lakehurst',
      'zeppelin-friedrichshafen',
      [13.4, 52.52],
      [39.89, 59.22],
      'zeppelin-siberia',
      [143.24, 59.36],
      'zeppelin-kasumigaura',
      'zeppelin-san-francisco',
      'zeppelin-los-angeles',
      [-106.49, 31.76],
      [-94.58, 39.1],
      [-87.63, 41.88],
      'zeppelin-lakehurst-return',
    ],
  },
  {
    id: 'china-clipper-1935',
    name: 'Pan Am China Clipper: Inaugural Transpacific Air Mail',
    aircraft: 'Martin M-130 flying boat “China Clipper” (NC14716)',
    crew: 'Capt. Edwin C. Musick, navigator Fred Noonan and five other crew',
    span: '22–29 November 1935',
    years: [1935, 1935],
    summary:
      'The first scheduled air mail across the Pacific. The China Clipper island-hopped from San Francisco Bay to Manila by way of Pan Am’s new bases on Hawaiʻi, Midway, Wake and Guam, built on atolls that had barely seen visitors. Some 110,000 letters were aboard. Fred Noonan, who navigated this flight, would be lost with Amelia Earhart less than two years later.',
    path: ['clipper-alameda', 'clipper-honolulu', 'clipper-midway', 'clipper-wake', 'clipper-guam', 'clipper-manila'],
  },
  {
    id: 'earhart-1937',
    name: 'Amelia Earhart: the 1937 Equatorial World Flight Attempt',
    aircraft: 'Lockheed Model 10-E Electra (NR16020)',
    crew: 'Amelia Earhart (pilot) and Fred Noonan (navigator)',
    span: '1 June – 2 July 1937',
    years: [1937, 1937],
    summary:
      'Earhart set out to fly around the world close to the Equator, the longest way round. She and Noonan flew eastward from Miami through South America, Africa, India and the East Indies, about 35,000 km in all. On 2 July 1937 they left Lae, New Guinea, for the speck of Howland Island, 4,100 km away across the Pacific, and never arrived. The last leg is drawn as the intended course, dotted.',
    path: [
      'earhart-oakland',
      'earhart-miami',
      [-66.1, 18.46],
      [-63.1, 10.11],
      [-55.19, 5.45],
      [-38.53, -3.78],
      'earhart-natal',
      [-16.46, 16.05],
      'earhart-dakar',
      [-0.04, 16.27],
      [15.03, 12.13],
      [25.35, 13.63],
      'earhart-khartoum',
      [39.45, 15.61],
      [42.73, 13.0],
      'earhart-karachi',
      'earhart-calcutta',
      [92.87, 20.13],
      [96.13, 16.9],
      [100.6, 13.91],
      [103.87, 1.31],
      [107.58, -6.9],
      [112.75, -7.25],
      [123.6, -10.17],
      'earhart-darwin',
      'earhart-lae',
      'earhart-howland',
    ],
    lostAfter: 'earhart-lae',
    zones: [
      {
        label: 'Howland Island search zone',
        note: 'Earhart’s last clear message, at 08:43 local time, gave a line of position, “157 337”, running north and south through where she believed Howland lay. The US Navy and Coast Guard searched the sea around it for more than two weeks.',
        coordinates: ellipse(-176.617, 0.807, 170, 210),
      },
      {
        label: 'Nikumaroro (Gardner Island) hypothesis',
        note: 'Running south-east down that line of position leads to Gardner Island, now Nikumaroro, about 650 km away. The TIGHAR group argues the Electra landed on its reef; bones found there in 1940 and later artefacts are debated, and nothing has been proved.',
        coordinates: ellipse(-174.517, -4.67, 60, 60),
      },
    ],
  },
]

const stop = (s: Omit<AviationStop, 'category'>): AviationStop => ({ ...s, category: 'aviation' })

export const AVIATION_STOPS: AviationStop[] = [
  // --- Alcock & Brown, 1919 ---------------------------------------------------------
  stop({
    id: 'ab-lesters-field',
    flightId: 'alcock-brown-1919',
    name: 'Lester’s Field, St. John’s',
    place: 'St. John’s, Newfoundland',
    lat: 47.556,
    lon: -52.745,
    approx: true,
    date: '14 Jun 1919',
    dateWhat: 'Take-off for Ireland',
    lede: 'A rough meadow from which an overloaded bomber lifted off for Ireland.',
    facts: [
      { label: 'Take-off', value: 'About 1:45 pm local time, 14 June 1919, after waiting days for the wind' },
      { label: 'Load', value: 'About 3,900 litres of fuel; the Vimy barely cleared the trees' },
      { label: 'Prize', value: 'The Daily Mail’s £10,000 for the first non-stop Atlantic flight' },
    ],
    story:
      'Several teams had gathered in Newfoundland in the spring of 1919 to race for the Daily Mail prize. Alcock and Brown’s Vickers Vimy arrived late, in crates, and was assembled in a field on the edge of St. John’s.\n\nThey took off into a strong westerly wind that would help them on their way. Within hours they were flying blind in fog, and the radio had failed.',
    wiki: 'Transatlantic flight of Alcock and Brown',
  }),
  stop({
    id: 'ab-derrygimlagh',
    flightId: 'alcock-brown-1919',
    name: 'Derrygimlagh Bog, Clifden',
    place: 'Near Clifden, Connemara, Ireland',
    lat: 53.455,
    lon: -10.025,
    approx: true,
    date: '15 Jun 1919',
    dateWhat: 'Landing after 15 h 57 min',
    lede: 'Where the first non-stop transatlantic flight ended nose-down in a bog.',
    facts: [
      { label: 'Landing', value: 'About 8:40 am local time, 15 June 1919' },
      { label: 'Flight', value: 'About 3,040 km in 15 hours 57 minutes' },
      { label: 'Nearby', value: 'Marconi’s transatlantic wireless station, whose staff ran out to meet them' },
    ],
    story:
      'Brown had navigated by sextant sights of the Moon, Polaris and Vega taken through gaps in the cloud. At times ice clogged the engine intakes and, by his own account, he climbed out onto the wings to clear it, a story later doubted by some.\n\nIn the morning they crossed the Irish coast near Clifden. Alcock chose what looked like a green field, but it was a bog, and the Vimy tipped onto its nose. Neither man was hurt. Both were knighted within the week.',
    wiki: 'Transatlantic flight of Alcock and Brown',
  }),

  // --- Norge, 1926 ---------------------------------------------------------------------
  stop({
    id: 'norge-ny-alesund',
    flightId: 'norge-1926',
    name: 'Ny-Ålesund, Kings Bay',
    place: 'Spitsbergen, Svalbard',
    lat: 78.925,
    lon: 11.93,
    date: '11 May 1926',
    dateWhat: 'Norge leaves her mooring mast',
    lede: 'A mining settlement at almost 79° N, the jumping-off point for the Pole.',
    facts: [
      { label: 'Mast', value: 'The airship mast built for the Norge still stands' },
      { label: 'Rival', value: 'Richard Byrd took off from here on 9 May 1926, claiming the Pole by aeroplane' },
      { label: 'Later', value: 'Nobile’s airship Italia left from here in 1928 and crashed on the ice' },
    ],
    story:
      'The Norge had flown north from Rome by way of Britain, Norway and Russia to reach the mooring mast at Kings Bay. Two days before she left, Richard Byrd and Floyd Bennett flew out in a Fokker and returned claiming to have reached the Pole, a claim long doubted.\n\nThe Norge cast off on the morning of 11 May with 16 men aboard.',
    wiki: 'Ny-Ålesund',
  }),
  stop({
    id: 'norge-north-pole',
    flightId: 'norge-1926',
    name: 'Geographic North Pole',
    place: 'Arctic Ocean, 90° N',
    lat: 90,
    lon: 0,
    date: '12 May 1926',
    dateWhat: 'Flags dropped on the Pole',
    lede: 'The first undisputed arrival at the North Pole.',
    facts: [
      { label: 'Reached', value: 'In the early hours of 12 May 1926 (GMT)' },
      { label: 'Flags', value: 'Norwegian, American and Italian flags dropped onto the ice' },
      { label: 'Fixed by', value: 'Sun sights with a sextant; at the Pole every direction is south' },
    ],
    story:
      'The Norge circled low over the Pole while the three flags were dropped. Peary’s 1909 claim and Byrd’s of three days earlier are both disputed, so the men of the Norge were very likely the first people to see the Pole for certain.\n\nAt the Pole the Sun stays at almost the same height all day, so the navigators had to judge the moment carefully. Open the sky on the event date to see the Sun circling the horizon.',
    wiki: 'Norge (airship)',
  }),
  stop({
    id: 'norge-teller',
    flightId: 'norge-1926',
    name: 'Teller, Alaska',
    place: 'Seward Peninsula, Alaska',
    lat: 65.264,
    lon: -166.361,
    date: '14 May 1926',
    dateWhat: 'Landing in Alaska',
    lede: 'A small village where the first flight across the Arctic came down.',
    facts: [
      { label: 'Flight', value: 'More than 5,000 km from Svalbard in about 70 hours' },
      { label: 'Over', value: 'Point Barrow, the northern tip of Alaska, on 13 May' },
      { label: 'End', value: 'The airship was deflated and taken apart here' },
    ],
    story:
      'After the Pole the Norge flew on over ice no one had seen. Fog and ice on the envelope and propellers made the last day hard, and Nome was out of reach. Nobile brought the airship down at Teller, where villagers helped hold her.\n\nThe flight ended in a bitter quarrel between Amundsen and Nobile over who deserved the credit.',
    wiki: 'Teller, Alaska',
  }),

  // --- Lindbergh, 1927 -----------------------------------------------------------------
  stop({
    id: 'lindbergh-roosevelt-field',
    flightId: 'lindbergh-1927',
    name: 'Roosevelt Field',
    place: 'Garden City, Long Island, New York',
    lat: 40.738,
    lon: -73.61,
    approx: true,
    date: '20 May 1927',
    dateWhat: 'Take-off for Paris',
    lede: 'A muddy runway where an overloaded monoplane just cleared the telephone wires.',
    facts: [
      { label: 'Take-off', value: '7:52 am local time, 20 May 1927' },
      { label: 'Fuel', value: '450 US gallons, more than the plane had ever lifted' },
      { label: 'Today', value: 'A shopping centre stands on the old airfield' },
    ],
    story:
      'Rain had softened the field, and the Spirit of St. Louis bounced down the runway before staggering into the air. Lindbergh had slept little the night before.\n\nHe carried no radio and no parachute, to save weight, and a few sandwiches.',
    wiki: 'Spirit of St. Louis',
  }),
  stop({
    id: 'lindbergh-cape-cod',
    flightId: 'lindbergh-1927',
    name: 'Over Cape Cod',
    place: 'Massachusetts',
    lat: 41.9,
    lon: -70.0,
    approx: true,
    date: '20 May 1927',
    dateWhat: 'Out over the sea',
    lede: 'The last of New England before 400 km of open water to Nova Scotia.',
    facts: [
      { label: 'Course', value: 'A great circle to Paris, changed every 100 miles by compass' },
      { label: 'Position', value: 'Approximate: where he crossed the Cape is not recorded exactly' },
    ],
    story:
      'Lindbergh had planned his route by great circle, the shortest path across the curve of the Earth, and broke it into legs with a new compass course for each. Cape Cod was his departure point from the American coast.',
    wiki: 'Charles Lindbergh',
  }),
  stop({
    id: 'lindbergh-nova-scotia',
    flightId: 'lindbergh-1927',
    name: 'Over Nova Scotia',
    place: 'Nova Scotia, Canada',
    lat: 44.6,
    lon: -65.0,
    approx: true,
    date: '20 May 1927',
    dateWhat: 'Landfall in Canada',
    lede: 'Landfall after the first sea crossing, only a few kilometres off course.',
    facts: [
      { label: 'Weather', value: 'Rising turbulence and showers over the land' },
      { label: 'Position', value: 'Approximate' },
    ],
    story:
      'Lindbergh struck the coast of Nova Scotia close to where he had aimed, a good sign for his dead reckoning. He then flew on over the peninsula and Cape Breton toward Newfoundland.',
    wiki: 'Spirit of St. Louis',
  }),
  stop({
    id: 'lindbergh-st-johns',
    flightId: 'lindbergh-1927',
    name: 'Over St. John’s',
    place: 'Newfoundland',
    lat: 47.56,
    lon: -52.71,
    date: '20 May 1927',
    dateWhat: 'Last land before the Atlantic',
    lede: 'He flew low over the town so he would be reported as he left North America.',
    facts: [
      { label: 'Time', value: 'Early evening, about 11 hours into the flight' },
      { label: 'Ahead', value: 'About 3,200 km of ocean, mostly at night and in fog' },
    ],
    story:
      'Lindbergh flew low over the harbour of St. John’s in the evening light so that someone would see him go. Ahead lay the night over the Atlantic, fog, and ice forming on the wings until he climbed or dodged around the clouds.',
    wiki: 'St. John’s, Newfoundland and Labrador',
  }),
  stop({
    id: 'lindbergh-dingle-bay',
    primaryQuote: { text: 'Which way is Ireland?', attribution: 'Charles Lindbergh, shouting down to a fishing boat as he neared the coast, as he told it in We', year: '1927' },
    flightId: 'lindbergh-1927',
    name: 'Dingle Bay',
    place: 'County Kerry, Ireland',
    lat: 52.08,
    lon: -10.1,
    approx: true,
    date: '21 May 1927',
    dateWhat: 'Landfall in Ireland',
    lede: 'He reached Ireland only a few miles from where he had aimed.',
    facts: [
      { label: 'Error', value: 'Only about 5 km off his planned course after some 3,000 km of sea' },
      { label: 'Earlier', value: 'He had swooped low over fishing boats and shouted to ask the way to Ireland' },
    ],
    story:
      'After a night with almost no sight of the sea, Lindbergh saw fishing boats and then a rocky coast. Checking his chart, he found he was over Dingle Bay, almost exactly where he had meant to be, and a couple of hours ahead of schedule.',
    wiki: 'Dingle Bay',
  }),
  stop({
    id: 'lindbergh-le-bourget',
    flightId: 'lindbergh-1927',
    name: 'Le Bourget Field',
    place: 'Paris, France',
    lat: 48.969,
    lon: 2.441,
    date: '21 May 1927',
    dateWhat: 'Landing in Paris',
    lede: 'Some 150,000 people rushed the field when the Spirit of St. Louis landed.',
    facts: [
      { label: 'Landing', value: '10:22 pm local time, 21 May 1927' },
      { label: 'Flight', value: '33 hours 30 minutes, about 5,800 km' },
      { label: 'Today', value: 'The Musée de l’Air et de l’Espace is on the field' },
    ],
    story:
      'Lindbergh did not know whether anyone would be waiting. A huge crowd broke through the barriers and carried him from the cockpit, while souvenir hunters tore at the fabric of the plane.\n\nHe became the most famous man in the world overnight, and the flight set off a boom in American aviation.',
    wiki: 'Paris–Le Bourget Airport',
  }),

  // --- Graf Zeppelin, 1929 --------------------------------------------------------------
  stop({
    id: 'zeppelin-lakehurst',
    flightId: 'graf-zeppelin-1929',
    name: 'Lakehurst Naval Air Station',
    place: 'Lakehurst, New Jersey',
    lat: 40.03,
    lon: -74.35,
    date: '8 Aug 1929',
    dateWhat: 'The world flight begins',
    lede: 'America’s airship base, where the round-the-world flight began and ended.',
    facts: [
      { label: 'Start', value: 'The official world flight left Lakehurst on 8 August 1929' },
      { label: 'Hangar', value: 'Hangar No. 1, built for the Navy’s rigid airships, still stands' },
      { label: 'Later', value: 'The Hindenburg burned here on 6 May 1937' },
    ],
    story:
      'Because Hearst paid most of the costs, the official start and finish were set at Lakehurst, though the airship was German. She left in the night with 61 people aboard, bound first for her home port of Friedrichshafen.',
    wiki: 'Naval Air Engineering Station Lakehurst',
  }),
  stop({
    id: 'zeppelin-friedrichshafen',
    flightId: 'graf-zeppelin-1929',
    name: 'Friedrichshafen',
    place: 'Lake Constance, Germany',
    lat: 47.67,
    lon: 9.51,
    date: '15 Aug 1929',
    dateWhat: 'Departs for Tokyo',
    lede: 'The Zeppelin company’s home, on the shore of Lake Constance.',
    facts: [
      { label: 'Arrived', value: '10 August 1929, after crossing the Atlantic' },
      { label: 'Left', value: '15 August 1929, for Tokyo non-stop' },
      { label: 'Museum', value: 'The Zeppelin Museum is in the old harbour station' },
    ],
    story:
      'Count Ferdinand von Zeppelin flew his first airship over Lake Constance in 1900, and the company built its great ships here. After five days for fuel and fresh gas, the Graf Zeppelin set out east over Berlin and into Russia on the longest leg of the voyage.',
    wiki: 'Friedrichshafen',
  }),
  stop({
    id: 'zeppelin-siberia',
    flightId: 'graf-zeppelin-1929',
    name: 'Over the Siberian taiga, near Yakutsk',
    place: 'Sakha (Yakutia), Siberia',
    lat: 62.03,
    lon: 129.73,
    approx: true,
    date: 'Aug 1929',
    dateWhat: 'Crossing Siberia non-stop',
    lede: 'Days over forest and swamp with no place to land.',
    facts: [
      { label: 'Leg', value: 'Friedrichshafen to Tokyo, about 11,000 km in some 101 hours' },
      { label: 'Maps', value: 'Parts of the route were blank on the charts the crew carried' },
      { label: 'Position', value: 'Approximate: the airship’s track across Siberia is shown schematically' },
    ],
    story:
      'The Soviet government asked Eckener to fly over Moscow, but he chose a more northern line across the Urals and the taiga to save time and keep out of storms. For days the passengers looked down on endless forest and rivers with hardly a settlement.\n\nIn eastern Siberia the crew had to climb over the Stanovoy range, where some peaks were higher than the charts showed.',
    wiki: 'LZ 127 Graf Zeppelin',
  }),
  stop({
    id: 'zeppelin-kasumigaura',
    flightId: 'graf-zeppelin-1929',
    name: 'Kasumigaura Naval Air Station',
    place: 'Near Tokyo, Japan',
    lat: 36.03,
    lon: 140.2,
    approx: true,
    date: '19 Aug 1929',
    dateWhat: 'Landing in Japan',
    lede: 'Huge crowds met the airship at the Imperial Navy’s air station.',
    facts: [
      { label: 'Hangar', value: 'A German airship shed, taken as war reparations, re-erected for the Navy' },
      { label: 'Stay', value: '19–23 August 1929' },
    ],
    story:
      'The Graf Zeppelin arrived over Tokyo in the evening and landed at Kasumigaura, where hundreds of thousands are said to have come to see her. The crew were feted for days.\n\nOn leaving, the ship was damaged against the ground, and repairs delayed the Pacific crossing.',
    wiki: 'LZ 127 Graf Zeppelin',
  }),
  stop({
    id: 'zeppelin-san-francisco',
    flightId: 'graf-zeppelin-1929',
    name: 'Over the Golden Gate',
    place: 'San Francisco, California',
    lat: 37.81,
    lon: -122.48,
    date: '25 Aug 1929',
    dateWhat: 'First non-stop Pacific crossing by air',
    lede: 'The airship crossed the American coast at sunset over the Golden Gate.',
    facts: [
      { label: 'Leg', value: 'Tokyo to Los Angeles, about 9,600 km, the first non-stop flight across the Pacific' },
      { label: 'Note', value: 'The Golden Gate Bridge was not yet built; work began in 1933' },
    ],
    story:
      'Eckener timed the arrival so the airship would come in over the Golden Gate in the evening sun. She cruised over San Francisco and turned south down the coast for Los Angeles.',
    wiki: 'Golden Gate',
  }),
  stop({
    id: 'zeppelin-los-angeles',
    flightId: 'graf-zeppelin-1929',
    name: 'Mines Field, Los Angeles',
    place: 'Los Angeles, California',
    lat: 33.94,
    lon: -118.4,
    approx: true,
    date: '26 Aug 1929',
    dateWhat: 'Landing in California',
    lede: 'A dangerous take-off over power lines, then on across America.',
    facts: [
      { label: 'Today', value: 'Los Angeles International Airport (LAX) stands on Mines Field' },
      { label: 'Departure', value: 'Overheated air made the ship so heavy that she barely cleared high-tension wires' },
    ],
    story:
      'The landing at Mines Field went well, but the hot air and a layer of warm air above made the take-off perilous. Eckener had to drop the ship’s tail to clear power lines at the field’s edge.\n\nShe then flew east over Arizona, Texas, Kansas City and Chicago.',
    wiki: 'Los Angeles International Airport',
  }),
  stop({
    id: 'zeppelin-lakehurst-return',
    flightId: 'graf-zeppelin-1929',
    name: 'Lakehurst: the circle closed',
    place: 'Lakehurst, New Jersey',
    lat: 40.03,
    lon: -74.35,
    date: '29 Aug 1929',
    dateWhat: 'Back at Lakehurst',
    lede: 'Around the world in 21 days.',
    facts: [
      { label: 'Elapsed', value: '21 days, 5 hours and 31 minutes from Lakehurst to Lakehurst' },
      { label: 'Distance', value: 'About 49,000 km' },
    ],
    story:
      'The Graf Zeppelin came home to Lakehurst on 29 August 1929, having circled the globe with only three stops between. It was the first round-the-world flight carrying passengers.\n\nThe ship went on to fly a regular service to South America until 1937.',
    wiki: 'LZ 127 Graf Zeppelin',
  }),

  // --- China Clipper, 1935 --------------------------------------------------------------
  stop({
    id: 'clipper-alameda',
    flightId: 'china-clipper-1935',
    name: 'Alameda Airport',
    place: 'San Francisco Bay, California',
    lat: 37.78,
    lon: -122.31,
    approx: true,
    date: '22 Nov 1935',
    dateWhat: 'Take-off for Manila',
    lede: 'The flying boat lifted off the bay before a crowd of some 25,000.',
    facts: [
      { label: 'Departure', value: 'Afternoon of 22 November 1935, broadcast live on radio' },
      { label: 'Mail', value: 'About 110,000 letters' },
      { label: 'Bay Bridge', value: 'The Clipper flew under the cables of the unfinished bridge' },
    ],
    story:
      'Pan American had spent months building bases on Pacific islands. When the China Clipper took off, the Postmaster General read a message from President Roosevelt, and Captain Musick lifted the heavy flying boat off the water. Too low to clear the cables of the half-built San Francisco–Oakland Bay Bridge, he flew under them.',
    wiki: 'China Clipper',
  }),
  stop({
    id: 'clipper-honolulu',
    flightId: 'china-clipper-1935',
    name: 'Pearl City, Honolulu',
    place: 'Pearl Harbor, Oʻahu, Hawaiʻi',
    lat: 21.39,
    lon: -157.97,
    approx: true,
    date: 'Nov 1935',
    dateWhat: 'First stop',
    lede: 'After about 21 hours over open sea, the first island.',
    facts: [
      { label: 'Leg', value: 'About 3,850 km, the longest of the route' },
      { label: 'Base', value: 'Pan Am’s marine terminal on the Pearl City peninsula' },
    ],
    story:
      'The leg to Hawaiʻi was the hardest, flown through the night with Noonan taking star sights. The Clipper landed in Pearl Harbor the next morning, on 23 November.',
    wiki: 'Pearl Harbor',
  }),
  stop({
    id: 'clipper-midway',
    flightId: 'china-clipper-1935',
    name: 'Midway Atoll',
    place: 'North Pacific',
    lat: 28.21,
    lon: -177.37,
    date: 'Nov 1935',
    dateWhat: 'Refuelling stop',
    lede: 'Gooney birds and a cable station, and now a Pan Am hotel.',
    facts: [
      { label: 'Base', value: 'Pan Am built a base and hotel on Sand Island in 1935' },
      { label: 'Earlier', value: 'The Commercial Pacific Cable station had been here since 1903' },
    ],
    story:
      'Midway had been a coaling station and a cable relay before Pan Am arrived with a shipload of building materials. The atoll later gave its name to the decisive battle of June 1942.',
    wiki: 'Midway Atoll',
  }),
  stop({
    id: 'clipper-wake',
    flightId: 'china-clipper-1935',
    name: 'Wake Island',
    place: 'North Pacific',
    lat: 19.29,
    lon: 166.63,
    approx: true,
    date: 'Nov 1935',
    dateWhat: 'Refuelling stop',
    lede: 'A tiny atoll made into an airport across the date line.',
    facts: [
      { label: 'Base', value: 'On Peale Island; even the soil for its gardens was shipped in' },
      { label: 'Date line', value: 'Crossing the 180th meridian, the crew lost a day' },
    ],
    story:
      'Wake had no fresh water and no people when Pan Am landed its construction crew in 1935. The company built a hotel, a radio station and a lagoon landing area for the flying boats. The Clipper crossed the international date line on the way, skipping a day of the calendar.',
    wiki: 'Wake Island',
  }),
  stop({
    id: 'clipper-guam',
    flightId: 'china-clipper-1935',
    name: 'Apra Harbor, Guam',
    place: 'Guam, Mariana Islands',
    lat: 13.43,
    lon: 144.65,
    approx: true,
    date: 'Nov 1935',
    dateWhat: 'Refuelling stop',
    lede: 'The last island before the Philippines.',
    facts: [
      { label: 'Base', value: 'Pan Am’s station at Sumay, beside the harbour' },
    ],
    story:
      'Guam, an American possession since 1898, was the final stepping-stone. The Clipper refuelled at Sumay before the last leg to Manila.',
    wiki: 'Apra Harbor',
  }),
  stop({
    id: 'clipper-manila',
    flightId: 'china-clipper-1935',
    name: 'Manila Bay',
    place: 'Manila, Philippines',
    lat: 14.59,
    lon: 120.97,
    approx: true,
    date: '29 Nov 1935',
    dateWhat: 'Arrival in Manila',
    lede: 'About 13,000 km and some 60 hours of flying from San Francisco.',
    facts: [
      { label: 'Welcome', value: 'A vast crowd on the waterfront and a reception by the Philippine government' },
      { label: 'Later', value: 'Passenger service across the Pacific began in October 1936' },
    ],
    story:
      'The China Clipper landed on Manila Bay to a huge welcome. A trip that took weeks by steamer now took days, and air mail across the Pacific became routine. Musick himself was killed in 1938 when another Clipper exploded near Samoa.',
    wiki: 'China Clipper',
  }),

  // --- Earhart, 1937 ----------------------------------------------------------------------
  stop({
    id: 'earhart-oakland',
    flightId: 'earhart-1937',
    name: 'Oakland Municipal Airport',
    place: 'Oakland, California',
    lat: 37.72,
    lon: -122.22,
    approx: true,
    date: '21 May 1937',
    dateWhat: 'Leaves Oakland for Miami',
    lede: 'Where both of Earhart’s world flight attempts began.',
    facts: [
      { label: 'First attempt', value: 'Westbound in March 1937; the Electra crashed on take-off in Hawaiʻi' },
      { label: 'Second attempt', value: 'Eastbound, to fly with the season’s weather' },
    ],
    story:
      'After the March crash in Honolulu, the Electra was rebuilt and Earhart reversed the plan: she would fly east, so the hardest Pacific legs would come last. She flew quietly from Oakland to Miami in late May to test the plane.',
    wiki: 'Amelia Earhart',
  }),
  stop({
    id: 'earhart-miami',
    flightId: 'earhart-1937',
    name: 'Miami',
    place: 'Florida',
    lat: 25.8,
    lon: -80.28,
    approx: true,
    date: '1 Jun 1937',
    dateWhat: 'The world flight begins',
    lede: 'The real start of the round-the-world flight.',
    facts: [
      { label: 'Departure', value: 'Early morning, 1 June 1937, for San Juan, Puerto Rico' },
      { label: 'Route', value: 'Caribbean and South America, across the South Atlantic to Africa' },
    ],
    story:
      'Earhart and Noonan left Miami at dawn. Through the Caribbean and along the coast of South America they stopped at San Juan, Caripito in Venezuela, Paramaribo and Fortaleza.',
    wiki: 'Amelia Earhart',
  }),
  stop({
    id: 'earhart-natal',
    flightId: 'earhart-1937',
    name: 'Natal',
    place: 'Rio Grande do Norte, Brazil',
    lat: -5.91,
    lon: -35.25,
    approx: true,
    date: 'Jun 1937',
    dateWhat: 'Departs across the South Atlantic',
    lede: 'The bulge of Brazil, the shortest jump across the Atlantic.',
    facts: [
      { label: 'Crossing', value: 'About 3,100 km to Africa in some 13 hours' },
      { label: 'Landfall', value: 'Saint-Louis, Senegal, north of Dakar after a navigation disagreement' },
    ],
    story:
      'Natal juts closest to Africa and was the usual departure point for flights across the South Atlantic. Earhart took off before dawn. Over Africa she turned left against Noonan’s advice and landed at Saint-Louis instead of Dakar.',
    wiki: 'Natal, Rio Grande do Norte',
  }),
  stop({
    id: 'earhart-dakar',
    flightId: 'earhart-1937',
    name: 'Dakar',
    place: 'Senegal',
    lat: 14.74,
    lon: -17.49,
    approx: true,
    date: 'Jun 1937',
    dateWhat: 'Across Africa',
    lede: 'Start of the long crossing of Africa along the southern edge of the Sahara.',
    facts: [
      { label: 'Onward', value: 'Gao, Fort-Lamy, El Fasher, Khartoum, Massawa and Assab' },
    ],
    story:
      'From Dakar the Electra crossed Africa in stages, following the Sahel through French West Africa and the Anglo-Egyptian Sudan to the Red Sea.',
    wiki: 'Dakar',
  }),
  stop({
    id: 'earhart-khartoum',
    flightId: 'earhart-1937',
    name: 'Khartoum',
    place: 'Sudan',
    lat: 15.59,
    lon: 32.55,
    approx: true,
    date: 'Jun 1937',
    dateWhat: 'Refuelling stop',
    lede: 'Where the Blue and White Niles meet.',
    facts: [
      { label: 'Then', value: 'On to Massawa and Assab on the Red Sea' },
    ],
    story:
      'Khartoum, at the meeting of the two Niles, was a regular stop on Imperial Airways’ routes. From here the Electra flew east to the Red Sea coast of Eritrea.',
    wiki: 'Khartoum',
  }),
  stop({
    id: 'earhart-karachi',
    flightId: 'earhart-1937',
    name: 'Karachi',
    place: 'Sindh (then British India), Pakistan',
    lat: 24.89,
    lon: 67.16,
    approx: true,
    date: 'Jun 1937',
    dateWhat: 'First non-stop flight from the Red Sea to India',
    lede: 'The first flight non-stop from the Red Sea to India.',
    facts: [
      { label: 'Leg', value: 'From Assab, Eritrea, about 3,100 km across Arabia' },
    ],
    story:
      'The flight from Assab to Karachi crossed the Arabian Peninsula without a stop. In Karachi Earhart rode a camel and had the Electra serviced.',
    wiki: 'Karachi',
  }),
  stop({
    id: 'earhart-calcutta',
    flightId: 'earhart-1937',
    name: 'Dum Dum, Calcutta',
    place: 'Kolkata, India',
    lat: 22.65,
    lon: 88.45,
    approx: true,
    date: 'Jun 1937',
    dateWhat: 'Monsoon stop',
    lede: 'Monsoon rains soaked the field just before take-off.',
    facts: [
      { label: 'Onward', value: 'Akyab, Rangoon, Bangkok, Singapore and Bandung' },
    ],
    story:
      'The monsoon had arrived, and heavy rain had softened the airfield at Dum Dum. The Electra got off safely and pressed on into Burma, where storms forced her back for a time.',
    wiki: 'Netaji Subhas Chandra Bose International Airport',
  }),
  stop({
    id: 'earhart-darwin',
    flightId: 'earhart-1937',
    name: 'Darwin',
    place: 'Northern Territory, Australia',
    lat: -12.41,
    lon: 130.87,
    approx: true,
    date: 'Jun 1937',
    dateWhat: 'Last stop before New Guinea',
    lede: 'Parachutes were left behind here: they would be no use over the Pacific.',
    facts: [
      { label: 'Before', value: 'Repairs to instruments at Bandung, Java, and a stop at Kupang, Timor' },
    ],
    story:
      'At Darwin the direction-finder was repaired and the parachutes were sent home, since there was nowhere to jump to over the ocean. The Electra flew on to Lae.',
    wiki: 'Darwin, Northern Territory',
  }),
  stop({
    id: 'earhart-lae',
    flightId: 'earhart-1937',
    name: 'Lae',
    place: 'Morobe, Papua New Guinea',
    lat: -6.73,
    lon: 146.99,
    approx: true,
    date: '2 Jul 1937',
    dateWhat: 'Last take-off',
    lede: 'The last place Earhart and Noonan were ever seen.',
    facts: [
      { label: 'Take-off', value: 'About 10:00 am local time, 2 July 1937, with about 1,100 US gallons of fuel' },
      { label: 'Ahead', value: 'About 4,100 km to Howland Island, a flat island 2.5 km long' },
      { label: 'Flown so far', value: 'About 35,000 km, with some 11,000 left' },
    ],
    story:
      'Lae was a gold-fields airstrip on the coast of New Guinea. Noonan could not set his chronometers exactly because of radio trouble, and the weather report for the route was incomplete.\n\nThe heavily laden Electra ran almost to the end of the runway before lifting off over the sea. A US Coast Guard cutter, the Itasca, waited at Howland to guide her in by radio.',
    wiki: 'Lae Airfield',
  }),
  stop({
    id: 'earhart-howland',
    primaryQuote: { text: 'We are on the line 157 337 … We are running on line north and south.', attribution: 'Amelia Earhart, last clear message heard by the cutter Itasca, 2 July 1937', year: '1937' },
    flightId: 'earhart-1937',
    name: 'Howland Island & Nikumaroro search zone',
    place: 'Phoenix Islands, Central Pacific',
    lat: 0.807,
    lon: -176.617,
    approx: true,
    date: '2 Jul 1937',
    dateWhat: 'Last radio messages',
    lede: 'Earhart’s voice came in loud on the Itasca’s radio, but the Electra never arrived.',
    facts: [
      { label: 'Last clear message', value: '“We are on the line 157 337 … running on line north and south,” at 08:43 local time' },
      { label: 'Search', value: 'The largest sea and air search the US had mounted, called off on 19 July 1937' },
      { label: 'Theories', value: 'Ran out of fuel and ditched near Howland; or landed on Nikumaroro’s reef' },
    ],
    story:
      'Through the morning of 2 July the Itasca heard Earhart say she must be on them but could not see them, and that fuel was running low. The two sides could not hear each other well enough to take a radio bearing.\n\nThe hatched zones show where the search and the main theory look. Most investigators think the Electra ran out of fuel near Howland and sank in deep water. Others follow the line of position south-east to Nikumaroro, then Gardner Island, where a castaway’s remains were found in 1940. No wreck has been confirmed.',
    wiki: 'Amelia Earhart',
  }),
]

export const findFlight = (id: string) => AVIATION_FLIGHTS.find((f) => f.id === id)
export const flightOf = (stopId: string) => {
  const s = AVIATION_STOPS.find((x) => x.id === stopId)
  return s ? findFlight(s.flightId) : undefined
}

/** Whether a flight was flown in the year (always, with the Era Slider off). */
export const flightInEra = (f: AviationFlight, on: boolean, year: number) => !on || (year >= f.years[0] && year <= f.years[1])
