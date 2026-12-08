import type { MaritimePoi } from '../places/maritimeLandmarks'

/**
 * Historic Trade & Spice Routes: four great routes of the ancient and medieval
 * world, drawn by components/TradeRoutesLayer.tsx as dashed antique-gold
 * (sea) and terracotta (overland) lines with waystation markers.
 *
 * Each waystation is an entry of the curated atlas (category `trade-route`), so
 * search, Spatial Crossovers, Saved Treasures, Surprise Me and the sky on the
 * event date all reach it. A route shows under the Historic Era Slider only in
 * the years it was in use.
 *
 * Lines follow the usual course of the trade, kept at sea or on the caravan
 * roads by unnumbered course points; they are schematic, not surveyed tracks.
 */

export interface TradeRouteLeg {
  /** [lon, lat] points, waystations included. */
  path: [number, number][]
  mode: 'sea' | 'land'
}

export interface TradeRoute {
  id: string
  name: string
  /** First and last year in use (negative for BC). */
  years: [number, number]
  /** As written: "c. 200 BC – AD 1500". */
  span: string
  goods: string
  summary: string
  legs: TradeRouteLeg[]
  /** Waystation ids, in order along the route. */
  stops: string[]
}

export interface TradeStop extends MaritimePoi {
  category: 'trade-route'
  routeId: string
}

const ERA_ONLY = 'Only the era is known: the sky is shown for 1 July of the year given, as a proleptic Julian date.'

export const TRADE_ROUTES: TradeRoute[] = [
  {
    id: 'maritime-silk',
    name: 'Maritime Silk & Spice Route',
    years: [-200, 1500],
    span: 'c. 200 BC – AD 1500',
    goods: 'Silk, porcelain, pepper, cinnamon, cloves, cotton, ivory, glass, gold and silver',
    summary:
      'The sea road between China and the Mediterranean ran on the monsoon: ships crossed the Indian Ocean on the south-west wind in summer and came back on the north-east wind in winter. Goods changed hands many times on the way.',
    legs: [
      {
        mode: 'sea',
        path: [
          [113.26, 23.13], [113.59, 22.88], [113.6, 21.8], [110.5, 17.5], [109.38, 11.58], [108.5, 11], [105.5, 4.5], [104.43, 1.42], [104.2, 1.3], [103.85, 1.15], [103.28, 1.27], [102.25, 2.19],
          [101.8, 2.2],
          [100.2, 4.2], [98.5, 5.5], [97.5, 5.9], [92, 6], [85, 5.6], [80.5, 5.6], [77.3, 7.6], [75.81, 9.88], [75.78, 11.25],
          [72.5, 15], [67, 22], [61, 24.6], [57.29, 25.68], [56.25, 26.55], [56.46, 27.06],
          [56.75, 26.5], [57.6, 25.4], [60, 22.6], [59, 20], [55, 15.6], [50, 13], [45, 12.3], [43.4, 12.55], [42.28, 14.13], [42, 15], [39.6, 19], [37, 22.3], [35.47, 23.91],
        ],
      },
      { mode: 'land', path: [[35.47, 23.91], [34.2, 25.1], [32.82, 26.0]] },
      { mode: 'sea', path: [[32.82, 26.0], [31.18, 27.18], [31.0, 29.0], [31.24, 30.05], [30.6, 30.8], [29.92, 31.2]] },
    ],
    stops: ['silk-guangzhou', 'silk-malacca', 'silk-calicut', 'silk-hormuz', 'silk-berenike', 'silk-alexandria'],
  },
  {
    id: 'phoenician-tin',
    name: 'Phoenician Tin & Mediterranean Trade Network',
    years: [-1000, -300],
    span: 'c. 1000 – 300 BC',
    goods: 'Tin, silver, purple dye, cedar, glass, wine, olive oil and ivory',
    summary:
      'From Tyre and its sister cities on the Levant coast, Phoenician ships carried trade the length of the Mediterranean and out past the Pillars of Hercules, founding colonies as they went. Bronze needed tin, and the richest sources lay at the far edge of the known world.',
    legs: [
      {
        mode: 'sea',
        path: [
          [35.2, 33.27], [33, 34.2], [28, 33.9], [22.5, 34.5], [16, 35.5], [12.2, 37.1], [10.6, 37.1], [10.32, 36.85],
          [11, 37.3], [9, 37.6], [5, 37.4], [0, 36.4], [-3, 36.1], [-5.5, 35.98], [-5.6, 35.97], [-6.1, 36.15], [-6.29, 36.53],
          [-6.7, 36.5], [-9.2, 37], [-9.8, 39], [-9.6, 42], [-9.4, 43.4], [-7, 45.5], [-5.6, 48.3], [-5.48, 49.9], [-5.477, 50.116],
        ],
      },
    ],
    stops: ['phoenician-tyre', 'phoenician-carthage', 'phoenician-pillars', 'phoenician-gadir', 'phoenician-cornwall'],
  },
  {
    id: 'viking-atlantic',
    name: 'Viking North Atlantic Stepping-Stone Route',
    years: [870, 1020],
    span: 'c. AD 870 – 1020',
    goods: 'Walrus ivory, furs, wool cloth, timber, iron and settlers',
    summary:
      'Norse seafarers crossed the North Atlantic in short hops: Norway to the Faroes, the Faroes to Iceland, Iceland to Greenland, and Greenland to the coast of North America. Each island was a few days’ sail from the next in an open ship.',
    legs: [
      {
        mode: 'sea',
        path: [
          [5.32, 60.39], [4.4, 60.6], [0.5, 60.75], [-0.6, 60.76], [-0.848, 60.756],
          [-0.65, 60.92], [-1.2, 61.0], [-4, 61.7], [-6.77, 62.01],
          [-7.42, 61.93],
          [-12, 63], [-18, 63.2], [-22.9, 63.75], [-22.72, 64.13], [-22.6, 64.05], [-21.94, 64.15],
          [-23.2, 64.4], [-24.6, 64.7], [-32, 63.6], [-40, 61.6], [-43.6, 59.5], [-46, 60.2], [-46.22, 60.68], [-46.02, 61.03], [-45.52, 61.15],
          [-45.97, 61.08], [-46.22, 60.68],
          [-47.2, 60.6], [-50, 60.8], [-53, 58], [-55, 54.5], [-55.4, 52.4], [-55.533, 51.596],
        ],
      },
    ],
    stops: ['viking-bergen', 'viking-shetland', 'viking-faroes', 'viking-reykjavik', 'viking-brattahlid', 'viking-lanse'],
  },
  {
    id: 'frankincense',
    name: 'Frankincense & Petra Caravan Trail',
    years: [-400, 200],
    span: 'c. 400 BC – AD 200',
    goods: 'Frankincense, myrrh, spices, gems and textiles',
    summary:
      'Camel caravans carried the resins of southern Arabia some 2,000 km north to the Mediterranean, paying tolls at every oasis kingdom on the way. Temples from Jerusalem to Rome burned frankincense by the tonne.',
    legs: [
      {
        mode: 'land',
        path: [
          [54.44, 17.04], [52, 17.3], [49, 16.2], [47, 15.4], [45.34, 15.42],
          [44.2, 17.5], [42.6, 19.6], [40.6, 22.5], [39.6, 24.47], [37.95, 26.79],
          [36.5, 28.4], [35.44, 30.33], [34.9, 30.9], [34.45, 31.52],
        ],
      },
    ],
    stops: ['incense-khor-rori', 'incense-marib', 'incense-hegra', 'incense-petra', 'incense-gaza'],
  },
]

const stop = (s: Omit<TradeStop, 'category'>): TradeStop => ({ ...s, category: 'trade-route' })

export const TRADE_STOPS: TradeStop[] = [
  // --- Maritime Silk & Spice Route --------------------------------------------------
  stop({
    id: 'silk-guangzhou',
    routeId: 'maritime-silk',
    name: 'Guangzhou (Canton)',
    place: 'Pearl River Delta, China',
    lat: 23.13,
    lon: 113.26,
    date: 'c. 750',
    dateWhat: 'Tang-dynasty port at its height',
    lede: 'China’s great southern port, where the Maritime Silk Road began.',
    facts: [
      { label: 'On the route', value: 'Eastern terminus of the Maritime Silk & Spice Route' },
      { label: 'Trade', value: 'Silk and porcelain out; pepper, incense, ivory and pearls in' },
      { label: 'Foreign quarter', value: 'Arab, Persian and Indian merchants lived in their own quarter under the Tang' },
    ],
    story:
      'Ships from the Indian Ocean reached Guangzhou up the Pearl River from at least Han times. Under the Tang the port had an office of maritime trade and a foreign quarter with its own mosque, the Huaisheng, said to be among the oldest in China.\n\nThe sea route grew as the overland Silk Road became more dangerous, and by the Song dynasty Chinese junks were sailing to India themselves.',
    wiki: 'Guangzhou',
  }),
  stop({
    id: 'silk-malacca',
    routeId: 'maritime-silk',
    name: 'Strait of Malacca',
    place: 'Melaka, Malaysia',
    lat: 2.19,
    lon: 102.25,
    date: 'c. 1400',
    dateWhat: 'Sultanate of Malacca founded',
    lede: 'The narrow sea every ship between China and India had to pass.',
    facts: [
      { label: 'On the route', value: 'The gate between the South China Sea and the Indian Ocean' },
      { label: 'Powers', value: 'Srivijaya (7th–13th centuries), then the Sultanate of Malacca from about 1400' },
      { label: 'Why here', value: 'Ships waited here for the monsoon to turn' },
    ],
    story:
      'Whoever held the Strait of Malacca could tax the trade of half the world. The kingdom of Srivijaya, based on Sumatra, did so for six centuries. Around 1400 a prince from Sumatra founded Malacca, which grew rich as Zheng He’s treasure fleets called there.\n\nTomé Pires, a Portuguese visitor in 1512, wrote that whoever was lord of Malacca had his hand on the throat of Venice.',
    wiki: 'Strait of Malacca',
  }),
  stop({
    id: 'silk-calicut',
    routeId: 'maritime-silk',
    name: 'Calicut (Kozhikode)',
    place: 'Malabar Coast, Kerala, India',
    lat: 11.25,
    lon: 75.78,
    date: '20 May 1498',
    dateWhat: 'Vasco da Gama arrives',
    lede: 'The pepper port of the Malabar Coast, ruled by the Zamorin.',
    facts: [
      { label: 'On the route', value: 'The heart of the pepper trade on the Malabar Coast' },
      { label: 'Ruler', value: 'The Zamorin of Calicut' },
      { label: 'Visitors', value: 'Ibn Battuta in the 1340s, Zheng He’s fleets, Vasco da Gama in 1498' },
    ],
    story:
      'Black pepper grew on the slopes behind the Malabar Coast, and Calicut was its great market. Arab and Gujarati merchants shipped it west to the Red Sea and the Gulf, while Chinese junks called here on their way east.\n\nWhen Vasco da Gama anchored off Calicut in 1498, having sailed round Africa, the old Indian Ocean trade met the Portuguese sea route that would soon end its long independence.',
    wiki: 'Kozhikode',
  }),
  stop({
    id: 'silk-hormuz',
    routeId: 'maritime-silk',
    name: 'Strait of Hormuz',
    place: 'Hormuz Island, Iran',
    lat: 27.06,
    lon: 56.46,
    date: 'c. 1300',
    dateWhat: 'Kingdom of Hormuz moves to the island',
    lede: 'The island market at the mouth of the Persian Gulf.',
    facts: [
      { label: 'On the route', value: 'The gate to the Persian Gulf and the roads to Persia and Mesopotamia' },
      { label: 'Kingdom', value: 'The rulers of Hormuz moved their capital to this bare island around 1300' },
      { label: 'Trade', value: 'Horses, pearls, spices, silk and Indian cotton' },
    ],
    story:
      'The island of Hormuz has no water and little shade, yet for three centuries it was one of the richest markets on earth, sitting where the Persian Gulf meets the Arabian Sea. Persian, Arab and Indian traders exchanged horses for India and pearls from the Gulf.\n\nA saying ran that if the world were a ring, Hormuz would be its jewel. The Portuguese seized it in 1515.',
    wiki: 'Hormuz Island',
  }),
  stop({
    id: 'silk-berenike',
    routeId: 'maritime-silk',
    name: 'Berenike (Red Sea)',
    place: 'Ras Banas, Red Sea coast, Egypt',
    lat: 23.91,
    lon: 35.47,
    date: 'c. AD 50',
    dateWhat: 'Roman trade with India at its height',
    ancient: { year: 50, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Rome’s Red Sea gateway to India, where pepper came ashore.',
    facts: [
      { label: 'On the route', value: 'Red Sea port; goods went overland to Coptos on the Nile, then by river to Alexandria' },
      { label: 'Founded', value: 'By Ptolemy II, about 275 BC' },
      { label: 'Finds', value: 'Excavations since 1994 found black pepper, Indian teak and Tamil inscriptions' },
    ],
    story:
      'The Periplus of the Erythraean Sea, a merchant’s guide of the 1st century AD, describes the run from Berenike to India on the monsoon. Roman ships sailed in July and came home in winter.\n\nExcavations by Steven Sidebotham and Willeke Wendrich found the largest store of black pepper known from the Roman world, in a temple courtyard, along with teak from India. From Berenike caravans carried the goods 12 days across the desert to the Nile.',
    wiki: 'Berenice Troglodytica',
  }),
  stop({
    id: 'silk-alexandria',
    routeId: 'maritime-silk',
    name: 'Alexandria',
    place: 'Mediterranean coast, Egypt',
    lat: 31.2,
    lon: 29.92,
    date: 'c. AD 50',
    dateWhat: 'Roman Egypt’s great entrepôt',
    ancient: { year: 50, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Where the spices of India were loaded for Rome.',
    facts: [
      { label: 'On the route', value: 'Western terminus: from here goods sailed on to Rome and the Mediterranean' },
      { label: 'Landmarks', value: 'The Pharos and the Royal Library (see Wonders & Sacred Sites)' },
      { label: 'Trade', value: 'Pepper, cinnamon, silk and gems in; grain, wine and coin out' },
    ],
    story:
      'Pliny the Elder complained that India, China and Arabia drained the Roman Empire of a hundred million sesterces a year. Much of that trade came through Alexandria, the second city of the empire.\n\nThe great harbour under the Pharos was also where Egypt’s grain fleet set out for Rome, so Indian spices often travelled on in the holds of grain ships.',
    wiki: 'Alexandria',
  }),

  // --- Phoenician Tin & Mediterranean Trade -----------------------------------------
  stop({
    id: 'phoenician-tyre',
    routeId: 'phoenician-tin',
    name: 'Tyre',
    place: 'South Lebanon',
    lat: 33.27,
    lon: 35.2,
    date: 'c. 1000 BC',
    dateWhat: 'Tyre leads the Phoenician cities',
    ancient: { year: -999, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The island city of purple dye and cedar ships.',
    facts: [
      { label: 'On the route', value: 'Home port of the network' },
      { label: 'Trade', value: 'Tyrian purple from murex shells, cedar, glass and metalwork' },
      { label: 'Kings', value: 'Hiram I, ally of Solomon, about 970 BC' },
    ],
    story:
      'Tyre stood on an island off the Lebanese coast, safe from land armies. Its dyers crushed murex snails for a purple so costly it became the colour of kings.\n\nTyre’s merchants founded colonies across the Mediterranean, Carthage the greatest of them. Alexander the Great took the city in 332 BC only by building a causeway to the island.',
    wiki: 'Tyre, Lebanon',
  }),
  stop({
    id: 'phoenician-carthage',
    routeId: 'phoenician-tin',
    name: 'Carthage',
    place: 'Gulf of Tunis, Tunisia',
    lat: 36.85,
    lon: 10.32,
    date: 'c. 814 BC',
    dateWhat: 'Founded from Tyre (traditional date)',
    ancient: { year: -813, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Tyre’s “new city”, which became a sea power in its own right.',
    facts: [
      { label: 'On the route', value: 'Central Mediterranean hub between east and west' },
      { label: 'Founded', value: 'By tradition in 814 BC by Elissa (Dido) of Tyre' },
      { label: 'Harbour', value: 'A circular naval harbour with sheds for some 200 warships' },
    ],
    story:
      'Qart-hadasht, “new city”, grew into the master of the western Mediterranean, with trading posts in Sicily, Sardinia, Spain and Africa. Its circular inner harbour, the Cothon, can still be traced.\n\nThe Carthaginian Hanno sailed down the coast of West Africa, and Himilco north to the tin lands. Rome destroyed the city in 146 BC.',
    wiki: 'Ancient Carthage',
  }),
  stop({
    id: 'phoenician-pillars',
    routeId: 'phoenician-tin',
    name: 'Pillars of Hercules',
    place: 'Strait of Gibraltar',
    lat: 35.97,
    lon: -5.6,
    date: 'c. 1000 BC',
    dateWhat: 'Phoenicians pass into the Atlantic',
    ancient: { year: -999, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The edge of the ancient world, which Phoenician ships sailed through.',
    facts: [
      { label: 'On the route', value: 'The gate from the Mediterranean to the Atlantic' },
      { label: 'The pillars', value: 'The Rock of Gibraltar and Jebel Musa (or Monte Hacho) across the strait' },
      { label: 'Current', value: 'Surface water flows in from the Atlantic; ships leaving had to work against it' },
    ],
    story:
      'To the Greeks the Pillars of Hercules marked the end of the world; the Phoenicians simply sailed past them, keeping their routes secret. The surface current flows steadily into the Mediterranean, so getting out needed a fair wind.\n\nBeyond lay Gadir, the silver of Tartessos and the long voyage north to the tin islands.',
    wiki: 'Pillars of Hercules',
  }),
  stop({
    id: 'phoenician-gadir',
    routeId: 'phoenician-tin',
    name: 'Cádiz (Gadir)',
    place: 'Bay of Cádiz, Spain',
    lat: 36.53,
    lon: -6.29,
    date: 'c. 800 BC',
    dateWhat: 'Phoenician Gadir flourishing (founding date debated)',
    ancient: { year: -799, month: 7, day: 1, note: ERA_ONLY },
    lede: 'One of the oldest cities of western Europe, founded by Tyre beyond the Pillars.',
    facts: [
      { label: 'On the route', value: 'Atlantic base of the network, outside the Strait of Gibraltar' },
      { label: 'Founded', value: 'Tradition says 1104 BC; archaeology finds the Phoenicians here by the 9th–8th century BC' },
      { label: 'Trade', value: 'Silver from Tartessos and the Rio Tinto mines, tuna, and tin from the north' },
    ],
    story:
      'Gadir, “the walled place”, was built on islands off the Spanish coast, with a great temple of Melqart, the god of Tyre. From here the Phoenicians traded with Tartessos, the silver kingdom of the Guadalquivir.\n\nGadir was the starting point for voyages into the Atlantic, north to the tin lands and south along Africa.',
    wiki: 'Cádiz',
  }),
  stop({
    id: 'phoenician-cornwall',
    routeId: 'phoenician-tin',
    name: 'Cornwall (Ictis)',
    place: 'St Michael’s Mount, Cornwall, England',
    lat: 50.116,
    lon: -5.477,
    date: 'c. 320 BC',
    dateWhat: 'Pytheas visits the tin coast',
    ancient: { year: -319, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The far end of the tin trade, at the edge of the known world.',
    facts: [
      { label: 'On the route', value: 'Source of tin for bronze' },
      { label: 'Ictis', value: 'Diodorus describes a tidal island where tin was traded; St Michael’s Mount is the favourite candidate' },
      { label: 'Evidence', value: 'Whether Phoenicians sailed here themselves, or bought Cornish tin through middlemen, is debated' },
    ],
    story:
      'Bronze needs tin, and the richest European sources lay in Cornwall and Brittany. Diodorus Siculus, drawing on Pytheas, describes the Britons carting tin across to an island at low tide, where merchants bought it.\n\nGreek writers spoke of the Cassiterides, the “tin islands”, whose location the Phoenicians kept secret. Tin ingots of Cornish origin have been found in a Bronze Age wreck off Israel.',
    wiki: 'Ictis',
  }),

  // --- Viking North Atlantic --------------------------------------------------------
  stop({
    id: 'viking-bergen',
    routeId: 'viking-atlantic',
    name: 'Bergen & the Norwegian Fjords',
    place: 'Western Norway',
    lat: 60.39,
    lon: 5.32,
    date: 'c. 870',
    dateWhat: 'Settlers leave western Norway for Iceland',
    lede: 'The fjord coast from which the North Atlantic settlers set out.',
    facts: [
      { label: 'On the route', value: 'Home waters of the North Atlantic voyages' },
      { label: 'Ships', value: 'The knarr, a broad, deep cargo ship sailed by a crew of a dozen or so' },
      { label: 'Bergen', value: 'Founded as a town about 1070, at the heart of the old west-coast trade' },
    ],
    story:
      'Land was short in the fjords of western Norway, and from the late 9th century families sailed west, many said to be escaping the rule of Harald Fairhair. Bergen, founded as a town around 1070, later became the hub of the Norwegian fish trade.\n\nThe settlers navigated by sun, stars, birds, whales and the colour of the sea, in open ships that carried livestock as well as people.',
    wiki: 'Bergen',
  }),
  stop({
    id: 'viking-shetland',
    routeId: 'viking-atlantic',
    name: 'Shetland (Unst)',
    place: 'Baltasound, Unst, Shetland',
    lat: 60.756,
    lon: -0.848,
    date: 'c. 850',
    dateWhat: 'Norse farms spread across Shetland',
    lede: 'Britain’s northernmost island, thought to be the Vikings’ first landfall in the North Atlantic.',
    facts: [
      { label: 'On the route', value: 'A day or two’s sail west of Bergen, the first stop on the way to the Faroes' },
      { label: 'Longhouses', value: 'At least 60 on Unst, the highest density of rural Viking sites anywhere, Scandinavia included' },
      { label: 'Excavated', value: 'Longhouses at Hamar, Underhoull and Belmont' },
    ],
    story:
      'Sailing west from the fjords of Norway, the first land a Norse ship met was Shetland, and its northernmost island, Unst, is thought to have been the first footfall. Norse settlers took over the islands in the 9th century, and Shetland stayed Norwegian until it was pledged to the Scottish crown in 1469; its place names are still almost all Norse.\n\nFrom here the stepping stones ran on to the Faroes and Iceland.',
    wiki: 'Unst',
  }),
  stop({
    id: 'viking-faroes',
    routeId: 'viking-atlantic',
    name: 'Faroe Islands',
    place: 'Tórshavn, Faroe Islands',
    lat: 62.01,
    lon: -6.77,
    date: 'c. 870',
    dateWhat: 'Norse settlement',
    lede: 'The first stepping stone, two days’ sail from Norway.',
    facts: [
      { label: 'On the route', value: 'Between Norway and Iceland' },
      { label: 'Assembly', value: 'Tórshavn’s Tinganes, seat of one of the oldest parliaments in the world' },
      { label: 'Earlier visitors', value: 'Irish monks may have reached the islands first' },
    ],
    story:
      'The Faroes were settled by Norse farmers in the 9th century, perhaps after Irish hermits. The Færeyinga saga tells their story.\n\nFor ships bound for Iceland the islands were a landmark: a sailing guide of the time told navigators to pass far enough south of the Faroes that the sea appeared halfway up the mountains.',
    wiki: 'Faroe Islands',
  }),
  stop({
    id: 'viking-reykjavik',
    routeId: 'viking-atlantic',
    name: 'Reykjavík',
    place: 'Faxaflói, Iceland',
    lat: 64.15,
    lon: -21.94,
    date: 'c. 874',
    dateWhat: 'Ingólfr Arnarson settles (traditional date)',
    lede: 'Iceland’s first farm, by tradition, where the high-seat pillars washed ashore.',
    facts: [
      { label: 'On the route', value: 'Between the Faroes and Greenland' },
      { label: 'Founder', value: 'Ingólfr Arnarson, by the Book of Settlements, about 874' },
      { label: 'Evidence', value: 'Excavations in central Reykjavík found a longhouse and a wall dated around 871' },
    ],
    story:
      'The Landnámabók tells how Ingólfr threw his high-seat pillars overboard and settled where they came ashore, at a bay full of steam from hot springs: Reykjavík, “smoky bay”.\n\nIceland’s settlers founded the Althing in 930, and from Iceland Erik the Red sailed west to explore Greenland in 982.',
    wiki: 'Reykjavík',
  }),
  stop({
    id: 'viking-brattahlid',
    routeId: 'viking-atlantic',
    name: 'Brattahlíð (Greenland)',
    place: 'Qassiarsuk, Eriksfjord, Greenland',
    lat: 61.15,
    lon: -45.52,
    date: 'c. 985',
    dateWhat: 'Erik the Red founds the Eastern Settlement',
    lede: 'Erik the Red’s farm at the head of Eriksfjord.',
    facts: [
      { label: 'On the route', value: 'Between Iceland and Vinland' },
      { label: 'Founded', value: 'About 985, when Erik led some 25 ships from Iceland; 14 arrived' },
      { label: 'Church', value: 'Thjodhild’s church, built by Erik’s wife, the first in the Americas' },
    ],
    story:
      'Exiled from Iceland, Erik the Red explored south-west Greenland and gave it an inviting name to draw settlers. The Norse colony lasted some 450 years, trading walrus ivory and polar bear skins to Europe.\n\nFrom Brattahlíð Erik’s son Leif sailed west to Helluland, Markland and Vinland about the year 1000.',
    wiki: 'Brattahlíð',
  }),
  stop({
    id: 'viking-lanse',
    routeId: 'viking-atlantic',
    name: 'L’Anse aux Meadows (Vinland)',
    place: 'Northern Newfoundland, Canada',
    lat: 51.596,
    lon: -55.533,
    date: '1021',
    dateWhat: 'Norse timber felled (tree-ring date)',
    lede: 'The western end of the stepping stones, and the only proven Norse site in the Americas.',
    facts: [
      { label: 'On the route', value: 'Western terminus; the gateway to the Vinland of the sagas' },
      { label: 'Dated', value: 'Wood cut with metal tools in 1021, fixed by a solar storm in the tree rings' },
      { label: 'See also', value: 'Vinland & L’Anse aux Meadows in Wonders & Sacred Sites' },
    ],
    story:
      'Eight Norse turf buildings at L’Anse aux Meadows, found by Helge and Anne Stine Ingstad in 1960, show that Norse ships reached North America five centuries before Columbus.\n\nThe camp was used only briefly. Greenland was too small and too far to sustain a colony against the people already living in the new land.',
    wiki: "L'Anse aux Meadows",
  }),

  // --- Frankincense & Petra Caravan Trail -------------------------------------------
  stop({
    id: 'incense-khor-rori',
    routeId: 'frankincense',
    name: 'Khor Rori (Sumhuram)',
    place: 'Dhofar, Oman',
    lat: 17.04,
    lon: 54.44,
    date: 'c. 100 BC',
    dateWhat: 'Sumhuram founded by Hadramawt',
    ancient: { year: -99, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The frankincense harbour of Dhofar, where the resin began its journey.',
    facts: [
      { label: 'On the route', value: 'Southern terminus, in the land where frankincense trees grow' },
      { label: 'Kingdom', value: 'Founded by the kingdom of Hadramawt in the 1st century BC' },
      { label: 'Heritage', value: 'Part of the UNESCO “Land of Frankincense” site' },
    ],
    story:
      'Frankincense trees (Boswellia sacra) grow on the dry hills of Dhofar, and the resin is still collected by scraping the bark. At Khor Rori, a walled town on a lagoon, Hadramawt stored it for shipment by sea and by camel.\n\nInscriptions at the town gate record its founding, and the excavated storerooms still held traces of resin.',
    wiki: 'Khor Rori',
  }),
  stop({
    id: 'incense-marib',
    routeId: 'frankincense',
    name: 'Marib',
    place: 'Ma’rib Governorate, Yemen',
    lat: 15.42,
    lon: 45.34,
    date: 'c. 400 BC',
    dateWhat: 'Saba controls the incense trade',
    ancient: { year: -399, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Capital of Saba, the biblical Sheba, behind its great dam.',
    facts: [
      { label: 'On the route', value: 'The Sabaean capital, where caravans gathered for the north' },
      { label: 'The dam', value: 'An earthen dam about 580 m long, one of the wonders of ancient engineering' },
      { label: 'Temple', value: 'The Mahram Bilqis, temple of the moon god Almaqah' },
    ],
    story:
      'The kingdom of Saba grew rich on the incense trade and fed its people from fields watered by the Great Dam of Marib. Its queen, in the Bible’s account, brought Solomon spices, gold and precious stones.\n\nThe dam’s final collapse, around AD 570, is remembered in the Quran and is said to have scattered the tribes of southern Arabia.',
    wiki: 'Maʿrib',
  }),
  stop({
    id: 'incense-hegra',
    routeId: 'frankincense',
    name: 'Hegra (Mada’in Salih)',
    place: 'AlUla, Saudi Arabia',
    lat: 26.79,
    lon: 37.95,
    date: 'c. AD 1',
    dateWhat: 'Nabataean tombs carved',
    ancient: { year: 1, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Petra’s southern sister, with 111 tombs cut into the sandstone.',
    facts: [
      { label: 'On the route', value: 'The Nabataeans’ southern outpost on the caravan road' },
      { label: 'Tombs', value: '111 monumental tombs, many dated by inscriptions to 1 BC – AD 75' },
      { label: 'Heritage', value: 'Saudi Arabia’s first UNESCO World Heritage Site (2008)' },
    ],
    story:
      'Hegra was the Nabataeans’ largest settlement after Petra, controlling the caravan road through the northern Hejaz. Its tombs, carved into isolated sandstone outcrops, often carry inscriptions naming the owner and the year.\n\nWater came from more than 130 wells dug down into the sandstone.',
    wiki: 'Hegra (Madaʾin Salih)',
  }),
  stop({
    id: 'incense-petra',
    routeId: 'frankincense',
    name: 'Petra',
    place: 'Ma’an Governorate, Jordan',
    lat: 30.33,
    lon: 35.44,
    date: 'c. AD 1',
    dateWhat: 'Nabataean Petra at its height',
    ancient: { year: 1, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The Nabataean capital that grew rich on caravan tolls.',
    facts: [
      { label: 'On the route', value: 'The great clearing house of the incense road' },
      { label: 'See also', value: 'Petra in Wonders & Sacred Sites' },
      { label: 'End', value: 'Annexed by Rome in AD 106 as the province of Arabia Petraea' },
    ],
    story:
      'Caravans from the south rested at Petra and paid for water, protection and the right to pass. Strabo described the city’s wealth and its foreign residents.\n\nFrom Petra the incense went on west to Gaza and the sea, or north to Damascus.',
    wiki: 'Petra',
  }),
  stop({
    id: 'incense-gaza',
    routeId: 'frankincense',
    name: 'Gaza',
    place: 'Mediterranean coast, Gaza Strip',
    lat: 31.52,
    lon: 34.45,
    date: 'c. 100 BC',
    dateWhat: 'Mediterranean outlet of the incense road',
    ancient: { year: -99, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Where the caravans met the Mediterranean ships.',
    facts: [
      { label: 'On the route', value: 'Northern terminus: incense was shipped on to Greece, Egypt and Rome' },
      { label: 'Port', value: 'Anthedon and Gaza’s harbour, Maiumas' },
      { label: 'Trade', value: 'Frankincense and myrrh, later wine from the Gaza vineyards' },
    ],
    story:
      'Gaza was the Mediterranean end of the incense road, where the camel loads were sold to merchants for shipment across the sea. Herodotus knew it as a great city.\n\nIts markets were so important that Alexander the Great besieged it for two months in 332 BC, and sent home a shipload of frankincense from the spoils.',
    wiki: 'Gaza City',
  }),
]

export const findTradeRoute = (id: string) => TRADE_ROUTES.find((r) => r.id === id)
export const tradeRouteOf = (stopId: string) => {
  const s = TRADE_STOPS.find((x) => x.id === stopId)
  return s ? findTradeRoute(s.routeId) : undefined
}

/** Whether a route was in use in the year (always, with the Era Slider off). */
export const routeInEra = (r: TradeRoute, on: boolean, year: number) => !on || (year >= r.years[0] && year <= r.years[1])
