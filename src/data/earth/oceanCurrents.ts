/**
 * Trade Winds, Ocean Currents & Clipper Corridors: the great surface currents
 * and wind belts that set the routes of the sailing age, bundled as generalised
 * lines (lon, lat). They show where each current or belt runs and which way it
 * flows, not its exact path on any day: currents meander, and wind belts shift
 * north and south with the seasons.
 *
 * Speeds are typical surface values in knots; the temperatures are typical
 * surface ranges.
 */

export type FlowKind = 'warm' | 'cold' | 'wind' | 'calm'

export interface OceanFlow {
  id: string
  name: string
  kind: FlowKind
  /** One or more lines, each drawn in the direction of flow. */
  lines: [number, number][][]
  /** Typical speed, written as read. */
  speed: string
  temperature: string
  /** Clipper and trade routes it carried. */
  routes: string
  /** Pirate haunts and chokepoints it fed. */
  chokepoints: string
  /** Wrecks and losses tied to it. */
  wrecks: string
  wiki: string
}

export const FLOW_KIND_LABEL: Record<FlowKind, string> = {
  warm: 'Warm current',
  cold: 'Cold current',
  wind: 'Wind belt',
  calm: 'Belt of calms',
}

/** Warm amber and coral; cool cyan and slate; antique brass for the winds. */
export const FLOW_COLOR: Record<FlowKind, string> = {
  warm: '#F0A266',
  cold: '#7CCAD8',
  wind: '#C8A252',
  calm: '#A89470',
}

/** A band of evenly spaced parallel lines for a wind belt or a belt of calms. */
const band = (lat: number, from: number, to: number, step = 20): [number, number][] => {
  const pts: [number, number][] = []
  const dir = from < to ? 1 : -1
  for (let lon = from; dir > 0 ? lon <= to : lon >= to; lon += step * dir) pts.push([lon, lat])
  if (pts[pts.length - 1][0] !== to) pts.push([to, lat])
  return pts
}

export const OCEAN_FLOWS: OceanFlow[] = [
  {
    id: 'gulf-stream',
    name: 'Gulf Stream',
    kind: 'warm',
    lines: [
      [
        [-81.5, 24.4],
        [-80.1, 25.6],
        [-79.8, 27.5],
        [-79.6, 30.2],
        [-78.2, 32.8],
        [-75.4, 35.2],
        [-72.5, 36.9],
        [-68, 38.6],
        [-62, 39.9],
        [-56, 41],
        [-50, 42.2],
      ],
    ],
    speed: 'About 3 to 5 knots in the Florida Straits; 1.5 to 3 knots past Cape Hatteras',
    temperature: 'Surface 25 to 28 °C off Florida; still near 20 °C off the Grand Banks, against water close to freezing on its north wall',
    routes:
      'Spanish treasure fleets left Havana through the Florida Straits to ride it north before turning east for Spain. Benjamin Franklin and the Nantucket whaling captain Timothy Folger charted it around 1770 so that mail packets could stay out of it westbound and in it eastbound.',
    chokepoints: 'The Florida Straits and the Bahama Channel, where every homebound galleon had to pass, made the Bahamas a pirate base in the Golden Age.',
    wrecks:
      'The 1715 Spanish treasure fleet was driven onto the Florida coast by a hurricane. Off Cape Hatteras the Gulf Stream meets the cold Labrador Current over the Diamond Shoals: the Graveyard of the Atlantic.',
    wiki: 'Gulf Stream',
  },
  {
    id: 'north-atlantic-drift',
    name: 'North Atlantic Drift',
    kind: 'warm',
    lines: [
      [
        [-50, 42.2],
        [-42, 45.5],
        [-32, 48.8],
        [-22, 52],
        [-14, 55.2],
        [-7, 58.6],
        [0, 61.6],
        [7, 64.6],
        [13, 68.2],
        [20, 70.8],
      ],
    ],
    speed: 'About 0.5 to 1 knot: broad and slow',
    temperature: 'Surface about 10 to 15 °C, much warmer than other seas at these latitudes',
    routes:
      'It helped ships eastbound on the Atlantic packet and liner routes from New York to Liverpool and Southampton, and keeps the Norwegian coast open to shipping all winter, far north of the Arctic Circle.',
    chokepoints: 'It runs into the Norwegian Sea past the Faroes and Shetland, sea lanes watched by Viking raiders and, in two world wars, by navies and U-boats.',
    wrecks:
      'Tropical drift seeds, the “sea beans” of the Caribbean, wash up on Scottish and Norwegian beaches with it. Wreckage of ships lost off North America has been carried to Europe on the same path.',
    wiki: 'North Atlantic Current',
  },
  {
    id: 'kuroshio',
    name: 'Kuroshio',
    kind: 'warm',
    lines: [
      [
        [122, 21.5],
        [122.4, 24.5],
        [124.6, 27.2],
        [128, 29.4],
        [131.2, 31.2],
        [135, 33.1],
        [139, 34.6],
        [142, 35.8],
        [148, 36.6],
        [155, 37],
        [162, 37.6],
      ],
    ],
    speed: 'About 2 to 4 knots, up to 5 knots in its core off southern Japan',
    temperature: 'Surface about 24 to 28 °C, dark blue and low in nutrients: “Kuroshio” means Black Current',
    routes:
      'With the North Pacific Current it carried the Manila galleons home: Andrés de Urdaneta found the eastbound return route in 1565 by sailing north with it to the westerlies, then across to California and Acapulco.',
    chokepoints: 'It flows through the Luzon Strait and past the Ryukyu Islands, the sea of the Wokou and later Chinese pirate fleets.',
    wrecks:
      'Disabled Japanese junks were carried by it across the Pacific for centuries. In 1834 the castaway Otokichi and two shipmates came ashore near Cape Flattery after more than a year adrift.',
    wiki: 'Kuroshio Current',
  },
  {
    id: 'humboldt',
    name: 'Humboldt (Peru) Current',
    kind: 'cold',
    lines: [
      [
        [-75.5, -45],
        [-75, -38],
        [-73.6, -30],
        [-72.2, -22],
        [-75, -15],
        [-78.5, -9],
        [-81.6, -5],
        [-85, -1.5],
        [-90, 0],
      ],
    ],
    speed: 'About 0.5 to 1 knot, flowing north along South America',
    temperature: 'Surface about 15 to 20 °C, several degrees colder than open ocean at the same latitude, with fog along the coast; it fails in El Niño years',
    routes:
      'Clippers and barques in the guano and nitrate trades worked up this coast to the Chincha Islands and the ports of Chile and Peru. In 1947 Thor Heyerdahl’s Kon-Tiki raft drifted with it from Callao out into the Pacific.',
    chokepoints: 'Spanish silver from Potosí went north along this coast to Panama, drawing Drake in 1579 and the buccaneers of the 1680s into the South Sea.',
    wrecks:
      'Its cold upwelling made the richest fishing and whaling grounds in the world. The whaleship Essex sailed from these grounds in 1820 before she was sunk by a sperm whale.',
    wiki: 'Humboldt Current',
  },
  {
    id: 'agulhas',
    name: 'Agulhas Current',
    kind: 'warm',
    lines: [
      [
        [40.5, -15.5],
        [36.4, -23.5],
        [33.4, -27.8],
        [30.8, -30.6],
        [27.6, -33.6],
        [24, -35.4],
        [21, -36.8],
        [18.4, -38.6],
        [17, -40],
        [20, -41],
        [26, -40.2],
      ],
    ],
    speed: 'About 3 to 5 knots: one of the fastest currents on earth',
    temperature: 'Surface about 22 to 26 °C, running down the coast of South Africa before turning back on itself south of the Cape',
    routes:
      'East Indiamen bound home from the East rode it down the coast to round the Cape of Good Hope; outbound ships kept well offshore to avoid it.',
    chokepoints: 'It passes the Mozambique Channel, route of the Pirate Round to Madagascar.',
    wrecks:
      'Where it runs against a south-westerly gale it raises abnormal waves that have broken modern ships. The liner SS Waratah vanished off this coast in 1909.',
    wiki: 'Agulhas Current',
  },
  {
    id: 'antarctic-circumpolar',
    name: 'Antarctic Circumpolar Current',
    kind: 'cold',
    lines: [
      [
        [-180, -56],
        [-150, -57],
        [-120, -57.4],
        [-95, -58],
        [-75, -58.4],
        [-62, -58],
        [-48, -55.6],
        [-30, -53],
        [-10, -51.4],
        [10, -50.6],
        [30, -50],
        [50, -50],
        [70, -50.4],
        [90, -51.2],
        [110, -52.4],
        [130, -53.6],
        [150, -54.8],
        [170, -55.6],
        [180, -56],
      ],
    ],
    speed: 'About 0.5 to 1 knot at the surface, but the largest current on earth by volume',
    temperature: 'Surface about 0 to 8 °C, with icebergs on its southern edge',
    routes:
      'Clippers on the Great Circle route to Australia and New Zealand ran their easting down with it and the westerlies, then came home round Cape Horn with the same help.',
    chokepoints: 'It funnels through Drake Passage between Cape Horn and Antarctica, the most feared passage of the sailing age.',
    wrecks: 'The Cape Horn graveyard holds hundreds of ships; others were lost to ice in the Southern Ocean and never found.',
    wiki: 'Antarctic Circumpolar Current',
  },
  {
    id: 'northeast-trades',
    name: 'Northeast Trade Winds',
    kind: 'wind',
    lines: [
      [
        [-16, 27],
        [-26, 21.5],
        [-36, 17],
        [-46, 14],
        [-58, 13],
      ],
      [
        [-118, 26],
        [-130, 21.5],
        [-142, 17.5],
        [-156, 14.5],
        [-170, 13],
        [-179, 12.8],
      ],
    ],
    speed: 'A steady 11 to 20 knots (force 4 to 5), strongest in winter',
    temperature: 'Warm and dry, between about 23 and 28 °C over the sea',
    routes:
      'Columbus rode them west from the Canaries in 1492, and every westbound sailing ship to the Caribbean followed. In the Pacific they carried the Manila galleons from Acapulco to the Philippines.',
    chokepoints: 'They delivered shipping straight into the Caribbean passages, the Windward Passage and the Mona Passage, hunting grounds of the buccaneers.',
    wrecks: 'Ships driven too far by them ended on the reefs of the Bahamas and the Lesser Antilles.',
    wiki: 'Trade winds',
  },
  {
    id: 'southeast-trades',
    name: 'Southeast Trade Winds',
    kind: 'wind',
    lines: [
      [
        [8, -22],
        [-2, -17],
        [-12, -12.5],
        [-22, -9],
        [-32, -6],
      ],
      [
        [112, -25],
        [102, -20.5],
        [92, -16.5],
        [80, -13],
        [66, -11],
      ],
      [
        [-82, -24],
        [-95, -19],
        [-110, -15],
        [-126, -12.5],
        [-142, -11],
      ],
    ],
    speed: 'A steady 11 to 20 knots (force 4 to 5), more constant than the northern trades',
    temperature: 'Warm and dry, about 22 to 27 °C over the sea',
    routes:
      'Portuguese ships bound for India swung far west on them toward Brazil, the volta do mar; Cabral sighted Brazil this way in 1500. Clippers bound for Australia crossed them before running down to the westerlies.',
    chokepoints: 'They blow across the Indian Ocean toward Madagascar and the Comoros, crossroads of the Pirate Round.',
    wrecks: 'They carried castaways and drifting wreckage west across the Pacific, and drove ships onto the reefs of the Tuamotus and the coast of Madagascar.',
    wiki: 'Trade winds',
  },
  {
    id: 'roaring-forties',
    name: 'Roaring Forties',
    kind: 'wind',
    lines: [
      [
        [-60, -43],
        [-30, -42],
        [0, -41.5],
        [20, -41],
        [45, -41],
        [70, -41.5],
        [95, -42],
        [115, -42.5],
        [140, -44],
        [165, -46],
        [180, -46.5],
      ],
      [
        [-180, -46.5],
        [-150, -47.5],
        [-120, -48.5],
        [-90, -50],
        [-74, -52],
      ],
    ],
    speed: 'Prevailing westerlies of 20 to 40 knots, with frequent gales and huge swells',
    temperature: 'Cool and wet, about 5 to 15 °C',
    routes:
      'Hendrik Brouwer found in 1611 that ships could run east in the forties from the Cape before turning north to Java, cutting months from the voyage: the Brouwer Route. The wool and gold clippers raced to Australia the same way.',
    chokepoints: 'They drive every ship toward Cape Horn and the Cape of Good Hope, the two great capes of the sailing age.',
    wrecks:
      'Dutch East Indiamen that turned north too late struck the coast of Western Australia: Batavia in 1629, Zuytdorp in 1712. Ships driven on the islands of the Southern Ocean left castaways on Kerguelen and the Crozets.',
    wiki: 'Roaring Forties',
  },
  {
    id: 'horse-latitudes',
    name: 'Horse Latitudes',
    kind: 'calm',
    lines: [band(30, -75, -15), band(-30, -45, 10), band(31, -175, -125), band(-30, 60, 110)],
    speed: 'Light and variable, often under 5 knots; days of flat calm',
    temperature: 'Dry, sunny high-pressure air, about 20 to 26 °C',
    routes: 'Ships bound to or from the trades had to cross them; the North Atlantic belt holds the Sargasso Sea with its floating weed.',
    chokepoints: 'Becalmed ships near the Azores and Bermuda were easy prey for privateers.',
    wrecks:
      'The popular story says Spanish ships threw horses overboard here to save water. The origin of the name is uncertain, and that tale may be invented.',
    wiki: 'Horse latitudes',
  },
  {
    id: 'doldrums',
    name: 'Doldrums',
    kind: 'calm',
    lines: [band(5, -45, -15), band(6, -150, -90), band(-2, 60, 95)],
    speed: 'Calms and light airs, broken by sudden squalls and thunderstorms',
    temperature: 'Hot and humid, about 27 to 30 °C, with heavy rain',
    routes:
      'Every ship crossing the equator had to pass the doldrums. Clippers to Australia tried to cross them as far west as they dared, near 25 to 30 °W, to keep them narrow.',
    chokepoints: 'Ships stuck here in the Gulf of Guinea were exposed to fever and to the slavers and pirates of the West African coast.',
    wrecks: 'Coleridge’s Ancient Mariner was becalmed here, “as idle as a painted ship upon a painted ocean”. Crews ran short of water in calms that lasted weeks.',
    wiki: 'Intertropical Convergence Zone',
  },
]

export const findFlow = (id: string) => OCEAN_FLOWS.find((f) => f.id === id)

/** A point on the flow to stand for it: the middle of its first line. */
export function flowAnchor(f: OceanFlow): { lat: number; lon: number } {
  const line = f.lines[0]
  const [lon, lat] = line[Math.floor(line.length / 2)]
  return { lat, lon }
}
