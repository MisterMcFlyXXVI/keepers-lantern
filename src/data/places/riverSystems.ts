import type { MaritimePoi } from './maritimeLandmarks'

/**
 * Great River Systems & Inland Waterways: seven of the world's great navigable
 * rivers, each drawn as a teal river polyline (routeType 'river') from its
 * source region to the sea, with clickable delta and port waypoints.
 *
 * Every waypoint is an entry of the curated atlas (category `river`), so search,
 * Spatial Crossovers, Saved Treasures, Surprise Me and the sky on the event date
 * all reach it. The river's basin metadata (length, source, mouth, historic
 * vessels, notable hazard) is shown in the River Basin & Navigation Profile card
 * of every waypoint's reading.
 *
 * The lines are schematic: they follow the main channel through its towns and
 * bends, not a surveyed thalweg. The line hangs on each river's first waypoint
 * (the delta or mouth), so it shows whenever the layer is on.
 *
 * Lengths are the commonly cited figures; where sources disagree (the Nile and
 * the Amazon above all) the card says so.
 */

export interface RiverSystem {
  id: string
  name: string
  /** Tag for the polyline, so a river is never mistaken for a sea route. */
  routeType: 'river'
  lengthKm: number
  /** Shown beside the length where sources disagree. */
  lengthNote?: string
  sourceRegion: string
  mouthSea: string
  /** Boats and ships that worked the river, oldest first. */
  historicVessels: string[]
  notableHazard: string
  /** Countries the main stem runs through or borders, source to sea. */
  countries: string
  summary: string
  /** [lon, lat], source to mouth. */
  path: [number, number][]
  /** Waypoint ids, mouth first. */
  stops: string[]
}

export interface RiverStop extends MaritimePoi {
  category: 'river'
  riverId: string
  /** What the stop is on the river. */
  role: 'Delta & mouth' | 'River port' | 'Narrows & rapids' | 'Confluence' | 'Dam & locks'
}

export const RIVER_COLOR = '#2EC4C9'

export const RIVER_SYSTEMS: RiverSystem[] = [
  {
    id: 'nile',
    name: 'The Nile',
    routeType: 'river',
    lengthKm: 6650,
    lengthNote: 'Usually given as about 6,650 km, the longest river on Earth; some recent surveys make the Amazon longer.',
    sourceRegion: 'The Lake Victoria basin and the Kagera headwaters of Rwanda and Burundi (White Nile); Lake Tana in the Ethiopian Highlands (Blue Nile)',
    mouthSea: 'Mediterranean Sea, through the Rosetta and Damietta branches of the delta',
    historicVessels: ['Papyrus-reed boats and the cedar barques of the pharaohs (Khufu’s ship, c. 2500 BC)', 'The felucca, with its great lateen sail', 'The dahabiya, the houseboat of 19th-century travellers', 'Thomas Cook’s paddle steamers (from 1869)'],
    notableHazard: 'The six cataracts: granite rapids between Aswan and Khartoum that stopped through navigation for thousands of years',
    countries: 'Uganda, South Sudan, Sudan and Egypt (with tributaries from ten countries)',
    summary:
      'The Nile flows north, against the prevailing wind, so a boat could drift downstream with the current and sail back upstream on the north wind. That gift made Egypt one country: the hieroglyph for travelling south was a boat with its sail up, and for travelling north, one with its sail down.',
    path: [
      [33.2, 0.42], [33.0, 1.3], [32.3, 1.75], [31.45, 2.25], [31.9, 3.2], [32.06, 3.6], [31.6, 4.85], [31.56, 6.2], [30.9, 8.2], [30.5, 9.5], [31.65, 9.53],
      [32.66, 13.17], [32.53, 15.6], [33.43, 16.69], [33.98, 17.7], [33.32, 19.53], [31.85, 18.55], [30.48, 19.17], [30.4, 19.6], [31.35, 21.8], [31.63, 22.34],
      [32.89, 24.09], [32.95, 24.47], [32.87, 24.98], [32.64, 25.69], [32.72, 26.16], [32.25, 26.05], [31.7, 26.56], [31.18, 27.18], [30.75, 28.1], [31.1, 29.07],
      [31.23, 30.05], [30.95, 30.8], [30.6, 31.1], [30.42, 31.4], [30.36, 31.47],
    ],
    stops: ['river-nile-rosetta', 'river-nile-cairo', 'river-nile-aswan'],
  },
  {
    id: 'amazon',
    name: 'The Amazon',
    routeType: 'river',
    lengthKm: 6400,
    lengthNote: 'Commonly about 6,400 km; measured from its farthest Andean source, some studies make it over 6,900 km and longer than the Nile.',
    sourceRegion: 'The Andes of southern Peru, where meltwater from Nevado Mismi and the Mantaro headwaters feeds the Apurímac',
    mouthSea: 'Atlantic Ocean, around Marajó Island, on the Equator',
    historicVessels: ['Dugout canoes and the large Indigenous war canoes Carvajal described', 'Orellana’s brigantines San Pedro and Victoria (1541–42)', 'The batelão and the igarité of the Portuguese river trade', 'Gaiolas, the “bird-cage” wood-burning river steamers of the rubber boom'],
    notableHazard: 'The pororoca, a tidal bore up to 4 m high that runs up the lower river and its channels at spring tides; floating trees and shifting sandbanks',
    countries: 'Peru, Colombia and Brazil',
    summary:
      'The Amazon carries about a fifth of all the river water that reaches the world’s oceans. Ocean-going ships can steam some 1,600 km upstream to Manaus, and smaller ones on to Iquitos in Peru, a port with no road to the outside world.',
    path: [
      [-71.69, -15.52], [-72.8, -14.0], [-73.8, -12.6], [-74.2, -11.0], [-73.75, -10.73], [-74.53, -8.38], [-75.0, -7.35], [-74.2, -5.6], [-73.58, -4.5],
      [-73.25, -3.75], [-71.85, -3.32], [-69.94, -4.2], [-66.0, -2.5], [-64.7, -3.35], [-63.14, -4.08], [-59.9, -3.14], [-58.44, -3.14], [-56.74, -2.63],
      [-55.52, -1.92], [-54.7, -2.42], [-52.58, -1.52], [-51.65, -1.4], [-51.05, 0.0], [-50.0, 0.3],
    ],
    stops: ['river-amazon-mouth', 'river-amazon-belem', 'river-amazon-meeting-waters'],
  },
  {
    id: 'yangtze',
    name: 'The Yangtze (Chang Jiang)',
    routeType: 'river',
    lengthKm: 6300,
    sourceRegion: 'The Tanggula Mountains of the Tibetan Plateau, Qinghai, around the glaciers of Geladandong',
    mouthSea: 'East China Sea, at Shanghai',
    historicVessels: ['Sand junks and the high-sterned crooked-stern junks of the Upper River', 'Zheng He’s treasure fleet, built at the Longjiang yards of Nanjing (1405)', 'Clipper ships loading tea at Woosung', 'The Western navies’ Yangtze gunboats, among them HMS Amethyst (1949)'],
    notableHazard: 'The rapids of the Three Gorges, where boats were hauled upstream by teams of trackers, until the Three Gorges Dam drowned them',
    countries: 'China',
    summary:
      'The longest river in Asia and the third longest in the world divides north from south China. Ocean ships reach Wuhan, over 1,000 km inland, and since the Three Gorges Dam, large river ships reach Chongqing.',
    path: [
      [91.1, 33.4], [93.0, 34.1], [95.0, 34.0], [97.0, 33.0], [98.9, 30.0], [99.4, 28.0], [99.96, 26.88], [100.3, 27.5], [101.0, 26.2], [101.7, 26.58], [102.9, 26.1],
      [103.6, 27.5], [104.63, 28.77], [105.44, 28.88], [106.55, 29.56], [107.39, 29.7], [108.4, 30.8], [109.5, 31.02], [109.88, 31.07], [110.34, 31.04], [111.0, 30.82],
      [111.29, 30.69], [112.24, 30.33], [113.13, 29.37], [114.3, 30.59], [116.0, 29.72], [117.05, 30.52], [118.37, 31.33], [118.78, 32.06], [119.45, 32.2],
      [120.27, 31.95], [120.9, 31.75], [121.5, 31.38], [121.9, 31.25],
    ],
    stops: ['river-yangtze-woosung', 'river-yangtze-nanjing', 'river-yangtze-three-gorges'],
  },
  {
    id: 'danube',
    name: 'The Danube',
    routeType: 'river',
    lengthKm: 2850,
    sourceRegion: 'The Black Forest of south-west Germany, where the Brigach and Breg meet at Donaueschingen',
    mouthSea: 'Black Sea, through the Danube Delta (Chilia, Sulina and St George branches)',
    historicVessels: ['Roman liburnae of the Danube fleets (Classis Pannonica and Classis Moesica)', 'Ottoman galleys and river flotillas', 'The Ulmer Schachtel, a one-way wooden barge broken up for timber at journey’s end', 'DDSG paddle steamers (from 1830)'],
    notableHazard: 'The Iron Gates gorge between Serbia and Romania: whirlpools, rocks and rapids, tamed by the Sip canal (1896) and drowned by the Iron Gate dams (1972)',
    countries: 'Germany, Austria, Slovakia, Hungary, Croatia, Serbia, Romania, Bulgaria, Moldova and Ukraine: more countries than any other river',
    summary:
      'Rome’s northern frontier for four centuries, then the highway of the Habsburg and Ottoman empires, the Danube links the Black Sea to the heart of Europe. Since 1992 the Main–Danube Canal has joined it to the Rhine and the North Sea.',
    path: [
      [8.5, 47.95], [9.99, 48.4], [11.42, 48.76], [12.1, 49.02], [13.47, 48.57], [14.29, 48.31], [16.37, 48.21], [17.11, 48.14], [17.6, 47.75], [18.74, 47.8],
      [19.04, 47.5], [18.68, 45.99], [19.0, 45.35], [19.85, 45.25], [20.46, 44.82], [21.63, 44.66], [22.4, 44.7], [22.66, 44.63], [22.88, 43.99], [23.24, 43.83],
      [24.9, 43.7], [25.95, 43.85], [27.26, 44.12], [28.03, 44.34], [27.95, 44.69], [27.97, 45.27], [28.05, 45.43], [28.8, 45.18], [29.66, 45.16],
    ],
    stops: ['river-danube-sulina', 'river-danube-iron-gates', 'river-danube-vienna'],
  },
  {
    id: 'mississippi',
    name: 'The Mississippi',
    routeType: 'river',
    lengthKm: 3730,
    lengthNote: 'About 3,730 km from Lake Itasca; with the Missouri, the system runs some 6,000 km.',
    sourceRegion: 'Lake Itasca in northern Minnesota',
    mouthSea: 'Gulf of Mexico, through the passes of the bird’s-foot delta below New Orleans',
    historicVessels: ['Dugouts and the trade canoes of the Mississippian peoples', 'Keelboats and flatboats of the frontier trade', 'The steamboat New Orleans (1811) and the great sidewheel packets', 'Eads’ ironclad gunboats of the Civil War; modern towboats pushing barge strings'],
    notableHazard: 'Snags (sunken trees), shifting sandbars and floods, as in 1927; a boiler explosion sank the overloaded steamboat Sultana near Memphis in 1865',
    countries: 'United States',
    summary:
      'The “Father of Waters” drains about 40 per cent of the continental United States. Mark Twain, who piloted steamboats on it before the Civil War, took his pen name from the leadsman’s call for two fathoms of safe water: “mark twain”.',
    path: [
      [-95.2, 47.24], [-94.88, 47.47], [-93.53, 47.24], [-94.2, 46.36], [-93.27, 44.98], [-91.25, 43.8], [-90.66, 42.5], [-90.5, 41.5], [-91.1, 40.8], [-91.4, 39.93],
      [-90.18, 38.63], [-89.52, 37.3], [-89.18, 37.0], [-90.07, 35.15], [-90.6, 34.53], [-91.06, 33.4], [-90.9, 32.35], [-91.42, 31.56], [-91.19, 30.45], [-90.06, 29.95],
      [-89.75, 29.6], [-89.25, 29.15], [-89.14, 28.99],
    ],
    stops: ['river-mississippi-south-pass', 'river-mississippi-new-orleans', 'river-mississippi-vicksburg'],
  },
  {
    id: 'mekong',
    name: 'The Mekong',
    routeType: 'river',
    lengthKm: 4900,
    lengthNote: 'Usually given as 4,350 to 4,900 km, depending on the source chosen on the plateau.',
    sourceRegion: 'The Tibetan Plateau in Qinghai, China, where it is called the Lancang',
    mouthSea: 'South China Sea, through the many mouths of the Vietnamese delta, the Cửu Long or “Nine Dragons”',
    historicVessels: ['Dugout pirogues and the long royal racing boats of Laos and Cambodia', 'Sampans and floating-market boats of the delta', 'The French gunboats of the Mekong Exploration Commission (1866)', 'Messageries Fluviales river steamers of French Indochina'],
    notableHazard: 'The Khone Falls on the Laos–Cambodia border, the widest falls in the world, which ended French hopes of a river road to China',
    countries: 'China, Myanmar, Laos, Thailand, Cambodia and Vietnam',
    summary:
      'Few rivers feed more people. In the wet season the Mekong rises so high that the Tonlé Sap river at Phnom Penh reverses and fills Cambodia’s Great Lake, one of the richest freshwater fisheries on Earth.',
    path: [
      [94.7, 33.7], [97.18, 31.14], [98.7, 29.0], [98.9, 28.0], [99.2, 26.5], [99.9, 25.0], [100.8, 22.0], [100.08, 20.35], [102.13, 19.89], [101.7, 18.4], [102.6, 17.97],
      [103.65, 18.4], [104.78, 17.4], [104.75, 16.55], [105.78, 15.12], [105.93, 13.95], [105.97, 13.52], [106.02, 12.49], [105.46, 11.99], [104.93, 11.57],
      [105.24, 10.8], [106.36, 10.36], [106.78, 10.2],
    ],
    stops: ['river-mekong-my-tho', 'river-mekong-phnom-penh', 'river-mekong-khone'],
  },
  {
    id: 'rhine',
    name: 'The Rhine',
    routeType: 'river',
    lengthKm: 1230,
    sourceRegion: 'Lake Toma and the glaciers of the Gotthard massif, Graubünden, in the Swiss Alps',
    mouthSea: 'North Sea, through the Rhine–Meuse delta and the Nieuwe Waterweg at Hook of Holland',
    historicVessels: ['Roman navis lusoria patrol boats of the Rhine frontier', 'Cog-built Rhine merchant ships of the Hanseatic towns', 'Horse-drawn Rhine barges (Rheinkähne)', 'Rhine paddle steamers of the Cologne company that became the Köln-Düsseldorfer (from the 1820s); today’s push convoys'],
    notableHazard: 'The narrows at the Lorelei rock and the Binger Loch reef in the Rhine Gorge, where the river runs deepest and fastest',
    countries: 'Switzerland, Liechtenstein, Austria, Germany, France and the Netherlands',
    summary:
      'The busiest inland waterway in Europe ties the Swiss port of Basel to Rotterdam. Under the Mannheim Act of 1868 the river has been open to the ships of every nation, the oldest such regime still in force.',
    path: [
      [8.67, 46.63], [9.53, 46.85], [9.6, 47.48], [8.86, 47.66], [8.61, 47.68], [7.59, 47.56], [7.8, 48.58], [8.3, 49.03], [8.46, 49.49], [8.27, 50.0], [7.9, 49.97],
      [7.73, 50.14], [7.6, 50.36], [7.1, 50.73], [6.96, 50.94], [6.77, 51.23], [6.73, 51.43], [6.25, 51.83], [5.85, 51.85], [4.97, 51.83], [4.48, 51.9], [4.12, 51.98], [4.05, 51.99],
    ],
    stops: ['river-rhine-hook', 'river-rhine-lorelei', 'river-rhine-mannheim'],
  },
]

const f = (label: string, value: string) => ({ label, value })
const pathOf = (id: string) => RIVER_SYSTEMS.find((r) => r.id === id)!.path
const stop = (s: Omit<RiverStop, 'category'>): RiverStop => ({ ...s, category: 'river' })
const mouth = (riverId: string, name: string) => ({
  route: pathOf(riverId),
  routeKind: 'river' as const,
  routeNote: `${name} from source to sea (schematic main channel)`,
})

export const RIVER_STOPS: RiverStop[] = [
  // --- The Nile -------------------------------------------------------------------
  stop({
    id: 'river-nile-rosetta',
    riverId: 'nile',
    role: 'Delta & mouth',
    name: 'Rosetta Mouth of the Nile',
    place: 'Rashid (Rosetta), Nile Delta, Egypt',
    lat: 31.4,
    lon: 30.42,
    date: 'Jul 1799',
    dateWhat: 'The Rosetta Stone found',
    lede: 'Where the western branch of the Nile meets the Mediterranean, and where Egypt’s scripts were unlocked.',
    facts: [
      f('Branch', 'Rosetta (western) branch; the Damietta branch reaches the sea 150 km to the east'),
      f('The Stone', 'Found by French soldiers rebuilding Fort Julien in 1799; ceded to Britain in 1801 and in the British Museum since 1802'),
      f('Today', 'The delta coast is retreating since the Aswan High Dam stopped the Nile’s silt'),
    ],
    story:
      'The delta was the doorway between the Nile and the sea. Greek traders came through the Canopic mouth to Naukratis; Alexander’s city grew just to the west, joined to the river by canal.\n\nIn July 1799 French soldiers digging foundations at Fort Julien near Rosetta found a slab carrying the same decree in hieroglyphs, demotic and Greek. Jean-François Champollion used it to read hieroglyphs in 1822.',
    wiki: 'Rosetta Stone',
    ...mouth('nile', 'The Nile'),
  }),
  stop({
    id: 'river-nile-cairo',
    riverId: 'nile',
    role: 'River port',
    name: 'Old Cairo & Fustat Landing',
    place: 'Old Cairo, Egypt',
    lat: 30.006,
    lon: 31.23,
    date: '641',
    dateWhat: 'Fustat founded on the river bank',
    lede: 'The head of the delta, where every boat on the river once called.',
    facts: [
      f('Nilometer', 'The Roda Island nilometer (AD 861) measured the flood that set the year’s taxes'),
      f('Trade', 'Grain, linen, papyrus and the spices of the Red Sea trade'),
      f('Steamers', 'Thomas Cook’s Nile steamers sailed from Cairo to Aswan from 1869'),
    ],
    story:
      'After the Arab conquest, Amr ibn al-As founded Fustat beside the Roman fortress of Babylon, where the river divides into the delta. The harbour held boats from the whole valley, and the Cairo Geniza later preserved the letters of its merchants.\n\nA few hundred metres away on Roda Island, the nilometer measured the height of the flood each summer: too low meant famine, too high meant ruin.',
    wiki: 'Fustat',
  }),
  stop({
    id: 'river-nile-aswan',
    riverId: 'nile',
    role: 'Dam & locks',
    name: 'Aswan & the First Cataract',
    place: 'Aswan, Egypt',
    lat: 24.09,
    lon: 32.89,
    date: '1970',
    dateWhat: 'Aswan High Dam completed',
    lede: 'The granite rapids that marked the old southern frontier of Egypt.',
    facts: [
      f('Cataract', 'The First Cataract, a field of granite islands and rapids'),
      f('Dams', 'The Aswan Low Dam (1902) and the High Dam (1970), which holds back Lake Nasser'),
      f('Boats', 'Feluccas still sail among the islands of Elephantine and Kitchener’s Island'),
    ],
    story:
      'For three thousand years boats from the delta stopped at Aswan. Above the cataract lay Nubia; the island of Elephantine was a trading post for ivory, ebony and gold, and the granite for obelisks and colossi was cut here and floated north.\n\nThe High Dam ended the annual flood. It brought year-round irrigation and power, but drowned the old Nubian homeland and forced the rescue of Abu Simbel and Philae.',
    wiki: 'Aswan Dam',
  }),

  // --- The Amazon -----------------------------------------------------------------
  stop({
    id: 'river-amazon-mouth',
    riverId: 'amazon',
    role: 'Delta & mouth',
    name: 'Mouths of the Amazon',
    place: 'North channel, between Marajó Island and Amapá, Brazil',
    lat: 0.15,
    lon: -50.1,
    approx: true,
    date: 'Aug 1542',
    dateWhat: 'Orellana reaches the Atlantic',
    lede: 'A freshwater sea: the Amazon pushes fresh water far out into the Atlantic.',
    facts: [
      f('Discharge', 'About 200,000 cubic metres a second on average, more than the next seven largest rivers together'),
      f('First seen', 'Vicente Yáñez Pinzón found fresh water far out at sea in 1500 and called it the Mar Dulce'),
      f('Pororoca', 'The tidal bore that runs up the mouths at spring tides'),
    ],
    story:
      'Francisco de Orellana and his men had come down the whole river from the Andes in boats they built themselves. In August 1542 they came out into the Atlantic and sailed along the coast to Venezuela.\n\nThe friar Gaspar de Carvajal wrote of battles with women warriors, and the river took its name from the Amazons of Greek legend.',
    wiki: 'Amazon River',
    ...mouth('amazon', 'The Amazon'),
  }),
  stop({
    id: 'river-amazon-belem',
    riverId: 'amazon',
    role: 'River port',
    name: 'Belém do Pará',
    place: 'Pará River estuary, Brazil',
    lat: -1.455,
    lon: -48.49,
    date: '12 Jan 1616',
    dateWhat: 'Forte do Presépio founded',
    lede: 'The gateway port of the Amazon, on the Pará estuary south of Marajó.',
    facts: [
      f('Founded', 'By Francisco Caldeira Castelo Branco, as a Portuguese fort'),
      f('Ver-o-Peso', 'The riverside market, whose name means “see the weight”: the old customs weighing post'),
      f('Rubber boom', 'Exported the latex of the Amazon from the 1870s to about 1912'),
    ],
    story:
      'The Portuguese built a wooden fort here to keep the French, Dutch and English away from the river. From Belém, river expeditions went up the Amazon to claim the basin for Portugal.\n\nDuring the rubber boom the city grew rich on latex brought down by steamer. Its iron market halls were shipped out in pieces from Europe.',
    wiki: 'Belém',
  }),
  stop({
    id: 'river-amazon-meeting-waters',
    riverId: 'amazon',
    role: 'Confluence',
    name: 'Meeting of the Waters, Manaus',
    place: 'Rio Negro and Solimões confluence, Amazonas, Brazil',
    lat: -3.137,
    lon: -59.89,
    date: '3 Jun 1542',
    dateWhat: 'Orellana passes the mouth of the Rio Negro',
    lede: 'Black water and café-au-lait water run side by side for kilometres without mixing.',
    facts: [
      f('Rivers', 'The dark Rio Negro and the muddy Solimões (the upper Amazon)'),
      f('Why', 'Differences in temperature, speed and dissolved load keep them apart for some 6 km'),
      f('Port', 'Manaus, about 1,500 km from the sea, is reached by ocean-going ships'),
    ],
    story:
      'Carvajal recorded the dark river joining from the north and named it the Río Negro. A Portuguese fort, São José da Barra, was built near the confluence in 1669, and grew into Manaus.\n\nIn the rubber boom Manaus became one of the richest cities in South America, with electric trams and the Teatro Amazonas, its opera house.',
    wiki: 'Meeting of Waters',
  }),

  // --- The Yangtze ---------------------------------------------------------------
  stop({
    id: 'river-yangtze-woosung',
    riverId: 'yangtze',
    role: 'Delta & mouth',
    name: 'Woosung & the Yangtze Estuary',
    place: 'Wusong, Shanghai, China',
    lat: 31.38,
    lon: 121.5,
    date: '16 Jun 1842',
    dateWhat: 'Battle of Woosung',
    lede: 'The estuary where the Huangpu meets the Yangtze, gateway to Shanghai and the river road inland.',
    facts: [
      f('Estuary', 'Over 90 km wide at the mouth, with Chongming Island in the middle'),
      f('Trade', 'Tea, silk and porcelain went out; opium and cotton goods came in'),
      f('Tea Race', 'Cutty Sark and Thermopylae dropped down from Woosung on the same tide in 1872'),
    ],
    story:
      'In the First Opium War a British squadron silenced the Qing forts at Woosung and went on up the Yangtze. The war ended at Nanjing and opened Shanghai as a treaty port.\n\nFrom then on the anchorage at Woosung filled with tea clippers and steamers, and Shanghai grew into the largest port in China.',
    wiki: 'Battle of Woosung',
    ...mouth('yangtze', 'The Yangtze'),
  }),
  stop({
    id: 'river-yangtze-nanjing',
    riverId: 'yangtze',
    role: 'River port',
    name: 'Nanjing',
    place: 'Nanjing, Jiangsu, China',
    lat: 32.06,
    lon: 118.78,
    date: '29 Aug 1842',
    dateWhat: 'Treaty of Nanking signed aboard HMS Cornwallis',
    lede: 'The southern capital, where treasure fleets were built and an unequal treaty was signed on the river.',
    facts: [
      f('Shipyards', 'The Longjiang yards built ships for Zheng He’s voyages (1405–1433)'),
      f('Treaty', 'Ceded Hong Kong Island and opened five treaty ports'),
      f('Bridge', 'The Nanjing Yangtze River Bridge (1968), the first built by China alone across the lower river'),
    ],
    story:
      'Under the early Ming, Nanjing was the capital, and its river yards turned out the great treasure ships. Some of the dry docks can still be seen.\n\nIn 1842 British warships anchored off the city walls, and the treaty that ended the First Opium War was signed aboard HMS Cornwallis.',
    wiki: 'Treaty of Nanking',
  }),
  stop({
    id: 'river-yangtze-three-gorges',
    riverId: 'yangtze',
    role: 'Dam & locks',
    name: 'Three Gorges Dam & Ship Locks',
    place: 'Sandouping, Yichang, Hubei, China',
    lat: 30.823,
    lon: 111.003,
    date: '2003',
    dateWhat: 'Reservoir filled and ship locks opened',
    lede: 'The world’s largest power station, built where the river leaves the gorges.',
    facts: [
      f('Locks', 'Two flights of five locks; a ship lift (2016) raises smaller ships about 113 m in one step'),
      f('Reservoir', 'About 600 km long, reaching back towards Chongqing'),
      f('Gorges', 'Qutang, Wu and Xiling, now much deeper and calmer'),
    ],
    story:
      'For centuries the gorges were the most dangerous stretch of the river. Upstream boats were hauled by trackers on towpaths cut into the cliffs, and shoals and whirlpools wrecked many junks.\n\nThe dam drowned the rapids, more than a thousand towns and villages and many archaeological sites, and moved over a million people. Large river ships can now steam all the way to Chongqing.',
    wiki: 'Three Gorges Dam',
  }),

  // --- The Danube ----------------------------------------------------------------
  stop({
    id: 'river-danube-sulina',
    riverId: 'danube',
    role: 'Delta & mouth',
    name: 'Sulina & the Danube Delta',
    place: 'Sulina, Tulcea County, Romania',
    lat: 45.155,
    lon: 29.66,
    date: '1856',
    dateWhat: 'European Commission of the Danube set up',
    lede: 'The delta’s middle channel, straightened and dredged for the ships of every nation.',
    facts: [
      f('Delta', 'Over 4,000 km² of reedbeds and lakes, a UNESCO World Heritage Site'),
      f('Commission', 'Set up by the Treaty of Paris after the Crimean War; based at Sulina'),
      f('Lights', 'The old Sulina lighthouse (1870) now stands well inland'),
    ],
    story:
      'After the Crimean War the great powers set up a commission to keep the Danube’s mouth open. Its engineers built jetties and cut bends out of the Sulina branch, shortening it by about a quarter.\n\nSulina became a free port where Greek, British and Austrian shipping met. The delta beyond is one of the largest wetlands in Europe.',
    wiki: 'European Commission of the Danube',
    ...mouth('danube', 'The Danube'),
  }),
  stop({
    id: 'river-danube-iron-gates',
    riverId: 'danube',
    role: 'Narrows & rapids',
    name: 'Iron Gates & Trajan’s Bridge',
    place: 'Danube gorge, Serbia–Romania border',
    lat: 44.63,
    lon: 22.66,
    date: '105',
    dateWhat: 'Trajan’s Bridge completed',
    lede: 'The great gorge where the Danube cuts through the Carpathians.',
    facts: [
      f('Bridge', 'Built by Apollodorus of Damascus for Trajan’s Dacian Wars; over 1 km long, the longest arch bridge for a thousand years'),
      f('Roman road', 'A road cut into the cliff; the Tabula Traiana inscription still survives'),
      f('Dams', 'Iron Gate I (1972) raised the river and drowned the rapids and the island of Ada Kaleh'),
    ],
    story:
      'The Iron Gates were the worst obstacle on the river. Rocks, whirlpools and rapids stopped all but small boats, and ships had to unload and carry their cargo round. The Romans cut a towpath into the cliffs to haul boats upstream.\n\nIn 1896 a canal blasted through the rocks at Sip opened the gorge to steamers, and the Iron Gate dam later drowned the rapids for good.',
    wiki: 'Trajan’s Bridge',
  }),
  stop({
    id: 'river-danube-vienna',
    riverId: 'danube',
    role: 'River port',
    name: 'Vienna & the DDSG',
    place: 'Vienna, Austria',
    lat: 48.21,
    lon: 16.37,
    date: '1829',
    dateWhat: 'Danube Steamship Company (DDSG) founded',
    lede: 'The imperial city on the river, home of the largest inland shipping company of its day.',
    facts: [
      f('DDSG', 'The Erste Donau-Dampfschiffahrts-Gesellschaft'),
      f('Fleet', 'By the 1880s, the largest inland shipping company in the world'),
      f('River', 'The river was straightened past the city in the 1870s against floods'),
    ],
    story:
      'The DDSG’s paddle steamers ran from Vienna down to the Black Sea and up into Bavaria, carrying passengers, grain and coal. Its ships could only pass the Iron Gates at high water until the canal was cut.\n\nJohann Strauss II’s waltz The Blue Danube (1867) made the river the very symbol of the city.',
    wiki: 'Erste Donau-Dampfschiffahrts-Gesellschaft',
  }),

  // --- The Mississippi -----------------------------------------------------------
  stop({
    id: 'river-mississippi-south-pass',
    riverId: 'mississippi',
    role: 'Delta & mouth',
    name: 'South Pass & the Eads Jetties',
    place: 'Mississippi River Delta, Louisiana, USA',
    lat: 28.99,
    lon: -89.14,
    date: '1879',
    dateWhat: 'Eads jetties completed',
    lede: 'The bird’s-foot delta, where the river’s mud pushes the coast into the Gulf.',
    facts: [
      f('Engineer', 'James B. Eads, who also built the Eads Bridge at St. Louis'),
      f('Method', 'Parallel jetties made the river scour its own channel deeper'),
      f('Head of Passes', 'Where the river splits into Southwest Pass, South Pass and Pass a Loutre'),
    ],
    story:
      'Sandbars at the mouths of the delta stopped deep-draught ships from reaching New Orleans. Eads promised to keep South Pass open with jetties and was only paid when the channel held its depth.\n\nThe jetties worked, and ocean ships could reach New Orleans. The delta still grows into the Gulf, while the marshes behind it are sinking and washing away.',
    wiki: 'South Pass (Mississippi River)',
    ...mouth('mississippi', 'The Mississippi'),
  }),
  stop({
    id: 'river-mississippi-new-orleans',
    riverId: 'mississippi',
    role: 'River port',
    name: 'New Orleans Levee',
    place: 'New Orleans, Louisiana, USA',
    lat: 29.95,
    lon: -90.06,
    date: 'Jan 1812',
    dateWhat: 'The steamboat New Orleans arrives from Pittsburgh',
    lede: 'The crescent-shaped port on the river’s great bend, gateway to the interior.',
    facts: [
      f('Founded', '1718, by Jean-Baptiste Le Moyne de Bienville'),
      f('First steamboat', 'The New Orleans, built by Nicholas Roosevelt with Fulton and Livingston'),
      f('Cargo', 'Cotton, sugar and grain came down; the levee was lined with steamboats in the 1850s'),
    ],
    story:
      'The first steamboat on the western rivers came down from Pittsburgh in the winter of 1811–12, through the New Madrid earthquakes. Within a generation hundreds of steamboats were working the river.\n\nCotton and sugar went out through New Orleans, and on the levee the trade in enslaved people was among the largest in the country.',
    wiki: 'New Orleans (steamboat)',
  }),
  stop({
    id: 'river-mississippi-vicksburg',
    riverId: 'mississippi',
    role: 'Narrows & rapids',
    name: 'Vicksburg Bluffs',
    place: 'Vicksburg, Mississippi, USA',
    lat: 32.35,
    lon: -90.88,
    date: '4 Jul 1863',
    dateWhat: 'Vicksburg surrenders',
    lede: 'Bluffs above a hairpin bend that commanded the river.',
    facts: [
      f('Siege', '47 days, under General Ulysses S. Grant'),
      f('Ships', 'Union gunboats ran past the batteries at night in April 1863'),
      f('USS Cairo', 'An ironclad sunk by a torpedo (mine) in the Yazoo in 1862, raised in 1964 and shown here'),
    ],
    story:
      'Confederate guns on the bluffs closed the river to Union shipping. After Grant took the town, Lincoln wrote that “the Father of Waters again goes unvexed to the sea.”\n\nThe river later changed course away from the town, and engineers diverted the Yazoo to bring water back to the waterfront.',
    wiki: 'Siege of Vicksburg',
  }),

  // --- The Mekong ----------------------------------------------------------------
  stop({
    id: 'river-mekong-my-tho',
    riverId: 'mekong',
    role: 'Delta & mouth',
    name: 'Mỹ Tho & the Nine Dragons',
    place: 'Mỹ Tho, Tiền Giang, Vietnam',
    lat: 10.36,
    lon: 106.36,
    date: 'Jun 1866',
    dateWhat: 'The Mekong Exploration Commission sets out',
    lede: 'The delta of the Nine Dragons, Vietnam’s rice bowl, where the river divides to the sea.',
    facts: [
      f('Mouths', 'Traditionally nine; silting has closed some'),
      f('Expedition', 'Doudart de Lagrée and Francis Garnier, with two gunboats, from Saigon via Mỹ Tho'),
      f('Life', 'Floating markets, stilt houses and canals; the delta grows about half of Vietnam’s rice'),
    ],
    story:
      'The French hoped the Mekong would be a river road to the riches of southern China. The commission took two years to reach Yunnan; it found the river blocked by falls and rapids, and Doudart de Lagrée died on the way.\n\nThe delta is now one of the most fertile and crowded farmlands on Earth, and is sinking as sand is dredged and silt held back upstream.',
    wiki: 'Mekong Delta',
    ...mouth('mekong', 'The Mekong'),
  }),
  stop({
    id: 'river-mekong-phnom-penh',
    riverId: 'mekong',
    role: 'Confluence',
    name: 'Phnom Penh & the Chaktomuk',
    place: 'Phnom Penh, Cambodia',
    lat: 11.57,
    lon: 104.93,
    date: 'c. 1434',
    dateWhat: 'The Khmer court moves to Phnom Penh',
    lede: 'The “Four Faces”, where the Tonlé Sap and Bassac meet the Mekong.',
    facts: [
      f('Reversal', 'In the wet season the Tonlé Sap flows backwards into the Great Lake'),
      f('Festival', 'Bon Om Touk, the Water Festival, marks the return of the flow each November'),
      f('Fishery', 'The Tonlé Sap lake is one of the richest freshwater fisheries in the world'),
    ],
    story:
      'After Angkor was abandoned, the Khmer kings moved to the confluence, where four channels meet. The river brought trade from Laos and the sea.\n\nEach year the monsoon flood pushes so much water into the Tonlé Sap that the lake grows several times larger, and when the river falls, the current turns back and carries the fish down with it.',
    wiki: 'Tonlé Sap',
  }),
  stop({
    id: 'river-mekong-khone',
    riverId: 'mekong',
    role: 'Narrows & rapids',
    name: 'Khone Falls',
    place: 'Si Phan Don, Champasak, Laos',
    lat: 13.95,
    lon: 105.93,
    date: '1893',
    dateWhat: 'Portage railway begun',
    lede: 'The widest waterfall in the world: the end of any hope of a river road to China.',
    facts: [
      f('Width', 'Roughly 10 km of channels, falls and rapids among the Four Thousand Islands'),
      f('Railway', 'The French built a short railway across Don Det and Don Khon to carry boats round the falls'),
      f('Wildlife', 'One of the last haunts of the Irrawaddy dolphin on the Mekong'),
    ],
    story:
      'Garnier’s expedition found the falls in 1866 and knew the river could never be one waterway. The French later carried steamers round them in pieces, over a portage railway, to sail the river above.\n\nThe old bridge and locomotive still stand on the islands of Si Phan Don.',
    wiki: 'Khone Phapheng Falls',
  }),

  // --- The Rhine ------------------------------------------------------------------
  stop({
    id: 'river-rhine-hook',
    riverId: 'rhine',
    role: 'Delta & mouth',
    name: 'Nieuwe Waterweg & Hook of Holland',
    place: 'Hook of Holland, Rotterdam, Netherlands',
    lat: 51.98,
    lon: 4.12,
    date: '1872',
    dateWhat: 'The Nieuwe Waterweg opens',
    lede: 'The cut that gave Rotterdam an open door to the North Sea.',
    facts: [
      f('Engineer', 'Pieter Caland'),
      f('Port', 'Rotterdam, the largest port in Europe'),
      f('Storm barrier', 'The Maeslantkering (1997), whose two arms swing shut against North Sea storm surges'),
    ],
    story:
      'The old mouths of the Rhine and Meuse were silting up and Rotterdam was losing its trade. The Nieuwe Waterweg cut a straight channel through the dunes to the sea.\n\nWith the Ruhr upstream and the sea at its door, Rotterdam grew into one of the busiest ports in the world.',
    wiki: 'Nieuwe Waterweg',
    ...mouth('rhine', 'The Rhine'),
  }),
  stop({
    id: 'river-rhine-lorelei',
    riverId: 'rhine',
    role: 'Narrows & rapids',
    name: 'The Lorelei',
    place: 'Sankt Goarshausen, Rhine Gorge, Germany',
    lat: 50.14,
    lon: 7.73,
    date: '1824',
    dateWhat: 'Heine writes Die Lorelei',
    lede: 'A slate rock above the narrowest, deepest bend of the Rhine Gorge.',
    facts: [
      f('River', 'About 25 m deep and 113 m wide here: the narrowest point of the navigable Rhine'),
      f('Signals', 'Light signals still tell ships when the bend ahead is clear'),
      f('Legend', 'A siren combing her golden hair who lured boatmen onto the rocks, from Clemens Brentano (1801) and Heinrich Heine'),
    ],
    story:
      'Swift water, a blind bend and rocks below the surface made this the most dangerous stretch of the Middle Rhine. Many boats were lost, and the echo off the cliff gave rise to tales of a voice in the rock.\n\nHeine’s poem, set to music by Friedrich Silcher, made the Lorelei a symbol of the Romantic Rhine. The whole gorge is now a World Heritage Site.',
    wiki: 'Lorelei',
  }),
  stop({
    id: 'river-rhine-mannheim',
    riverId: 'rhine',
    role: 'River port',
    name: 'Mannheim',
    place: 'Mannheim, Baden-Württemberg, Germany',
    lat: 49.49,
    lon: 8.46,
    date: '17 Oct 1868',
    dateWhat: 'Mannheim Act signed',
    lede: 'Where the Neckar joins the Rhine, and where the river was opened to all.',
    facts: [
      f('Treaty', 'The Revised Convention for Rhine Navigation, still in force'),
      f('Commission', 'The Central Commission for the Navigation of the Rhine, founded in 1815, the oldest international organisation'),
      f('Engineering', 'Johann Gottfried Tulla’s straightening of the Upper Rhine (from 1817)'),
    ],
    story:
      'For centuries the Rhine was choked with tolls, one castle after another. The Congress of Vienna set up a commission to free the river, and the Mannheim Act of 1868 made it open to shipping of all nations, toll-free.\n\nMannheim became one of the largest inland ports in Europe.',
    wiki: 'Central Commission for Navigation on the Rhine',
  }),
]

export const findRiver = (id: string) => RIVER_SYSTEMS.find((r) => r.id === id)
export const riverOf = (stopId: string) => {
  const s = RIVER_STOPS.find((x) => x.id === stopId)
  return s ? findRiver(s.riverId) : undefined
}
