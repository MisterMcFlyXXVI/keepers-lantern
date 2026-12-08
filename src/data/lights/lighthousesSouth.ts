import type { Lighthouse } from '../types'

/**
 * Lights of the southern oceans, Africa, the Indian Ocean, Asia and the Pacific,
 * and the lost Pharos of Alexandria. Written from standard histories; a light
 * characteristic or dimension that could not be confirmed is left out.
 */
export const LIGHTHOUSES_SOUTH: Lighthouse[] = [
  // --- South America --------------------------------------------------------
  {
    id: 'les-eclaireurs',
    name: 'Les Éclaireurs Lighthouse',
    place: 'Beagle Channel, off Ushuaia, Tierra del Fuego, Argentina',
    lat: -54.8714,
    lon: -68.0975,
    built: 1920,
    character: 'Fl W 10s',
    heightM: 11,
    story:
      'A squat red-and-white tower on a rocky islet in the Beagle Channel, a few miles east of Ushuaia, Les Éclaireurs was first lit on 1 December 1920. Its rocks are crowded with cormorants and sea lions, and the tour boats from Ushuaia circle it all day in summer.\n\nIt is often called the “Lighthouse at the End of the World”, but that title belongs to the light of San Juan de Salvamento on Isla de los Estados, the one Jules Verne wrote about. Les Éclaireurs guards the inner channel that Darwin and FitzRoy surveyed in the Beagle in 1833.',
    keepers:
      'The light has been automatic for most of its life and is closed to visitors; the Argentine Navy services it from Ushuaia.',
    wreckLore:
      'On 22 January 1930 the German cruise liner Monte Cervantes struck an uncharted rock near the lighthouse and listed heavily. All her passengers were taken off safely to Ushuaia, but her captain, Theodor Dreyer, was lost when she rolled over during a salvage attempt.',
  },
  {
    id: 'evangelistas',
    name: 'Evangelistas Lighthouse',
    place: 'Islotes Evangelistas, Pacific entrance of the Strait of Magellan, Chile',
    lat: -52.4,
    lon: -75.1,
    built: '18 Sep 1896',
    character: 'Fl W 10s',
    story:
      'Four bare islets at the western mouth of the Strait of Magellan take the full swell of the Southern Ocean. The light on the highest of them was first lit in September 1896 and was designed by George Slight, the Scottish engineer who built Chile’s lighthouse service.\n\nFor a ship coming in from the Pacific, Evangelistas is the first light of the strait: the sign that the open ocean is behind and the sheltered channels ahead.',
    keepers:
      'Chilean Navy keepers serve here in one of the loneliest postings in the world. There is no harbour; stores and people are hoisted up the cliff by crane when the sea allows, and relief ships have waited weeks offshore for a calm day.',
    wreckLore:
      'The approaches are among the stormiest on any trade route, in the belt of westerly gales that sailors called the Furious Fifties. Before the Panama Canal, every steamer that took the strait passed under this light.',
  },
  {
    id: 'cabo-polonio',
    name: 'Cabo Polonio Lighthouse',
    place: 'Cabo Polonio, Rocha, Uruguay',
    lat: -34.4056,
    lon: -53.7756,
    built: 1881,
    character: 'Fl W 12s',
    heightM: 26,
    story:
      'A white tower first lit in 1881 stands on a rocky point among high sand dunes. The village around it has no road and no mains electricity; visitors arrive by truck across the dunes. Below the light lives one of South America’s largest colonies of sea lions and fur seals.\n\nThe cape is said to take its name from a Spanish ship called the Polonio that was lost on the point in the eighteenth century.',
    wreckLore:
      'The low coast of Rocha, with its offshore islets and shifting sands, has wrecked many ships bound for the River Plate. The lighthouse was built to mark the turn into the estuary’s approaches.',
  },
  {
    id: 'cabo-virgenes',
    name: 'Cabo Vírgenes Lighthouse',
    place: 'Atlantic entrance of the Strait of Magellan, Santa Cruz, Argentina',
    lat: -52.3336,
    lon: -68.3553,
    built: 1904,
    character: 'Fl W 5s',
    story:
      'The cape at the Atlantic mouth of the strait was named by Ferdinand Magellan, who reached it on 21 October 1520, the feast of St Ursula and her eleven thousand virgins. The lighthouse on the cliff top was first lit in 1904 and marks the border between Argentina and Chile.\n\nA large colony of Magellanic penguins nests on the slopes below the tower.',
    wreckLore:
      'Ships entering the strait meet tides that run at several knots and banks that move. The cape is the first landfall for vessels coming south along the Patagonian coast.',
  },

  // --- Africa & the Indian Ocean ---------------------------------------------
  {
    id: 'green-point',
    name: 'Green Point Lighthouse',
    place: 'Mouille Point, Cape Town, South Africa',
    lat: -33.9008,
    lon: 18.4006,
    built: 1824,
    character: 'Fl W 10s',
    heightM: 16,
    story:
      'First lit in 1824, Green Point is the oldest lighthouse still working in South Africa. It stands on the Atlantic shore of Cape Town at the entrance to Table Bay, painted in bold red-and-white diagonal stripes so it can be picked out against the city by day.\n\nIts fog signal, which moaned across the city on misty nights, earned the station the nickname “Moaning Minnie”.',
    wreckLore:
      'Table Bay was a notorious anchorage in the winter north-westerlies. In the great gale of 1865 the steamer Athens was driven ashore at Mouille Point and lost with all hands, within sight of crowds who could do nothing to help.',
  },
  {
    id: 'roman-rock',
    name: 'Roman Rock Lighthouse',
    place: 'False Bay, off Simon’s Town, South Africa',
    lat: -34.1811,
    lon: 18.4597,
    built: '16 Sep 1861',
    heightM: 14,
    story:
      'Roman Rock is a cast-iron tower bolted to a small rock in False Bay, at the entrance to the naval anchorage of Simon’s Town. First lit in 1861, it is the only lighthouse in South Africa built on a rock in the sea.\n\nIts iron sections were made in England and assembled on a rock that is awash at high tide, a task that took several years.',
    keepers:
      'Its keepers lived in the tower itself, rowed out from Simon’s Town, until the light was automated.',
    wreckLore:
      'The rock lies in the main approach to the Royal Navy’s old Cape station, used by warships on the route to India for more than a century.',
  },
  {
    id: 'swakopmund',
    name: 'Swakopmund Lighthouse',
    place: 'Swakopmund, Erongo, Namibia',
    lat: -22.6787,
    lon: 14.5249,
    built: 1902,
    character: 'Fl (2) W 10s',
    heightM: 21,
    story:
      'Built in 1902, when Swakopmund was the port of German South West Africa, the tower was first 11 metres tall and was raised to 21 metres a few years later. With its red-and-white bands it stands over the beach at the edge of the Namib Desert.\n\nNorth of the town begins the Skeleton Coast, where the cold Benguela Current brings thick fog onto a shore of dunes that run straight into the sea.',
    wreckLore:
      'The Skeleton Coast is lined with the bones of ships. The steamer Eduard Bohlen ran aground in fog in 1909; the desert has since advanced so far that her hull now lies hundreds of metres inland among the dunes.',
  },
  {
    id: 'cape-guardafui',
    name: 'Francesco Crispi Lighthouse (Cape Guardafui)',
    place: 'Cape Guardafui, Bari, Somalia',
    lat: 11.82,
    lon: 51.28,
    built: 1924,
    status: 'Disused; the tower stands abandoned.',
    story:
      'Cape Guardafui is the tip of the Horn of Africa, where the Gulf of Aden opens into the Indian Ocean. The Italian colonial government built the lighthouse in 1924 and named it after the statesman Francesco Crispi; its tower was shaped like a fasces, the bundle of rods that was the emblem of Mussolini’s regime.\n\nThe Greeks of the first century knew the cape as the Promontory of Spices, the turning point of the trade to India in the Periplus of the Erythraean Sea.',
    wreckLore:
      'The monsoon currents set ships onto this cape at night, and many were lost before the light was built. In recent decades the waters around the Horn became the hunting ground of Somali pirates.',
  },
  {
    id: 'ile-aux-fouquets',
    name: 'Île aux Fouquets Lighthouse',
    place: 'Grand Port, Mauritius',
    lat: -20.4053,
    lon: 57.7686,
    built: 1864,
    status: 'No longer in service; the tower is a heritage site.',
    story:
      'A stone tower on a small island in the lagoon of Grand Port, on the south-east coast of Mauritius, built by the British in 1864. It marked the passes through the reef into the harbour where the Dutch first landed on the island in 1598.\n\nThe island, also called Île au Phare, is now part of a protected marine area visited by boat from Mahébourg.',
    wreckLore:
      'In August 1810 the reefs of Grand Port saw the only French naval victory of the Napoleonic Wars to be inscribed on the Arc de Triomphe: two British frigates ran aground in the narrow passes and were lost.',
  },
  {
    id: 'brothers-island',
    name: 'Big Brother Lighthouse',
    place: 'El Akhawein (The Brothers), Red Sea, Egypt',
    lat: 26.3125,
    lon: 34.8461,
    built: 1883,
    character: 'Fl W 5s',
    story:
      'The Brothers are two tiny islands in the middle of the Red Sea, rising from water more than a kilometre deep. The British built a stone lighthouse on Big Brother in 1883, in the years after the Suez Canal opened, to mark the islands for ships on the route to India.\n\nToday they are among the most famous dive sites in the world, with walls of soft coral and visits from oceanic whitetip and thresher sharks.',
    keepers:
      'An Egyptian military detachment lives on the island and keeps the light; divers come ashore only with permission.',
    wreckLore:
      'Two wrecks lie on Big Brother’s reef: the cargo steamer Numidia, which struck it in 1901 on her way to Calcutta, and the supply ship Aida, lost in 1957 while bringing relief to the lighthouse.',
  },

  // --- Asia & the Pacific -----------------------------------------------------
  {
    id: 'waglan',
    name: 'Waglan Lighthouse',
    place: 'Waglan Island, Hong Kong',
    lat: 22.1806,
    lon: 114.3033,
    built: '9 May 1893',
    character: 'Fl (2) W 20s',
    story:
      'Waglan Island marks the eastern approach to Hong Kong harbour. Its iron lighthouse was first lit in 1893 by the Chinese Maritime Customs, at a time when the island was not yet British, and it passed to Hong Kong when the New Territories were leased in 1898.\n\nIt is one of five lighthouses in Hong Kong built before the Second World War. The island also has a weather station whose wind readings are used in Hong Kong’s typhoon warnings.',
    wreckLore:
      'Every ship approaching Hong Kong from the east, from the clippers of the opium trade to modern container ships, has passed under this light.',
  },
  {
    id: 'gap-rock',
    name: 'Gap Rock Lighthouse',
    place: 'Gap Rock, southern approaches to Hong Kong',
    lat: 22.1167,
    lon: 114.0236,
    built: 1892,
    story:
      'A granite tower on a small, steep rock about 30 km south of Hong Kong Island, first lit in 1892. It guards the southern approach to the Pearl River and Hong Kong, a route crowded with shipping for more than a century.\n\nThe rock also had a weather and signal station that reported approaching typhoons.',
    keepers:
      'Keepers were landed by boat and lived on a rock so small that supplies had to be hoisted up from the landing.',
    wreckLore:
      'The open sea south of Hong Kong lies in the path of typhoons crossing the South China Sea, and the rock was often the first station to feel them.',
  },
  {
    id: 'cape-daguilar',
    name: 'Cape D’Aguilar Lighthouse',
    place: 'Cape D’Aguilar, Hong Kong Island',
    lat: 22.2083,
    lon: 114.2581,
    built: '6 Apr 1875',
    character: 'Fl W 15s',
    story:
      'First lit in 1875, Cape D’Aguilar is the oldest surviving lighthouse in Hong Kong and a declared monument. It stands at the south-east corner of Hong Kong Island and was built by the colonial government after shipowners complained about the lack of lights on the approaches.\n\nIts light was later moved to a modern structure nearby, and the old granite tower stands within a marine reserve.',
    wreckLore:
      'Before the lights were built, the islands and rocks around Hong Kong caught many ships coming in at night or in fog.',
  },
  {
    id: 'cijin',
    name: 'Kaohsiung (Cijin) Lighthouse',
    place: 'Qihou Mountain, Cijin, Kaohsiung, Taiwan',
    lat: 22.6158,
    lon: 120.2653,
    built: 1918,
    character: 'Fl (4) W 30s',
    story:
      'A white tower on a hill above the entrance to Kaohsiung harbour. The first lighthouse here was built in 1883 under the Qing dynasty; the present tower dates from 1918, during the Japanese period, when the port was being enlarged.\n\nKaohsiung grew into one of the largest container ports in Asia, and the lighthouse looks down on the narrow channel that every ship must use.',
    wreckLore:
      'The Taiwan Strait is short but rough: the north-east monsoon funnels between the island and the mainland, raising steep seas over its shallow banks.',
  },
  {
    id: 'horsburgh',
    name: 'Horsburgh Lighthouse',
    place: 'Pedra Branca, eastern entrance of the Singapore Strait',
    lat: 1.3302,
    lon: 104.4057,
    built: 1851,
    character: 'Fl W 10s',
    story:
      'Built on the rock of Pedra Branca between 1847 and 1851, the lighthouse is named after James Horsburgh, hydrographer to the East India Company, whose sailing directions guided a generation of ships to China. It was designed by John Turnbull Thomson, Government Surveyor of the Straits Settlements.\n\nIn 2008 the International Court of Justice ruled that the rock belongs to Singapore, partly because Britain and then Singapore had built and run the light for over 150 years.',
    wreckLore:
      'Pedra Branca lies where ships from the South China Sea turn into the Singapore Strait, one of the busiest waterways in the world. Before the light, many were wrecked on its rocks and the reefs around it.',
  },
  {
    id: 'galle',
    name: 'Galle Lighthouse',
    place: 'Galle Fort, Sri Lanka',
    lat: 6.024,
    lon: 80.2194,
    built: 1939,
    character: 'Fl (2) W 15s',
    heightM: 26,
    story:
      'Galle was the main port of Ceylon for centuries, fortified by the Portuguese and then the Dutch. The first lighthouse in the fort was built by the British in 1848; it burned in 1934, and the present white tower on the ramparts was built in 1939.\n\nThe fort is a World Heritage Site and still a living town of narrow streets, churches and mosques inside the Dutch walls.',
    wreckLore:
      'The bay outside the fort holds wrecks from every era of its trade, including the Dutch East Indiaman Avondster, lost in 1659. In December 2004 the Indian Ocean tsunami swept through Galle’s new town; the old fort’s walls saved many inside.',
  },
  {
    id: 'alappuzha',
    name: 'Alappuzha Lighthouse',
    place: 'Alappuzha (Alleppey), Kerala, India',
    lat: 9.4936,
    lon: 76.3236,
    built: 1862,
    character: 'Fl W 15s',
    story:
      'Built in 1862 in the kingdom of Travancore, the lighthouse served Alleppey, then a busy port for pepper, coir and other produce of the backwaters. Its first light burned coconut oil.\n\nThe red-and-white tower stands a little back from the beach in the town; there is a small museum of lighthouse equipment at its foot.',
    wreckLore:
      'The Malabar Coast has a long, low shoreline with few landmarks, and during the south-west monsoon the sea runs high onto its beaches. Alleppey is famous for its mudbanks, which calm the surf so that ships could load even in the monsoon.',
  },
  {
    id: 'cape-otway',
    name: 'Cape Otway Lightstation',
    place: 'Great Otway National Park, Victoria, Australia',
    lat: -38.8564,
    lon: 143.5114,
    built: 1848,
    status: 'Decommissioned in 1994; a small solar light nearby took its place.',
    story:
      'First lit in 1848, Cape Otway is the oldest surviving lighthouse on mainland Australia. It stands on a cliff above the western entrance to Bass Strait, which emigrant ships from Britain had to thread, often after months without a sight of land.\n\nThe gap between Cape Otway and King Island was called the “Eye of the Needle”.',
    keepers:
      'The keepers and their families lived in stone cottages at the station, cut off by dense forest; for years supplies came by sea or along a rough track.',
    wreckLore:
      'The coast to the west is called the Shipwreck Coast. In 1845 the emigrant ship Cataraqui was wrecked on King Island with the loss of about 400 lives, Australia’s worst civilian shipwreck; it hastened the building of this light. The Loch Ard went down nearby in 1878.',
  },
  {
    id: 'low-head',
    name: 'Low Head Lighthouse',
    place: 'Mouth of the Tamar River, Tasmania, Australia',
    lat: -41.0544,
    lon: 146.7864,
    built: 1888,
    character: 'Fl (3) W 30s',
    story:
      'A light station was established at Low Head in 1833 to guide ships into the Tamar River and up to Launceston. The present brick tower was built in 1888.\n\nIts fog signal, a diaphone installed in 1929, is still sounded on special occasions; Low Head also has the oldest pilot station in Australia.',
    wreckLore:
      'The Tamar’s entrance is narrow, with reefs and strong tides, and its approaches lie open to the westerly gales of Bass Strait.',
  },
  {
    id: 'nugget-point',
    name: 'Nugget Point Lighthouse',
    place: 'The Catlins, Otago, New Zealand',
    lat: -46.4486,
    lon: 169.8158,
    built: '4 Jul 1870',
    character: 'Fl (2) W 12s',
    story:
      'First lit in 1870, the lighthouse stands at the end of a narrow ridge, above a scatter of sea-stacks that early sailors thought looked like gold nuggets. It is one of the oldest lighthouses in New Zealand.\n\nFur seals, sea lions and yellow-eyed penguins live on the rocks below.',
    wreckLore:
      'The Catlins coast caught ships bound for the gold ports of Otago; the nearby wrecks gave names to several points on the coast.',
  },

  // --- The ancient world ------------------------------------------------------
  {
    id: 'pharos-alexandria',
    primaryQuote: { text: 'Sostratus, son of Dexiphanes, of Cnidus, to the Saviour Gods, on behalf of those who sail the seas.', attribution: 'The architect’s dedication on the Pharos, as recorded by Lucian, How to Write History, 62' },
    name: 'Pharos of Alexandria (site)',
    place: 'Citadel of Qaitbay, Alexandria, Egypt',
    lat: 31.214,
    lon: 29.8856,
    built: 'c. 280 BC',
    status: 'Destroyed by earthquakes; the last of its stones went into the Citadel of Qaitbay, built 1477–1479.',
    story:
      'The Pharos was one of the Seven Wonders of the Ancient World: a tower on the island of Pharos at the mouth of Alexandria’s harbour, completed under Ptolemy II around 280 BC and credited to the architect Sostratus of Cnidus. Ancient writers describe three stages, square, octagonal and round, rising well over 100 metres, with a fire at the top.\n\nIt stood for some 1,500 years. Earthquakes damaged it repeatedly, and by the fourteenth century it was a ruin. Its name lives on in the word for lighthouse in many languages: phare, faro, farol. Divers have found great blocks and statues on the harbour floor that may come from it.',
    wreckLore:
      'Alexandria’s coast is flat and featureless, which is why a tower was needed at all. The harbour floor around the old island is one of the richest underwater archaeological sites in the Mediterranean.',
  },
]
