import type { MaritimePoi } from './maritimeLandmarks'

/**
 * Wonders of the World — Ancient, Modern & Lost: 24 curated monuments, and 7
 * speculated biblical and Near Eastern sites, and 8 archaeoastronomy monuments
 * whose sky on the event date is the sky they were aligned with, and 14 lost
 * cities and Silk Road / Sahara caravan oases, inland and coastal, drawn by components/WondersLayer.tsx.
 *
 * Each entry says how sure the map can be of where the wonder stood:
 * - `exact`: the monument stands, or its excavated footprint is known.
 * - `destroyed-known`: the wonder is gone, but its site is known (or narrowed to
 *   a few candidate spots, drawn as `uncertaintyPolygons`).
 * - `estimated-zone`: no one has found it; the map draws a dotted, cross-hatched
 *   search zone for each serious candidate instead of pretending to a pin.
 *
 * The wonders join the curated maritime atlas as the `wonder` category, so
 * search, Spatial Crossovers, Saved Treasures, Surprise Me, On This Day and the
 * sky on the event date all reach them. Dates before AD 100 use `ancient`
 * (a proleptic Julian date with an astronomical year: 2560 BC is -2559); where
 * only the era is known the sky is shown for 1 July, and the note says so.
 */

export type WonderCertainty = 'exact' | 'destroyed-known' | 'estimated-zone'

/**
 * The wonder's category in the curated atlas. The first three answer to the
 * World Wonders switch and its sub-pills; speculated biblical sites have their
 * own switch.
 */
export type WonderCategory = 'ancient-wonder' | 'modern-wonder' | 'lost-legend' | 'biblical-speculated' | 'sky-monument' | 'lost-city' | 'norse-site'

export const WONDER_CATEGORIES: WonderCategory[] = ['ancient-wonder', 'modern-wonder', 'lost-legend', 'biblical-speculated', 'sky-monument', 'lost-city', 'norse-site']

/** One dotted, cross-hatched candidate zone: a GeoJSON Polygon's rings ([lon, lat]). */
export interface UncertaintyPolygon {
  /** The candidate, e.g. "Babylon / Hillah, Iraq — traditional site". */
  label: string
  /** Why this candidate is drawn: who proposed it and on what evidence. */
  note?: string
  coordinates: [number, number][][]
}

/** The text a speculated biblical site rests on, for the reading's callout. */
export interface TextualTradition {
  /** The passages, e.g. "Exodus 19–20; Deuteronomy 5". */
  source: string
  /** How the text and the ground meet, in a paragraph or two. */
  summary: string
}

export interface Wonder extends MaritimePoi {
  category: WonderCategory
  certainty: WonderCertainty
  /** The year the Historic Era Slider files it under (negative for BC). */
  built: number
  /** Why the boundary is drawn as it is: shown under the Cartographic Certainty badge. */
  certaintyNote: string
  uncertaintyPolygons?: UncertaintyPolygon[]
  /** The zoom search and Surprise Me fly to (wide zones need more sky). */
  zoom: number
  /** Speculated biblical sites: the text behind them. */
  tradition?: TextualTradition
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

const ERA_ONLY = 'Only the era is known: the sky is shown for 1 July of the traditional year, as a proleptic Julian date.'

export const WONDERS: Wonder[] = [
  // --- The Seven Wonders of the Ancient World ------------------------------------
  {
    id: 'great-pyramid',
    model3d: {
      title: "Capstone of King Khufu's Subsidiary Pyramid",
      source: 'Giza Archaeological Scan',
      modelId: '460b8cbddbad4f93af6dba11e70c5404',
      viewerUrl: 'https://sketchfab.com/3d-models/capstone-of-king-khufus-subsidiary-pyramid-460b8cbddbad4f93af6dba11e70c5404',
      kind: 'scan',
    },
    primaryQuote: { text: 'Twenty years were spent in erecting the pyramid itself.', attribution: 'Herodotus, Histories, 2.124 (trans. George Rawlinson)', year: 'c. 430 BC' },
    category: 'ancient-wonder',
    certainty: 'exact',
    built: -2560,
    zoom: 13,
    name: 'Great Pyramid of Giza',
    place: 'Giza Plateau, Cairo, Egypt',
    lat: 29.9792,
    lon: 31.1342,
    date: 'c. 2560 BC',
    dateWhat: 'Completed (traditional date)',
    ancient: { year: -2559, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The oldest of the Seven Wonders, and the only one still standing.',
    facts: [
      { label: 'Built for', value: 'Khufu (Cheops), second king of the Fourth Dynasty' },
      { label: 'Size', value: 'About 146.6 m tall when finished; roughly 2.3 million limestone and granite blocks' },
      { label: 'Alignment', value: 'Sides set to the cardinal points to within a fraction of a degree' },
    ],
    story:
      'For nearly four thousand years the Great Pyramid was the tallest thing people had built. Its sides face north, south, east and west with an accuracy that still impresses surveyors, probably set by watching stars turn about the pole. In Khufu’s day the pole star was Thuban, in Draco, and the long descending passage points up toward where it circled.\n\nThe narrow shafts that leave the King’s Chamber have been read as aimed at stars too: the southern one at about where Orion’s Belt crossed the meridian around 2500 BC, a star group the Egyptians tied to Osiris. Egyptologists still debate whether those shafts were meant as star sights or served the king’s soul in a more general way. Open the sky on the event date to see Thuban near the pole and Orion low in the south.',
    wiki: 'Great Pyramid of Giza',
    certaintyNote: 'The pyramid stands. Its footprint is surveyed to the centimetre, so the marker is drawn solid.',
  },
  {
    id: 'hanging-gardens',
    category: 'ancient-wonder',
    certainty: 'estimated-zone',
    built: -600,
    zoom: 6,
    name: 'Hanging Gardens of Babylon',
    place: 'Babylon (Hillah) or Nineveh (Mosul), Iraq',
    lat: 32.5422,
    lon: 44.4209,
    approx: true,
    date: 'c. 600 BC',
    dateWhat: 'Built (traditional date)',
    ancient: { year: -599, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The one ancient wonder no one has ever found.',
    facts: [
      { label: 'Traditionally built by', value: 'Nebuchadnezzar II, for a homesick Median queen (Amytis, in later Greek sources)' },
      { label: 'Described by', value: 'Berossus, Diodorus, Strabo, Philo of Byzantium and others, all writing centuries later' },
      { label: 'Rival theory', value: 'Sennacherib’s palace garden at Nineveh, about 700 BC (Stephanie Dalley, 2013)' },
    ],
    story:
      'Greek and Roman writers describe terraces of trees rising like a theatre beside a royal palace, watered by machines that lifted water from the river below. Yet Babylonian records, which list Nebuchadnezzar’s building works in detail, never mention a garden, and excavators at Babylon have found nothing that settles it. Robert Koldewey’s vaulted rooms in the Southern Palace were once a favourite candidate, but they now look more like storerooms.\n\nThe Oxford Assyriologist Stephanie Dalley argues that the gardens were at Nineveh, 450 km to the north. King Sennacherib boasted in his inscriptions of a palace garden and of casting great bronze screws to raise water, and he built a canal system whose stone aqueduct at Jerwan still stands. Later writers, she suggests, confused one Mesopotamian capital for another. Both candidate zones are drawn on the globe.',
    wiki: 'Hanging Gardens of Babylon',
    certaintyNote:
      'No remains have been identified anywhere. The map shows two search zones: the traditional site in Babylon’s palace quarter, and Sennacherib’s Nineveh, where Dalley places the gardens.',
    uncertaintyPolygons: [
      { label: 'Babylon / Hillah — traditional site', coordinates: ellipse(44.4209, 32.5422, 2.6, 2.2) },
      { label: 'Nineveh / Mosul — Sennacherib’s water-screw garden', coordinates: ellipse(43.1528, 36.3594, 2.8, 2.4) },
    ],
  },
  {
    id: 'pharos-alexandria',
    category: 'ancient-wonder',
    certainty: 'destroyed-known',
    built: -280,
    zoom: 13,
    name: 'Lighthouse of Alexandria (Pharos)',
    place: 'Eastern Harbour, Alexandria, Egypt',
    lat: 31.214,
    lon: 29.8856,
    date: 'c. 280 BC',
    dateWhat: 'Completed',
    ancient: { year: -279, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The first great lighthouse, and the one every later light was named after.',
    facts: [
      { label: 'Built under', value: 'Ptolemy I Soter and Ptolemy II Philadelphus; architect Sostratus of Cnidus' },
      { label: 'Height', value: 'Perhaps 100 m or more, in three tiers: square, octagonal and round' },
      { label: 'Fate', value: 'Ruined by earthquakes in the 10th–14th centuries; its stones went into the Citadel of Qaitbay (1477)' },
    ],
    story:
      'On the island of Pharos, guarding the entrance to Alexandria’s harbours, the Ptolemies raised a tower so famous that its name became the word for lighthouse in Greek, Latin and the Romance languages. A fire burned at its top, and later writers claimed a great mirror threw its light far out to sea.\n\nEarthquakes cracked and toppled it over several centuries; the Arab traveller Ibn Battuta found it too ruined to enter in 1349. In 1994 divers led by Jean-Yves Empereur mapped thousands of blocks, colossal statues and sphinxes on the harbour floor beside Fort Qaitbay. This is a coastal crossover: the reading links the Pharos light, the Citadel of Qaitbay, the harbour floor’s wrecks and the Battle of the Nile in Aboukir Bay, all within a few miles.',
    wiki: 'Lighthouse of Alexandria',
    certaintyNote:
      'The tower is gone, but its site is known: the eastern tip of Pharos, under and beside the Citadel of Qaitbay. The dashed ring marks where it stood.',
  },
  {
    id: 'colossus-rhodes',
    primaryQuote: { text: 'Even as it lies, it excites our wonder and admiration. Few men can clasp the thumb in their arms.', attribution: 'Pliny the Elder, Natural History, 34.18, on the fallen Colossus (trans. Bostock and Riley)', year: 'AD 77' },
    category: 'ancient-wonder',
    certainty: 'destroyed-known',
    built: -280,
    zoom: 12,
    name: 'Colossus of Rhodes',
    place: 'Rhodes, Dodecanese, Greece',
    lat: 36.4511,
    lon: 28.227,
    approx: true,
    date: 'c. 280 BC',
    dateWhat: 'Completed',
    ancient: { year: -279, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A bronze sun god taller than a lighthouse, standing for only 54 years.',
    facts: [
      { label: 'Sculptor', value: 'Chares of Lindos, a pupil of Lysippos' },
      { label: 'Height', value: 'About 70 cubits, roughly 33 m' },
      { label: 'Fate', value: 'Snapped at the knees by an earthquake in 226 BC; its fragments lay on the ground for some 900 years' },
    ],
    story:
      'The Rhodians built the statue of their sun god Helios to celebrate surviving the siege of Demetrius Poliorcetes, paying for it, the story goes, by selling the siege engines he left behind. Twelve years in the making, it was cast in bronze plates over an iron frame weighted with stone.\n\nThe famous picture of the Colossus straddling the harbour mouth is a medieval invention: a statue that size could not have stood with its legs across the entrance, and it would have fallen into the sea. Scholars now argue between two sites, the harbour of Mandraki and the acropolis on Monte Smith, near the temple of Helios. Both candidates are drawn on the globe.',
    wiki: 'Colossus of Rhodes',
    certaintyNote:
      'The statue is gone and its exact footing has never been found. Its city is certain, so the ring is dashed; two candidate sites are hatched: Mandraki Harbour and the acropolis.',
    uncertaintyPolygons: [
      { label: 'Mandraki Harbour — traditional site', coordinates: ellipse(28.227, 36.4511, 0.45, 0.4) },
      { label: 'Acropolis (Monte Smith) — temple of Helios', coordinates: ellipse(28.2105, 36.4402, 0.5, 0.42) },
    ],
  },
  {
    id: 'temple-artemis',
    category: 'ancient-wonder',
    certainty: 'destroyed-known',
    built: -550,
    zoom: 14,
    name: 'Temple of Artemis at Ephesus',
    place: 'Selçuk, İzmir Province, Turkey',
    lat: 37.9497,
    lon: 27.3639,
    date: 'c. 550 BC',
    dateWhat: 'Begun',
    ancient: { year: -549, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A forest of marble columns that Antipater rated above all the others.',
    facts: [
      { label: 'Patron', value: 'King Croesus of Lydia paid for many of the columns of the archaic temple' },
      { label: 'Size', value: 'About 115 by 46 m, with some 127 columns in the rebuilt temple, said Pliny' },
      { label: 'Fate', value: 'Burned by Herostratus in 356 BC, rebuilt, damaged by Goths in AD 268, then quarried away' },
    ],
    story:
      'Antipater of Sidon, who drew up one of the earliest lists of wonders, wrote that once he had seen the house of Artemis rising to the clouds, the others were put in the shade. The first great marble temple was begun around 550 BC; on the night in 356 BC when a man named Herostratus burned it to make his name immortal, Alexander the Great was said to be born.\n\nThe Ephesians rebuilt it even larger. Its stones were carried off over the centuries, and the site was lost in a marsh until the engineer John Turtle Wood found it in 1869, after six years of digging. A single column, pieced together from fragments, now stands in a reedy pool.',
    wiki: 'Temple of Artemis',
    certaintyNote: 'Only foundations and one re-erected column remain, but the footprint was excavated. The dashed ring marks the temple platform.',
  },
  {
    id: 'mausoleum-halicarnassus',
    category: 'ancient-wonder',
    certainty: 'destroyed-known',
    built: -351,
    zoom: 14,
    name: 'Mausoleum at Halicarnassus',
    place: 'Bodrum, Muğla Province, Turkey',
    lat: 37.0379,
    lon: 27.4241,
    date: 'c. 351 BC',
    dateWhat: 'Completed',
    ancient: { year: -350, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A tomb so grand that every great tomb since has borne its owner’s name.',
    facts: [
      { label: 'Built for', value: 'Mausolus, satrap of Caria, and his sister-wife Artemisia II' },
      { label: 'Sculptors', value: 'Scopas, Bryaxis, Timotheus and Leochares, one to each side' },
      { label: 'Fate', value: 'Brought down by earthquakes; the Knights of St John burned and reused its stones for Bodrum Castle' },
    ],
    story:
      'Rising perhaps 45 m above the harbour town, the tomb stacked a stepped pyramid on a colonnade on a tall base, crowned by a four-horse chariot in marble. Four of the finest sculptors of Greece each took a side, and the story goes they kept working after their patrons died, for their own glory.\n\nBy the 15th century earthquakes had left little standing, and the Knights Hospitaller took the remaining blocks to strengthen their Castle of St Peter across the bay; carved slabs can still be seen in its walls. Charles Newton excavated the site in 1856–57, and the great statues he shipped home are in the British Museum.',
    wiki: 'Mausoleum at Halicarnassus',
    certaintyNote: 'The foundations are excavated and open to visitors. The building itself is gone, so its ring is dashed.',
  },
  {
    id: 'zeus-olympia',
    category: 'ancient-wonder',
    certainty: 'destroyed-known',
    built: -435,
    zoom: 14,
    name: 'Statue of Zeus at Olympia',
    place: 'Olympia, Elis, Greece',
    lat: 37.6379,
    lon: 21.63,
    date: 'c. 435 BC',
    dateWhat: 'Completed',
    ancient: { year: -434, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A seated god of ivory and gold, so large his head nearly touched the roof.',
    facts: [
      { label: 'Sculptor', value: 'Phidias, who had made the Athena Parthenos in Athens' },
      { label: 'Height', value: 'About 12 m, seated on a cedar throne inlaid with ebony, gold and precious stones' },
      { label: 'Fate', value: 'Lost in the 5th century AD, at Olympia or in a palace fire at Constantinople' },
    ],
    story:
      'Inside the temple of Zeus, the god sat enthroned with a figure of Victory in one hand and a sceptre in the other, his skin of ivory and his robe of beaten gold. Visitors said the statue made the temple seem too small: had Zeus stood up, he would have lifted the roof.\n\nIn the 1950s German archaeologists dug up Phidias’s workshop beside the temple, with moulds for the golden drapery and a little cup inscribed “I belong to Pheidias”. What became of the statue is uncertain: one account says it was carried to Constantinople and burned in the Palace of Lausus around AD 475.',
    wiki: 'Statue of Zeus at Olympia',
    certaintyNote: 'The statue is lost, but the temple that held it and Phidias’s workshop are excavated. The dashed ring marks the temple.',
  },

  // --- The New Seven Wonders & iconic inland landmarks ----------------------------
  {
    id: 'petra',
    model3d: {
      title: 'Petra: Al-Khazneh, the Treasury',
      source: 'Global Digital Heritage',
      modelId: '966b88f5768d43ed9ebf4cc726c42f3d',
      viewerUrl: 'https://sketchfab.com/3d-models/al-khazneh-petra-jordan-966b88f5768d43ed9ebf4cc726c42f3d',
    },
    category: 'modern-wonder',
    certainty: 'exact',
    built: 1,
    zoom: 13,
    name: 'Petra',
    place: 'Ma’an Governorate, Jordan',
    lat: 30.3222,
    lon: 35.4515,
    date: 'c. AD 1',
    dateWhat: 'Treasury carved (reign of Aretas IV)',
    ancient: { year: 1, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A rose-red caravan city cut into the cliffs of a desert canyon.',
    facts: [
      { label: 'Built by', value: 'The Nabataeans, Arab traders who ran the incense roads' },
      { label: 'Best known', value: 'Al-Khazneh, the Treasury, at the end of the narrow gorge of the Siq' },
      { label: 'Reached by Europeans', value: 'Johann Ludwig Burckhardt, in disguise, in 1812' },
    ],
    story:
      'Petra grew rich on frankincense, myrrh and spice carried by camel from Arabia to the Mediterranean. Its people carved temples and tombs into the soft sandstone and caught every flash flood in dams, channels and cisterns, so a city of perhaps 20,000 could live in the desert.\n\nThe Treasury’s facade, probably a royal tomb of the time of Aretas IV, greets visitors at the end of the Siq. Rome annexed the kingdom in AD 106, trade moved to the sea, and earthquakes did the rest. Petra was named one of the New Seven Wonders in 2007.',
    wiki: 'Petra',
    certaintyNote: 'The city stands and is mapped. The marker is drawn solid.',
  },
  {
    id: 'chichen-itza',
    model3d: {
      title: 'Chichén Itzá: El Caracol, the observatory',
      source: 'CyArk',
      modelId: 'a55462a123db498d8351ca45054cab85',
      viewerUrl: 'https://sketchfab.com/3d-models/chichen-itza-caracol-a55462a123db498d8351ca45054cab85',
    },
    category: 'modern-wonder',
    certainty: 'exact',
    built: 1000,
    zoom: 14,
    name: 'Chichén Itzá (El Castillo)',
    place: 'Yucatán, Mexico',
    lat: 20.6829,
    lon: -88.5686,
    date: 'c. 1000',
    dateWhat: 'El Castillo’s last phase built',
    lede: 'A step pyramid where a shadow serpent crawls down the stair at the equinox.',
    facts: [
      { label: 'Built by', value: 'The Maya, with strong ties to central Mexico' },
      { label: 'Temple of Kukulcán', value: '91 steps on each of four sides, plus the top platform: 365, one for each day' },
      { label: 'Alignment', value: 'Near the equinoxes, the afternoon sun casts a serpent of light and shadow down the north stair' },
    ],
    story:
      'Chichén Itzá was one of the great cities of the Maya lowlands, growing around a sacred sinkhole, the Cenote Sagrado, into which offerings and people were thrown. El Castillo, the pyramid of the feathered serpent Kukulcán, holds an older pyramid inside it, and perhaps an older one still.\n\nOn spring and autumn afternoons the corners of its nine terraces throw a row of triangles of light onto the side of the northern stair, joining the stone serpent head at its foot. Whether the builders meant it is debated, but thousands come to watch. It was named one of the New Seven Wonders in 2007.',
    wiki: 'El Castillo, Chichen Itza',
    certaintyNote: 'The pyramid stands. The marker is drawn solid.',
  },
  {
    id: 'machu-picchu',
    category: 'modern-wonder',
    certainty: 'exact',
    built: 1450,
    zoom: 13,
    name: 'Machu Picchu',
    place: 'Cusco Region, Peru',
    lat: -13.1631,
    lon: -72.545,
    date: 'c. 1450',
    dateWhat: 'Built for Pachacuti',
    lede: 'An Inca royal estate on a saddle of mountain above the Urubamba.',
    facts: [
      { label: 'Built for', value: 'Probably the emperor Pachacuti, as a royal estate' },
      { label: 'Altitude', value: 'About 2,430 m' },
      { label: 'Made known abroad', value: 'By Hiram Bingham in 1911, guided by local farmers who lived there' },
    ],
    story:
      'Inca masons shaped granite blocks to fit without mortar so closely that a blade will not go between them, and built in a way that let walls ride out earthquakes. Terraces climb the slopes on every side, and the Intihuatana stone and the Temple of the Sun track the sun’s turning points.\n\nThe Spanish never found it. It was abandoned around the time of the conquest and known only to local people until Bingham’s expedition brought it to the world. It was named one of the New Seven Wonders in 2007.',
    wiki: 'Machu Picchu',
    certaintyNote: 'The citadel stands. The marker is drawn solid.',
  },
  {
    id: 'colosseum',
    model3d: {
      title: 'The Colosseum: aerial photogrammetry model',
      source: 'Néstor F. Marqués',
      modelId: '544c64b6445e4899a17350c949b7766a',
      viewerUrl: 'https://sketchfab.com/3d-models/coliseo-de-roma-roman-colosseum-544c64b6445e4899a17350c949b7766a',
      kind: 'scan',
    },
    category: 'modern-wonder',
    certainty: 'exact',
    built: 80,
    zoom: 15,
    name: 'The Colosseum',
    place: 'Rome, Italy',
    lat: 41.8902,
    lon: 12.4922,
    date: 'AD 80',
    dateWhat: 'Inaugurated by Titus',
    ancient: { year: 80, month: 7, day: 1, note: 'Only the year of the opening games is recorded: the sky is shown for 1 July AD 80.' },
    lede: 'The largest amphitheatre the Romans ever built.',
    facts: [
      { label: 'Built by', value: 'Vespasian, finished by his son Titus; Domitian added the underground' },
      { label: 'Crowd', value: 'Perhaps 50,000 spectators, shaded by a vast awning worked by sailors' },
      { label: 'Opening', value: '100 days of games in AD 80' },
    ],
    story:
      'The Flavian Amphitheatre rose on the site of Nero’s private lake, a gift of public entertainment from a new dynasty. Its 80 arched entrances let a full crowd leave in minutes. Below the arena a maze of passages and lifts brought animals and scenery up through trapdoors.\n\nEarthquakes, and centuries of use as a quarry, took away the southern side. It was named one of the New Seven Wonders in 2007.',
    wiki: 'Colosseum',
    certaintyNote: 'The amphitheatre stands. The marker is drawn solid.',
  },
  {
    id: 'taj-mahal',
    category: 'modern-wonder',
    certainty: 'exact',
    built: 1632,
    zoom: 15,
    name: 'Taj Mahal',
    place: 'Agra, Uttar Pradesh, India',
    lat: 27.1751,
    lon: 78.0421,
    date: '1632',
    dateWhat: 'Construction begun',
    lede: 'A marble tomb raised by an emperor for his wife.',
    facts: [
      { label: 'Built for', value: 'Mumtaz Mahal, by her husband the Mughal emperor Shah Jahan' },
      { label: 'Built', value: 'Begun 1632; the whole complex finished around 1653' },
      { label: 'Workforce', value: 'About 20,000 craftsmen, under the architect Ustad Ahmad Lahauri' },
    ],
    story:
      'Mumtaz Mahal died in 1631 giving birth to her fourteenth child. Shah Jahan built her tomb on the bank of the Yamuna in white Makrana marble inlaid with jasper, jade and lapis lazuli, set in a garden laid out as an image of paradise.\n\nThe minarets lean very slightly outward, so that in an earthquake they would fall away from the tomb. Shah Jahan, deposed by his son, is said to have spent his last years looking at it from the Agra Fort. It was named one of the New Seven Wonders in 2007.',
    wiki: 'Taj Mahal',
    certaintyNote: 'The tomb stands. The marker is drawn solid.',
  },
  {
    id: 'great-wall',
    category: 'modern-wonder',
    certainty: 'exact',
    // Deliberate split: `built` (220 BC, Qin Shi Huang joins the earlier walls) sets when the
    // wonder appears under the Era Slider; `date` (1505) is the Ming Badaling section at this pin.
    built: -220,
    zoom: 11,
    name: 'Great Wall of China (Badaling & Jinshanling)',
    place: 'North of Beijing, China',
    lat: 40.3597,
    lon: 116.02,
    date: '1505',
    dateWhat: 'Badaling section built (Ming)',
    lede: 'Walls of rammed earth and brick strung for thousands of kilometres along the northern frontier.',
    facts: [
      { label: 'First walls', value: 'From the 7th century BC; Qin Shi Huang linked them after 221 BC' },
      { label: 'The wall you see', value: 'Mostly Ming: Badaling in 1505, Jinshanling under Qi Jiguang from 1567' },
      { label: 'Length', value: 'About 21,196 km of walls of every age, by China’s 2012 survey' },
    ],
    story:
      'There is no single Great Wall but many, built and abandoned over two thousand years to hold the steppe peoples at bay. The brick wall with watchtowers that visitors climb today is the Ming dynasty’s, built after the Mongols had been driven out and feared to return.\n\nBadaling, the most visited stretch, guarded the pass to Beijing. Jinshanling, 130 km to the north-east, was rebuilt by the general Qi Jiguang and keeps its rugged towers and obstacle walls. The pin marks Badaling. The Era Slider files the wall under its first walls; the sky is shown for Badaling’s building.',
    wiki: 'Great Wall of China',
    certaintyNote: 'The wall stands. The marker is drawn solid at Badaling.',
  },
  {
    id: 'christ-redeemer',
    category: 'modern-wonder',
    certainty: 'exact',
    built: 1931,
    zoom: 14,
    name: 'Christ the Redeemer',
    place: 'Corcovado, Rio de Janeiro, Brazil',
    lat: -22.9519,
    lon: -43.2105,
    date: '12 Oct 1931',
    dateWhat: 'Inaugurated',
    lede: 'A concrete Christ with open arms, 700 m above Guanabara Bay.',
    facts: [
      { label: 'Designed by', value: 'Heitor da Silva Costa, with the sculptor Paul Landowski and the engineer Albert Caquot' },
      { label: 'Height', value: '30 m, on an 8 m pedestal; arms spanning 28 m' },
      { label: 'Built of', value: 'Reinforced concrete faced with a mosaic of soapstone tiles' },
    ],
    story:
      'The statue was built over nine years on the granite peak of Corcovado, its parts carried up by the mountain railway. Its face was sculpted in France by the Romanian sculptor Gheorghe Leonida. The soapstone skin was chosen because it weathers well, but lightning still chips the head and fingers several times a year.\n\nFrom the top, the view takes in the whole of Rio and the entrance to its bay, which sailors have used as a landmark since the 16th century. It was named one of the New Seven Wonders in 2007.',
    wiki: 'Christ the Redeemer (statue)',
    certaintyNote: 'The statue stands. The marker is drawn solid.',
  },
  {
    id: 'angkor-wat',
    model3d: {
      title: 'Angkor Wat: photogrammetry scan of the temple',
      source: 'Graphic Solutions',
      modelId: '86a97678ae6d4f41a14c13d77990f223',
      viewerUrl: 'https://sketchfab.com/3d-models/angkor-wat-temple-cambodia-86a97678ae6d4f41a14c13d77990f223',
    },
    category: 'modern-wonder',
    certainty: 'exact',
    built: 1113,
    zoom: 13,
    name: 'Angkor Wat',
    place: 'Siem Reap, Cambodia',
    lat: 13.4125,
    lon: 103.867,
    date: 'c. 1113',
    dateWhat: 'Begun under Suryavarman II',
    lede: 'The largest religious monument in the world, a temple-mountain in a moat.',
    facts: [
      { label: 'Built for', value: 'King Suryavarman II, first as a temple to Vishnu' },
      { label: 'Size', value: 'About 162 hectares, within a moat 190 m wide' },
      { label: 'Alignment', value: 'Faces west; at the spring equinox the sun rises over the central tower from the causeway' },
    ],
    story:
      'Angkor Wat is a model of the universe in stone: the central tower is Mount Meru, the home of the gods, the walls are the mountains at the edge of the world and the moat is the ocean. Its galleries hold some of the longest continuous bas-reliefs anywhere, including the Churning of the Sea of Milk.\n\nIt was never wholly abandoned and became a Buddhist temple, which is why it survived when much of Angkor fell to the forest.',
    wiki: 'Angkor Wat',
    certaintyNote: 'The temple stands. The marker is drawn solid.',
  },
  {
    id: 'stonehenge',
    model3d: {
      title: 'Stonehenge: photogrammetry scan of the stone circle',
      source: 'Graphic Solutions',
      modelId: '7e7febabef2045a68755cc39c8c7c91f',
      viewerUrl: 'https://sketchfab.com/3d-models/stonehenge-england-vr-7e7febabef2045a68755cc39c8c7c91f',
    },
    category: 'modern-wonder',
    certainty: 'exact',
    built: -2500,
    zoom: 15,
    name: 'Stonehenge',
    place: 'Salisbury Plain, Wiltshire, England',
    lat: 51.1789,
    lon: -1.8262,
    date: 'c. 2500 BC',
    dateWhat: 'Sarsen circle raised',
    ancient: { year: -2499, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A ring of standing stones framing the midsummer sunrise and the midwinter sunset.',
    facts: [
      { label: 'First phase', value: 'A circular bank and ditch, about 3000 BC' },
      { label: 'Stones', value: 'Sarsens from about 25 km away; bluestones from the Preseli Hills in Wales, 240 km away' },
      { label: 'Alignment', value: 'The axis runs to the midsummer sunrise and the midwinter sunset' },
    ],
    story:
      'Stonehenge was built and rebuilt over some 1,500 years. Its builders dragged sarsen blocks of up to 25 tonnes across Salisbury Plain and shaped them with joints borrowed from carpentry: mortise and tenon, tongue and groove.\n\nIts main axis follows the Avenue to the north-east, where the sun rises on midsummer morning, and the opposite way to the midwinter sunset, which may have mattered more to its makers. Thousands gather inside it at both solstices.',
    wiki: 'Stonehenge',
    certaintyNote: 'The stones stand. The marker is drawn solid.',
  },
  {
    id: 'hagia-sophia',
    category: 'modern-wonder',
    certainty: 'exact',
    built: 537,
    zoom: 15,
    name: 'Hagia Sophia',
    place: 'Istanbul, Turkey',
    lat: 41.0086,
    lon: 28.9802,
    date: '27 Dec 537',
    dateWhat: 'Dedicated',
    lede: 'A dome that seemed, said Procopius, to hang from heaven on a golden chain.',
    facts: [
      { label: 'Built for', value: 'The emperor Justinian I; architects Anthemius of Tralles and Isidore of Miletus' },
      { label: 'Built in', value: 'Under six years, 532–537' },
      { label: 'Since', value: 'Cathedral, mosque from 1453, museum from 1934, mosque again from 2020' },
    ],
    story:
      'After riots burned the old church in 532, Justinian rebuilt it on a scale no one had tried. The dome, ringed with forty windows, seems to float on light; it fell in an earthquake in 558 and was rebuilt higher.\n\nFor nearly a thousand years it was the largest cathedral in the world. When Constantinople fell in 1453 Mehmed II made it a mosque, adding minarets; its mosaics were covered, and some have since been uncovered again.',
    wiki: 'Hagia Sophia',
    certaintyNote: 'The building stands. The marker is drawn solid.',
  },
  {
    id: 'borobudur',
    category: 'modern-wonder',
    certainty: 'exact',
    built: 800,
    zoom: 14,
    name: 'Borobudur',
    place: 'Magelang, Central Java, Indonesia',
    lat: -7.6079,
    lon: 110.2038,
    date: 'c. 800',
    dateWhat: 'Built under the Sailendra kings',
    lede: 'A Buddhist mountain of stone, climbed as a pilgrimage from earth to enlightenment.',
    facts: [
      { label: 'Built by', value: 'The Sailendra dynasty of Java, 8th–9th century' },
      { label: 'Form', value: 'Nine stacked platforms crowned by a great stupa; 72 pierced stupas each hold a Buddha' },
      { label: 'Reliefs', value: 'About 2,670 carved panels' },
    ],
    story:
      'Pilgrims walk clockwise up through Borobudur’s terraces, past reliefs of the world of desire, the life of the Buddha and the search for wisdom, to the open circular platforms at the top. Seen from the air, the monument is a mandala.\n\nBuried under volcanic ash and jungle for centuries, it was brought back to notice under Thomas Stamford Raffles in 1814, and saved by a great UNESCO restoration in 1975–82.',
    wiki: 'Borobudur',
    certaintyNote: 'The monument stands. The marker is drawn solid.',
  },
  {
    id: 'abu-simbel',
    category: 'modern-wonder',
    certainty: 'exact',
    built: -1264,
    zoom: 14,
    name: 'Abu Simbel',
    place: 'Lake Nasser, Nubia, Egypt',
    lat: 22.3372,
    lon: 31.6258,
    date: 'c. 1264 BC',
    dateWhat: 'Begun under Ramesses II',
    ancient: { year: -1263, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Two temples cut from a cliff, then cut apart and lifted to save them from a lake.',
    facts: [
      { label: 'Built for', value: 'Ramesses II and his queen Nefertari' },
      { label: 'Sun festival', value: 'About 22 February and 22 October, the sunrise reaches the gods in the inner sanctuary' },
      { label: 'Moved', value: '1964–68, in over 1,000 blocks, 65 m higher and 200 m back from the river' },
    ],
    story:
      'Four colossal seated figures of Ramesses, 20 m high, guard the Great Temple, carved to impress the Nubians on Egypt’s southern frontier. Twice a year the rising sun shines down the length of the temple onto statues of Ramesses and the gods, leaving Ptah, god of the underworld, in shadow.\n\nWhen the Aswan High Dam was to drown the valley, UNESCO led a rescue: the temples were sawn into blocks and rebuilt on an artificial hill above the new Lake Nasser. Because of the move, the sun festival now falls about a day later than it once did.',
    wiki: 'Abu Simbel',
    certaintyNote: 'The temples stand, at their new site. The marker is drawn solid.',
  },

  // --- Legendary & disputed sites --------------------------------------------------
  {
    id: 'library-alexandria',
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: -285,
    zoom: 13,
    name: 'Royal Library of Alexandria',
    place: 'Brucheion (Royal Quarter), Alexandria, Egypt',
    lat: 31.2085,
    lon: 29.909,
    approx: true,
    date: 'c. 285 BC',
    dateWhat: 'Founded under the Ptolemies',
    ancient: { year: -284, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The ancient world’s great collection of books, and not one stone of it identified.',
    facts: [
      { label: 'Founded by', value: 'Ptolemy I or Ptolemy II, perhaps on the advice of Demetrius of Phalerum' },
      { label: 'Scholars', value: 'Euclid, Eratosthenes, Aristarchus of Samothrace, Callimachus’ catalogue, the Pinakes' },
      { label: 'Decline', value: 'Fire in Caesar’s war (48 BC), purges of scholars, and the sack of the Brucheion in the 270s AD' },
    ],
    story:
      'The library was part of the Mouseion, a royal research institute in the palace quarter. The Ptolemies are said to have had every ship entering the harbour searched for books, which were copied, with the copies returned. Here Eratosthenes measured the size of the earth.\n\nThe library did not end in a single fire but faded over centuries. Its buildings lay in the Brucheion, the royal quarter by the eastern harbour, much of which is now under the modern city or the sea. In 2004 a Polish-Egyptian team found lecture halls at Kom el-Dikka, but they belong to a later university. The new Bibliotheca Alexandrina stands near the old royal quarter.',
    wiki: 'Library of Alexandria',
    certaintyNote:
      'No building of the library has been found. The hatched zone covers the royal Brucheion quarter where ancient writers place it, partly under the modern city and the eastern harbour.',
    uncertaintyPolygons: [
      {
        label: 'Royal Brucheion Quarter — search zone',
        coordinates: [
          [
            [29.8995, 31.2118],
            [29.9065, 31.2155],
            [29.9165, 31.2135],
            [29.9215, 31.2075],
            [29.9165, 31.2018],
            [29.9045, 31.2012],
            [29.8975, 31.2055],
            [29.8995, 31.2118],
          ],
        ],
      },
    ],
  },
  {
    id: 'lake-guatavita',
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: 1537,
    zoom: 12,
    name: 'Lake Guatavita (El Dorado)',
    place: 'Cundinamarca, Colombia',
    lat: 4.9775,
    lon: -73.777,
    date: '1537',
    dateWhat: 'Spaniards reach the Muisca highlands',
    lede: 'The crater lake where a gilded chief became a legend of a city of gold.',
    facts: [
      { label: 'The rite', value: 'A new Muisca ruler, covered in gold dust, cast offerings into the lake from a raft' },
      { label: 'Drained', value: 'Antonio de Sepúlveda cut a notch in the rim about 1580; a British company tried again in 1898–1910' },
      { label: 'The raft', value: 'A gold model of the ceremony was found at Pasca in 1969 (Museo del Oro, Bogotá)' },
    ],
    story:
      'El Dorado was first a person, el hombre dorado, the gilded man. The chronicler Juan Rodríguez Freyle described how the heir of Guatavita was stripped, covered in sticky earth and gold dust, and rowed out with offerings of gold and emeralds to the middle of the lake.\n\nSpanish treasure hunters lowered the water more than once and found gold, but never the hoard they dreamed of. As the legend grew it moved, into a lost city and a lost kingdom, and sent expeditions into the Orinoco and the Amazon for a century. Colombia has protected the lake since 1965.',
    wiki: 'Lake Guatavita',
    certaintyNote:
      'The lake is known, but the legend’s El Dorado is not a place anyone has found. The hatched zone covers the crater lake and its basin, where the Muisca rite is set.',
    uncertaintyPolygons: [{ label: 'Muisca crater lake & basin', coordinates: ellipse(-73.777, 4.9775, 1.6, 1.8) }],
  },
  {
    id: 'roanoke-colony',
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: 1587,
    zoom: 8,
    name: 'Lost Colony of Roanoke',
    place: 'Roanoke Island & Hatteras Island, North Carolina, USA',
    lat: 35.939,
    lon: -75.71,
    approx: true,
    date: '22 Jul 1587',
    dateWhat: 'Colonists reach Roanoke',
    lede: 'A hundred English settlers, and a single word carved on a post.',
    facts: [
      { label: 'Led by', value: 'John White, governor; his granddaughter Virginia Dare was the first English child born in the Americas' },
      { label: 'Colonists', value: 'About 115 men, women and children' },
      { label: 'The clue', value: '“CROATOAN” carved on a palisade post, found by White on 18 August 1590' },
    ],
    story:
      'White sailed home for supplies in 1587, and the war with Spain kept him away for three years. When he finally returned the settlement was dismantled, with no sign of a fight, and the agreed distress cross was not carved beside the word.\n\nCroatoan was the island (now part of Hatteras) where the friendly Croatoan people lived. Digs near Buxton have found 16th-century English objects; others argue that some colonists went inland to “Site X” near the Chowan River. Both the island fort and the Croatoan search area are drawn on the globe.',
    wiki: 'Roanoke Colony',
    certaintyNote:
      'Where the colony went is unknown. The hatched zones cover the north end of Roanoke Island, where the settlement stood, and the Croatoan (Hatteras) search area.',
    uncertaintyPolygons: [
      { label: 'Roanoke Island — settlement site', coordinates: ellipse(-75.705, 35.935, 4.5, 6) },
      {
        label: 'Croatoan / Hatteras Island — search bounds',
        coordinates: [
          [
            [-75.75, 35.21],
            [-75.62, 35.21],
            [-75.47, 35.28],
            [-75.5, 35.31],
            [-75.6, 35.27],
            [-75.73, 35.25],
            [-75.75, 35.21],
          ],
        ],
      },
    ],
  },
  {
    id: 'vinland',
    category: 'lost-legend',
    certainty: 'exact',
    built: 1021,
    zoom: 5,
    name: 'Vinland & L’Anse aux Meadows',
    place: 'Newfoundland and the Gulf of St Lawrence, Canada',
    lat: 51.5958,
    lon: -55.5331,
    date: '1021',
    dateWhat: 'Norse timber felled (tree-ring date)',
    lede: 'The one proven Norse settlement in the Americas, and the wider Vinland of the sagas.',
    facts: [
      { label: 'Found', value: 'By Helge and Anne Stine Ingstad in 1960' },
      { label: 'Dated', value: 'Wood cut with metal tools in 1021, fixed by a solar storm in the tree rings (2021)' },
      { label: 'Sagas', value: 'The Saga of the Greenlanders and Erik the Red’s Saga: Leif Eriksson, Thorfinn Karlsefni' },
    ],
    story:
      'At L’Anse aux Meadows, on the northern tip of Newfoundland, eight Norse turf buildings were excavated, with iron rivets, a bronze cloak pin and a forge. It was probably a gateway camp rather than Vinland itself, a place to repair ships and gather timber.\n\nButternuts found there do not grow in Newfoundland, so the Norse sailed further south and west, at least to the coasts of the Gulf of St Lawrence, where wild grapes grew. The sagas’ Vinland lay somewhere in that wider zone, drawn on the globe as dotted bounds.',
    wiki: "L'Anse aux Meadows",
    certaintyNote:
      'L’Anse aux Meadows is excavated and certain, so its marker is solid. The Vinland of the sagas is not: the hatched zone covers the Gulf of St Lawrence coasts where butternuts and wild grapes grow.',
    uncertaintyPolygons: [
      {
        label: 'Vinland coast — Gulf of St Lawrence',
        coordinates: [
          [
            [-66.6, 48.3],
            [-64.2, 49.1],
            [-61.2, 48.1],
            [-59.9, 46.6],
            [-61.4, 45.6],
            [-64.0, 45.7],
            [-66.0, 46.5],
            [-66.6, 48.3],
          ],
        ],
      },
    ],
  },
  {
    id: 'ophir-solomon',
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: -950,
    zoom: 5,
    name: 'King Solomon’s Mines & Ophir',
    place: 'Timna Valley, Israel, and the Red Sea coasts',
    lat: 29.787,
    lon: 34.989,
    approx: true,
    date: 'c. 950 BC',
    dateWhat: 'Solomon’s reign (traditional)',
    ancient: { year: -949, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The land of gold that Solomon’s ships sailed to, and copper mines that bear his name.',
    facts: [
      { label: 'Source', value: '1 Kings 9–10: ships from Ezion-geber, on the Red Sea, bring 420 talents of gold from Ophir' },
      { label: 'Timna', value: 'Copper smelting at “Slaves’ Hill” dated to the 10th century BC, probably run by the Edomites' },
      { label: 'Candidates', value: 'Southern Arabia, the Eritrean and Somali coast, Sofala in Mozambique, even India' },
    ],
    story:
      'The Bible tells how Solomon and Hiram of Tyre sent a fleet from the head of the Gulf of Aqaba to Ophir, returning with gold, almug wood and precious stones. No one knows where Ophir was. Most scholars look to the coasts of the southern Red Sea, on either side of the Bab-el-Mandeb; others to East Africa, whose gold reached the sea at Sofala.\n\nThe copper mines in Israel’s Timna Valley were dubbed King Solomon’s Mines in the 1930s. Later digs dated them to Egyptian times and doubted the link, but Erez Ben-Yosef’s work since 2013 shows heavy smelting in the 10th century BC, in Solomon’s era if not under his rule.',
    wiki: 'Ophir',
    certaintyNote:
      'Ophir has never been identified. The hatched zones cover Timna’s copper valley and the southern Red Sea coasts most scholars favour; East Africa’s Sofala coast is a further candidate.',
    uncertaintyPolygons: [
      { label: 'Timna Valley — copper mines', coordinates: ellipse(34.989, 29.787, 6, 8) },
      {
        label: 'Southern Red Sea coasts — Ophir candidate',
        coordinates: [
          [
            [38.6, 18.0],
            [41.0, 18.4],
            [43.1, 15.6],
            [44.4, 12.7],
            [43.2, 11.8],
            [41.8, 13.7],
            [39.5, 15.7],
            [38.6, 18.0],
          ],
        ],
      },
    ],
  },
  // --- Speculated biblical & Near Eastern sites --------------------------------------
  {
    id: 'solomons-temple',
    category: 'biblical-speculated',
    certainty: 'estimated-zone',
    built: -957,
    zoom: 15,
    name: 'Temple of Solomon (First Temple)',
    place: 'Temple Mount / Haram al-Sharif, Jerusalem',
    lat: 31.7781,
    lon: 35.2354,
    approx: true,
    date: 'c. 957 BC',
    dateWhat: 'Completed (traditional biblical dating)',
    ancient: { year: -956, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The house of cedar and cut stone that stood for nearly four centuries, and was never excavated.',
    facts: [
      { label: 'Built by', value: 'King Solomon, with cedar of Lebanon and craftsmen sent by Hiram, king of Tyre' },
      { label: 'In the text', value: 'A house 60 cubits long, 20 wide and 30 high, panelled in cedar and overlaid with gold (1 Kings 6)' },
      { label: 'Destroyed', value: 'By the army of Nebuchadnezzar II of Babylon in 586 BC (some reckon 587)' },
    ],
    story:
      'The books of Kings describe a temple built in seven years on the threshing floor of Araunah, on the hill above the City of David. Hiram of Tyre floated cedar and juniper down the coast in rafts, and Phoenician masons dressed great stones at the quarry so that no hammer was heard at the building site. Its plan, a porch, a hall and an inner sanctuary, matches temples excavated in Syria, such as Ain Dara.\n\nNebuchadnezzar’s commander Nebuzaradan burned it in 586 BC and carried its bronze to Babylon. No excavation has ever been allowed on the Temple Mount, a site holy to Jews and Muslims alike, so no stone of the First Temple has been identified in place. Finds from soil removed from the Mount, and Iron Age walls on the Ophel just to the south, give the setting but not the building itself.',
    wiki: "Solomon's Temple",
    certaintyNote:
      'No remains of the First Temple have been identified, and the Temple Mount cannot be excavated. Two zones are drawn: the Temple Mount, where tradition and most scholars place it, and a minority candidate on the City of David / Ophel ridge just south.',
    tradition: {
      source: '1 Kings 5–9; 2 Chronicles 2–7; 2 Kings 25',
      summary:
        'The Temple is known from the biblical text and from later Jewish memory; no inscription naming it has been found in place. Archaeology supplies the setting: Iron Age Jerusalem on the Ophel, Phoenician building styles, and the Babylonian destruction layer of 586 BC in the city below.',
    },
    uncertaintyPolygons: [
      {
        label: 'Temple Mount / Haram al-Sharif — traditional site',
        note: 'Where Jewish, Christian and Muslim tradition and most archaeologists place the Temple, beneath the platform Herod enlarged. Excavation is not permitted.',
        coordinates: ellipse(35.2354, 31.7781, 0.24, 0.26),
      },
      {
        label: 'City of David / Ophel Ridge — scholarly candidate',
        note: 'A minority view sets the Temple lower down, near the Gihon Spring. The Ophel has 10th–9th-century BC walls and buildings, but none identified as the Temple.',
        coordinates: ellipse(35.2358, 31.7735, 0.13, 0.2),
      },
    ],
  },
  {
    id: 'mount-sinai',
    category: 'biblical-speculated',
    certainty: 'estimated-zone',
    built: -1250,
    zoom: 7,
    name: 'Mount Sinai / Jabal Musa',
    place: 'Sinai Peninsula, Egypt, with candidates in Midian and the Negev',
    lat: 28.5392,
    lon: 33.975,
    approx: true,
    date: 'c. 1250 BC',
    dateWhat: 'Exodus (a common scholarly setting)',
    ancient: { year: -1249, month: 7, day: 1, note: `${ERA_ONLY} The Exodus has no agreed date; 1 Kings 6:1 implies about 1446 BC, many scholars prefer the 13th century.` },
    lede: 'The mountain of the Law, and three places that claim it.',
    facts: [
      { label: 'In the text', value: 'Where Moses received the Ten Commandments (Exodus 19–20); also called Horeb' },
      { label: 'Tradition', value: 'Jabal Musa, revered since at least the 4th century; St Catherine’s Monastery at its foot (6th century)' },
      { label: 'Candidates', value: 'Jabal Musa (Sinai), Jabal al-Lawz (Midian, Saudi Arabia), Har Karkom (Negev, Israel)' },
    ],
    story:
      'Christian hermits settled below Jabal Musa in the early centuries AD, and the emperor Justinian walled the monastery of St Catherine there in the 6th century. Pilgrims still climb the 3,750 Steps of Penitence to watch the sunrise from the 2,285 m summit.\n\nThe Bible never gives Sinai’s position in terms a map can use, and no trace of the Israelites’ camp has been found. Paul’s line that Sinai is “a mountain in Arabia” (Galatians 4:25) and Moses’ years in Midian have led some to Jabal al-Lawz, east of the Gulf of Aqaba. The archaeologist Emmanuel Anati argued for Har Karkom in the Negev, rich in shrines and rock art, though most of it is older than any date proposed for the Exodus.',
    wiki: 'Mount Sinai',
    certaintyNote:
      'There is no archaeological identification of Sinai. Three zones are drawn: the traditional Jabal Musa, and the Jabal al-Lawz and Har Karkom candidates.',
    tradition: {
      source: 'Exodus 19–24; Deuteronomy 5; 1 Kings 19:8; Galatians 4:25',
      summary:
        'The Sinai of the Bible is a place of revelation rather than a surveyed point. Each candidate rests on reading the route of the Exodus a different way: south through the Sinai Peninsula, east across the Gulf of Aqaba into Midian, or north-east into the Negev.',
    },
    uncertaintyPolygons: [
      {
        label: 'Jabal Musa, Sinai — traditional site',
        note: 'Venerated since late antiquity, with St Catherine’s Monastery at its foot.',
        coordinates: ellipse(33.975, 28.5392, 3.6, 3.6),
      },
      {
        label: 'Jabal al-Lawz, Midian — candidate',
        note: 'Proposed from the 1980s by amateur explorers, reading Galatians 4:25 and Moses’ life in Midian. Not supported by excavation.',
        coordinates: ellipse(35.3053, 28.6542, 4, 4),
      },
      {
        label: 'Har Karkom, Negev — candidate',
        note: 'Emmanuel Anati’s proposal, from many cult sites and rock carvings, most of them of the 3rd millennium BC.',
        coordinates: ellipse(34.7458, 30.2889, 3.4, 3.8),
      },
    ],
  },
  {
    id: 'mount-ararat',
    category: 'biblical-speculated',
    certainty: 'estimated-zone',
    built: -1700,
    zoom: 10,
    name: 'Mount Ararat / Noah’s Ark Tradition',
    place: 'Greater Ararat, Ağrı Province, Turkey',
    lat: 39.7022,
    lon: 44.2981,
    approx: true,
    date: 'c. 1700 BC',
    dateWhat: 'Atrahasis flood epic written down',
    ancient: { year: -1699, month: 7, day: 1, note: ERA_ONLY },
    lede: 'A snow-capped volcano that took the name of the land where the Ark came to rest.',
    facts: [
      { label: 'Height', value: '5,137 m, the highest peak in Turkey' },
      { label: 'In the text', value: 'The Ark rests “upon the mountains of Ararat” (Genesis 8:4): Urartu, a whole land, not one peak' },
      { label: 'First recorded ascent', value: 'Friedrich Parrot and Khachatur Abovian, 9 October 1829' },
    ],
    story:
      'The flood story is older than Genesis. The Old Babylonian Atrahasis epic, written down around 1700 BC, and the eleventh tablet of the Epic of Gilgamesh tell of a man warned by a god to build a boat; in Gilgamesh it grounds on Mount Nimush, in the Zagros. Genesis puts the landing in the mountains of Ararat, the kingdom of Urartu around Lake Van, and Syriac and Islamic tradition favour Mount Judi, further south.\n\nThe great volcano took the name later. Since Parrot’s climb, expeditions, aerial photographs and satellite images have chased shapes in the summit ice. None has produced wood or a structure that has stood up to study, and formations such as the Durupınar site below the mountain have proved natural.',
    wiki: "Mount Ararat",
    certaintyNote:
      'There is no archaeological evidence for the Ark. The hatched zone covers the upper slopes and ice cap of Greater Ararat that expeditions have searched, not a located find.',
    tradition: {
      source: 'Genesis 6–9; Atrahasis epic; Epic of Gilgamesh, tablet XI',
      summary:
        'The mountain is a landmark of later tradition, not of the text: Genesis names a region, and older Mesopotamian epics set the landing elsewhere. The zone marks where the modern search has gone.',
    },
    uncertaintyPolygons: [
      {
        label: 'Greater Ararat — upper-elevation search zone',
        note: 'The summit ice cap and high north-western slopes, where most expeditions since the 19th century have looked.',
        coordinates: ellipse(44.2981, 39.7022, 5.2, 4.2),
      },
    ],
  },
  {
    id: 'etemenanki',
    category: 'biblical-speculated',
    certainty: 'destroyed-known',
    built: -590,
    zoom: 15,
    name: 'Tower of Babel / Etemenanki Ziggurat',
    place: 'Babylon, Iraq',
    lat: 32.5363,
    lon: 44.4209,
    date: 'c. 590 BC',
    dateWhat: 'Completed by Nebuchadnezzar II',
    ancient: { year: -589, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The great ziggurat of Babylon, “the house of the foundation of heaven and earth”.',
    facts: [
      { label: 'Name', value: 'Etemenanki, the ziggurat of Marduk, beside his temple Esagila' },
      { label: 'Size', value: 'About 91 m square at the base, and said to be as high, in seven stages' },
      { label: 'Rebuilt by', value: 'Nabopolassar and his son Nebuchadnezzar II, on an older ziggurat' },
    ],
    story:
      'Nabopolassar wrote that Marduk had told him to set the tower’s base on the breast of the underworld and make its top rival the heavens. His son Nebuchadnezzar II finished it with baked bricks and a shrine of blue glazed tiles at the top. A stele now in the Schøyen Collection shows the king beside the stepped tower.\n\nGenesis tells of a city and a tower whose top would reach heaven, and of the scattering of languages; the Hebrew Babel is Babylon, and many scholars see Etemenanki or an earlier ziggurat behind the story. Alexander the Great had it cleared to rebuild, and the bricks were carried away. Robert Koldewey traced its foundations in 1913; today the site is a square, water-filled pit.',
    wiki: 'Etemenanki',
    certaintyNote:
      'The ziggurat’s foundations were excavated, so its site is certain and the ring is dashed. Whether it is the tower of Genesis is a matter of interpretation.',
    tradition: {
      source: 'Genesis 11:1–9',
      summary:
        'Here the ground is certain and the text is the question: Etemenanki is a real, excavated ziggurat; the Babel story is read by many scholars as Israel’s answer to Babylon’s temple-tower.',
    },
  },
  {
    id: 'garden-of-eden',
    category: 'biblical-speculated',
    certainty: 'estimated-zone',
    built: -550,
    zoom: 7,
    name: 'Garden of Eden (Mesopotamian Headwaters Tradition)',
    place: 'Shatt al-Arab basin, southern Iraq',
    lat: 31.0,
    lon: 47.44,
    approx: true,
    date: 'c. 550 BC',
    dateWhat: 'Genesis account in its final form (a scholarly estimate)',
    ancient: { year: -549, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Sacred literary geography: a garden watered by four rivers, two of which still flow.',
    facts: [
      { label: 'In the text', value: 'A river from Eden parts into four: Pishon, Gihon, Hiddekel (Tigris) and Perat (Euphrates) (Genesis 2:10–14)' },
      { label: 'Proposal', value: 'Juris Zarins: the head of the Gulf, with the Karun as Gihon and the dry Wadi al-Batin as Pishon' },
      { label: 'Kind of place', value: 'A literary and theological geography, not an archaeological site' },
    ],
    story:
      'Genesis names two rivers everyone knows, the Tigris and the Euphrates, and two that no one can place. Readers have looked for Eden from Armenia to Ethiopia. One influential suggestion, from the archaeologist Juris Zarins, looks to the head of the Persian Gulf, where the rivers of Mesopotamia and Iran meet and where the sea rose over a fertile plain at the end of the last Ice Age.\n\nMesopotamian myth had its own paradise, Dilmun, “pure and bright”, and the marshes where the Tigris and Euphrates meet near al-Qurnah are still shown to visitors as Eden. The zone on the globe marks this tradition only: there is no physical garden to find.',
    wiki: 'Garden of Eden',
    certaintyNote:
      'Eden is sacred literary geography, not a physical archaeological site. The hatched zone shows the Tigris–Euphrates–Karun headwaters tradition, one of many readings.',
    tradition: {
      source: 'Genesis 2:8–14; Ezekiel 28:13',
      summary:
        'The text offers rivers, not coordinates. This entry maps one reading, the Mesopotamian headwaters at the Shatt al-Arab, because two of its four rivers are known; it does not suggest anything waits there to be dug up.',
    },
    uncertaintyPolygons: [
      {
        label: 'Tigris–Euphrates–Karun confluence — literary candidate',
        note: 'The marshes and rivers of the Shatt al-Arab basin, from al-Qurnah toward the Karun.',
        coordinates: ellipse(47.44, 31.0, 38, 30),
      },
    ],
  },
  {
    id: 'sodom-gomorrah',
    category: 'biblical-speculated',
    certainty: 'estimated-zone',
    built: -2350,
    zoom: 8,
    name: 'Sodom & Gomorrah (Dead Sea Basin)',
    place: 'Dead Sea basin, Jordan',
    lat: 31.254,
    lon: 35.534,
    approx: true,
    date: 'c. 2350 BC',
    dateWhat: 'Bab edh-Dhra destroyed (Early Bronze Age)',
    ancient: { year: -2349, month: 7, day: 1, note: ERA_ONLY },
    lede: 'The cities of the plain, sought at either end of the Dead Sea.',
    facts: [
      { label: 'In the text', value: 'Five “cities of the plain” by the Salt Sea; Sodom and Gomorrah destroyed by fire and brimstone (Genesis 19)' },
      { label: 'Southern candidate', value: 'Bab edh-Dhra and Numeira, walled Early Bronze Age towns excavated by Walter Rast and Thomas Schaub' },
      { label: 'Northern candidate', value: 'Tall el-Hammam, a large Bronze Age city excavated by Steven Collins since 2005' },
    ],
    story:
      'Genesis places the cities in the well-watered plain of the Jordan, near the Salt Sea. In the 1970s Rast and Schaub dug Bab edh-Dhra, with a huge cemetery of shaft tombs and charnel houses, and Numeira to its south. Both towns ended around 2350 BC, Numeira in a fire, and some scholars linked them with the cities of the plain.\n\nOthers read the text as pointing north of the Dead Sea. Steven Collins argues for Tall el-Hammam, destroyed in the Middle Bronze Age; a 2021 paper proposed a cosmic airburst there, a claim that drew strong criticism and published corrections. No inscription names either site.',
    wiki: 'Sodom and Gomorrah',
    certaintyNote:
      'Neither candidate is identified by an inscription. Two zones are drawn: Bab edh-Dhra and Numeira at the south-east of the Dead Sea, and Tall el-Hammam to the north.',
    tradition: {
      source: 'Genesis 13:10–12; 14; 18–19; Deuteronomy 29:23',
      summary:
        'The story is told as a judgement, and the sites are chosen by reading where the “plain of the Jordan” lay. The southern and northern zones each fit part of the text and part of the archaeology.',
    },
    uncertaintyPolygons: [
      {
        label: 'Bab edh-Dhra / Numeira — southern candidate',
        note: 'Walled Early Bronze Age towns on the Lisan side of the Dead Sea, both ended about 2350 BC.',
        coordinates: ellipse(35.534, 31.254, 5, 9),
      },
      {
        label: 'Tall el-Hammam — northern candidate',
        note: 'A Bronze Age city in the Jordan Valley, north-east of the Dead Sea, destroyed in the Middle Bronze Age.',
        coordinates: ellipse(35.673, 31.84, 3.2, 3.2),
      },
    ],
  },
  {
    id: 'yam-suph',
    category: 'biblical-speculated',
    certainty: 'estimated-zone',
    built: -1250,
    zoom: 6,
    name: 'Red Sea / Yam Suph Crossing Candidates',
    place: 'Isthmus of Suez and the Gulf of Aqaba, Egypt',
    lat: 30.33,
    lon: 32.33,
    approx: true,
    date: 'c. 1250 BC',
    dateWhat: 'Exodus (a common scholarly setting)',
    ancient: { year: -1249, month: 7, day: 1, note: `${ERA_ONLY} The Exodus has no agreed date.` },
    lede: 'The “sea of reeds” the Israelites crossed: a marsh lake, or a gulf of the Red Sea?',
    facts: [
      { label: 'In the text', value: 'Yam Suph, “sea of reeds” in Hebrew; the Greek Septuagint rendered it “Red Sea”' },
      { label: 'Northern candidate', value: 'The Bitter Lakes and the reed lakes along the Isthmus of Suez' },
      { label: 'Eastern candidate', value: 'The beach at Nuweiba, across the Gulf of Aqaba toward Midian, or the Straits of Tiran' },
    ],
    story:
      'The Hebrew yam suph can mean a sea of reeds, and the lakes and marshes that once lay along the line of today’s Suez Canal, the Bitter Lakes, Lake Timsah and the reed-fringed shallows near the Mediterranean, fit a crossing out of the Nile Delta. Many scholars place the crossing here.\n\nReaders who set Mount Sinai in Midian look instead to the Gulf of Aqaba, to the broad beach at Nuweiba or the Straits of Tiran. Claims of chariot wheels on the gulf floor have not been backed by published finds. Both zones are drawn; no archaeological trace of the crossing has been found in either.',
    wiki: 'Crossing the Red Sea',
    certaintyNote:
      'There is no archaeological evidence for the crossing. Two zones are drawn: the Bitter Lakes / Reed Sea corridor on the Isthmus of Suez, and Nuweiba on the Gulf of Aqaba.',
    tradition: {
      source: 'Exodus 13:17–15:21; Numbers 33:8–11',
      summary:
        'Where the sea was depends on where Sinai was: a crossing near the Delta suits the traditional southern route, a crossing of the Gulf of Aqaba suits Midian.',
    },
    uncertaintyPolygons: [
      {
        label: 'Bitter Lakes / Reed Sea corridor — northern candidate',
        note: 'Shallow lakes and marshes on the Isthmus of Suez, on the edge of the Nile Delta.',
        coordinates: ellipse(32.33, 30.33, 14, 18),
      },
      {
        label: 'Nuweiba / Straits of Tiran — eastern candidate',
        note: 'A wide alluvial beach on the Gulf of Aqaba, proposed by readers who place Sinai in Midian.',
        coordinates: ellipse(34.67, 28.98, 8, 11),
      },
    ],
  },
  // --- Archaeoastronomy & megalithic sky monuments -----------------------------------
  {
    id: 'newgrange',
    category: 'sky-monument',
    certainty: 'exact',
    built: -3200,
    zoom: 15,
    name: 'Newgrange Passage Tomb',
    place: 'Brú na Bóinne, County Meath, Ireland',
    lat: 53.6947,
    lon: -6.4755,
    date: 'c. 3200 BC',
    dateWhat: 'Winter solstice sunrise (in the year of its building)',
    ancient: {
      year: -3198,
      month: 1,
      day: 14,
      note: 'The winter solstice of 3200 BC, computed for that year and written as a proleptic Julian date (the Julian calendar had drifted about three weeks from the seasons by then).',
    },
    lede: 'A great mound built so that the midwinter sunrise reaches its inner chamber.',
    facts: [
      { label: 'Built', value: 'About 3200 BC, older than Stonehenge’s stones and the Great Pyramid' },
      { label: 'Alignment', value: 'A roof-box above the entrance lets the rising sun shine 19 m down the passage for about 17 minutes around the winter solstice' },
      { label: 'Rediscovered', value: 'The roof-box light was observed by the excavator Michael J. O’Kelly on 21 December 1967' },
    ],
    story:
      'Newgrange is a mound about 85 m across, ringed by 97 kerbstones, many carved with spirals and lozenges. Inside, a stone passage leads to a cross-shaped chamber under a corbelled roof that has kept out the Irish rain for five thousand years.\n\nAbove the doorway is a slot, the roof-box, placed so that on the mornings around the winter solstice a beam of sunlight runs up the rising passage floor and lights the chamber. Each year a lottery decides who may stand inside to see it. The sky in the reading is set to the solstice in the year of its building.',
    wiki: 'Newgrange',
    certaintyNote: 'The tomb stands and its alignment can be observed each December. The marker is drawn solid.',
  },
  {
    id: 'carnac',
    category: 'sky-monument',
    certainty: 'exact',
    built: -4500,
    zoom: 14,
    name: 'Carnac Megalithic Alignments',
    place: 'Carnac, Brittany, France',
    lat: 47.5953,
    lon: -3.0828,
    date: 'c. 4500 BC',
    dateWhat: 'Summer solstice (the stone rows’ suggested alignment)',
    ancient: {
      year: -4499,
      month: 7,
      day: 29,
      note: 'The summer solstice of 4500 BC, computed for that year and written as a proleptic Julian date. Whether the rows were aligned on the sun is debated.',
    },
    lede: 'More than three thousand standing stones marching across the Breton heath in rows.',
    facts: [
      { label: 'Stones', value: 'Over 3,000 menhirs in the Ménec, Kermario and Kerlescan alignments' },
      { label: 'Built', value: 'Mostly about 4500–3300 BC, by Neolithic farmers' },
      { label: 'Alignment', value: 'Some rows run roughly toward the solstice sunrise or sunset; Alexander Thom argued for lunar sightlines too' },
    ],
    story:
      'The Carnac stones stand in long parallel rows, tallest at the western end and smaller toward the east, often ending in a ring of stones. Local legend says they are a Roman legion turned to stone by Saint Cornelius.\n\nWhat the rows were for is unknown. Their rough orientation toward the solstices has led some to read them as a calendar, and the engineer Alexander Thom surveyed them in the 1970s as a lunar observatory, but the alignments are loose enough that many archaeologists doubt a precise astronomical purpose.',
    wiki: 'Carnac stones',
    certaintyNote: 'The stones stand. The marker is drawn solid; their astronomical purpose is less certain than their position.',
  },
  {
    id: 'karnak-amun',
    category: 'sky-monument',
    certainty: 'exact',
    built: -1500,
    zoom: 15,
    name: 'Temple of Amun-Ra at Karnak',
    place: 'Luxor (ancient Thebes), Egypt',
    lat: 25.7188,
    lon: 32.6573,
    date: 'c. 1500 BC',
    dateWhat: 'Winter solstice sunrise (New Kingdom temple)',
    ancient: {
      year: -1498,
      month: 1,
      day: 2,
      note: 'The winter solstice of 1500 BC, computed for that year and written as a proleptic Julian date.',
    },
    lede: 'The vast temple of Thebes, its axis pointed toward the midwinter sunrise.',
    facts: [
      { label: 'Built', value: 'Over some 2,000 years; much of the core under the 18th Dynasty, about 1500 BC' },
      { label: 'Alignment', value: 'The main east–west axis points toward the winter solstice sunrise over the eastern hills' },
      { label: 'Great Hypostyle Hall', value: '134 columns, the tallest about 21 m, raised under Seti I and Ramesses II' },
    ],
    story:
      'Karnak grew for two millennia as each pharaoh added pylons, courts and obelisks to the home of Amun-Ra, king of the gods. Hatshepsut raised two obelisks here, one still standing at almost 30 m.\n\nIn the 1890s Norman Lockyer suggested the long axis was aimed at the sun. Later surveys found it points to sunrise at the winter solstice, when the light runs between the pylons toward the sanctuary. The reading’s sky is set to that sunrise in about 1500 BC.',
    wiki: 'Karnak',
    certaintyNote: 'The temple stands. The marker is drawn solid.',
  },
  {
    id: 'chaco-pueblo-bonito',
    category: 'sky-monument',
    certainty: 'exact',
    built: 1050,
    zoom: 14,
    name: 'Chaco Canyon / Pueblo Bonito',
    place: 'Chaco Culture National Historical Park, New Mexico, USA',
    lat: 36.0607,
    lon: -107.9618,
    date: '16 Jun 1050',
    dateWhat: 'Summer solstice in the years of great building',
    lede: 'A D-shaped great house laid out to the cardinal directions and the cycles of sun and moon.',
    facts: [
      { label: 'Built by', value: 'Ancestral Puebloans, in stages from about 850 to 1150' },
      { label: 'Size', value: 'About 600–800 rooms, up to four storeys high' },
      { label: 'Alignments', value: 'Pueblo Bonito’s dividing wall runs north–south and its south wall east–west; the Sun Dagger on Fajada Butte marks solstices and the lunar standstill' },
    ],
    story:
      'Chaco Canyon was the centre of a world of roads and great houses across the San Juan Basin. Pueblo Bonito, the largest, is laid out with remarkable precision: one wall runs almost exactly north–south, another east–west, so that the building marks the meridian and the equinox sunrise and sunset.\n\nOn Fajada Butte, the Sun Dagger, a spiral pecked behind three leaning slabs and studied by Anna Sofaer from 1977, is crossed by daggers of light at the solstices and equinoxes, and its shadows track the 18.6-year cycle of the moon’s northern and southern limits, the lunar standstill. The sky in the reading is set to a summer solstice of 1050 (Julian calendar).',
    wiki: 'Pueblo Bonito',
    certaintyNote: 'The great house stands in ruins, fully mapped. The marker is drawn solid.',
  },
  {
    id: 'teotihuacan-sun',
    category: 'sky-monument',
    certainty: 'exact',
    built: 200,
    zoom: 14,
    name: 'Teotihuacan / Pyramid of the Sun',
    place: 'San Juan Teotihuacán, State of Mexico, Mexico',
    lat: 19.6925,
    lon: -98.8438,
    date: '17 May 200',
    dateWhat: 'Pleiades heliacal rising, near the first zenith passage of the sun',
    ancient: {
      year: 200,
      month: 5,
      day: 17,
      note: 'Around AD 200 the Pleiades first rose before dawn in mid-May, close to the day the noon sun first passes overhead (Anthony Aveni). Julian calendar date.',
    },
    lede: 'A city laid out on a skewed grid, and a pyramid of 1.2 million cubic metres at its heart.',
    facts: [
      { label: 'Built', value: 'The Pyramid of the Sun, about AD 200; the city then held perhaps 100,000 people' },
      { label: 'Height', value: 'About 65 m, on a base some 220 m across' },
      { label: 'Alignment', value: 'The grid runs about 15.5° east of north; its east–west line points to where the Pleiades set, and the pyramid faces sunset on 29 April and 12 August' },
    ],
    story:
      'The city the Aztecs later named “the place where the gods were born” was laid out along the Avenue of the Dead. Its whole grid is turned about 15.5° from true north, an angle repeated in buildings across central Mexico.\n\nAnthony Aveni found that the east–west line of the grid points to the setting of the Pleiades, whose first dawn rising in the city’s heyday came on the same day the noon sun first stood overhead, the start of the season of rain. Others read the pyramid’s facing to the sunsets of 29 April and 12 August, dates that divide the year into a 260-day count. The sky is set to the Pleiades’ rising in AD 200.',
    wiki: 'Pyramid of the Sun',
    certaintyNote: 'The pyramid stands. The marker is drawn solid.',
  },
  {
    id: 'nan-madol',
    category: 'sky-monument',
    certainty: 'exact',
    built: 1200,
    zoom: 14,
    name: 'Nan Madol Basalt Islets',
    place: 'Temwen Island, Pohnpei, Federated States of Micronesia',
    lat: 6.8442,
    lon: 158.3356,
    date: 'c. 1200',
    dateWhat: 'Megalithic building under the Saudeleur dynasty',
    lede: 'A city of nearly a hundred artificial islets built from basalt logs on a coral reef.',
    facts: [
      { label: 'Built by', value: 'The Saudeleur dynasty, which ruled Pohnpei from about 1100 to 1628' },
      { label: 'Islets', value: 'About 92, separated by tidal canals, across some 80 hectares of reef' },
      { label: 'Stone', value: 'Columnar basalt, stacked in log-cabin fashion; some walls 7.5 m high' },
    ],
    story:
      'At Nan Madol the Saudeleur rulers built a royal and mortuary centre in the lagoon off Pohnpei’s east coast, stacking prism-shaped basalt columns, some weighing several tonnes, criss-cross like logs. The mortuary islet of Nandauwas has walls up to 7.5 m high.\n\nNo one knows for certain how the stone was brought; Pohnpeian tradition says it was flown in by magic. A Pacific megalithic city, built and steered by people who navigated by the stars and swells, it was named a UNESCO World Heritage Site in 2016.',
    wiki: 'Nan Madol',
    certaintyNote: 'The islets stand, though mangroves and silt are encroaching. The marker is drawn solid.',
  },
  {
    id: 'ulugh-beg-observatory',
    category: 'sky-monument',
    certainty: 'destroyed-known',
    built: 1428,
    zoom: 15,
    name: 'Ulugh Beg Observatory',
    place: 'Samarkand, Uzbekistan',
    lat: 39.6745,
    lon: 66.9945,
    date: '1428',
    dateWhat: 'Observatory built',
    lede: 'A three-storey observatory around a meridian arc 40 m in radius, carved into the hill.',
    facts: [
      { label: 'Built by', value: 'Ulugh Beg, astronomer-prince and ruler of Samarkand, grandson of Timur' },
      { label: 'Instrument', value: 'The Fakhri sextant: a meridian arc of about 40 m radius, set in a trench in the rock' },
      { label: 'Work', value: 'The Zij-i-Sultani catalogue of 1,018 stars, the best since Ptolemy; a year length within a minute of the true value' },
    ],
    story:
      'Ulugh Beg gathered the finest astronomers of his time, al-Kashi and Qadi Zada among them, at a great round observatory on a hill north of Samarkand. Its heart was a giant meridian arc, two marble rails laid in a trench along the north–south line, along which the sun and stars were timed as they crossed.\n\nAfter Ulugh Beg was murdered in 1449, the observatory was pulled down. The archaeologist Vasily Vyatkin found the buried arc in 1908, and its lower part can be seen today.',
    wiki: 'Ulugh Beg Observatory',
    certaintyNote: 'The building was destroyed in the 15th century; the excavated meridian arc fixes its site. The ring is dashed.',
  },
  {
    id: 'jantar-mantar-jaipur',
    category: 'sky-monument',
    certainty: 'exact',
    built: 1734,
    zoom: 16,
    name: 'Jantar Mantar, Jaipur',
    place: 'Jaipur, Rajasthan, India',
    lat: 26.9248,
    lon: 75.8245,
    date: '1734',
    dateWhat: 'Completed under Sawai Jai Singh II',
    lede: 'Nineteen giant masonry instruments, among them the world’s largest stone sundial.',
    facts: [
      { label: 'Built by', value: 'Maharaja Sawai Jai Singh II, founder of Jaipur, who built five such observatories' },
      { label: 'Samrat Yantra', value: 'A gnomon about 27 m high; its shadow tells local time to about two seconds' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site since 2010' },
    ],
    story:
      'Jai Singh distrusted the small brass instruments of his day and built in masonry instead, at a scale that made errors smaller. The Jaipur observatory, completed in 1734, has instruments for time, for the sun’s and stars’ altitude and position, and for the signs of the zodiac.\n\nThe Samrat Yantra’s shadow sweeps across its marble quadrants at about 6 cm a minute, fast enough to watch it move. Astrologers still use the instruments to forecast the monsoon.',
    wiki: 'Jantar Mantar, Jaipur',
    certaintyNote: 'The instruments stand and were restored in the 20th century. The marker is drawn solid.',
  },
  // --- Lost & Rediscovered Cities ------------------------------------------------------
  {
    id: 'pompeii-herculaneum',
    primaryQuote: { text: 'You could hear the shrieks of women, the wailing of infants, and the shouting of men.', attribution: 'Pliny the Younger, Letters 6.20, to Tacitus (trans. Betty Radice)', year: '79' },
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: 79,
    zoom: 11,
    name: 'Pompeii & Herculaneum',
    place: 'Bay of Naples, Campania, Italy',
    lat: 40.7489,
    lon: 14.4848,
    date: '24 Aug 79',
    dateWhat: 'Vesuvius erupts',
    ancient: {
      year: 79,
      month: 8,
      day: 24,
      note: 'The day is the one in the surviving manuscripts of Pliny the Younger’s letters. A charcoal inscription found at Pompeii in 2018, dated to mid-October, and autumn fruit in the ruins suggest the eruption came on about 24 October instead. Shown as a Julian date.',
    },
    lede: 'Two Roman towns buried in a day and uncovered, street by street, from 1748.',
    facts: [
      { label: 'Buried by', value: 'Pumice and ash at Pompeii; pyroclastic flows and up to 20 m of volcanic deposit at Herculaneum' },
      { label: 'Eyewitness', value: 'Pliny the Younger, who watched from Misenum across the bay; his uncle Pliny the Elder died at Stabiae' },
      { label: 'Rediscovered', value: 'Herculaneum in 1738 and Pompeii in 1748, under the Bourbon kings of Naples' },
    ],
    story:
      'Pompeii was a busy country town of perhaps 11,000 people, with a forum, two theatres, an amphitheatre and dozens of bakeries and bars. Herculaneum, smaller and richer, lay on the shore to the north-west. When Vesuvius erupted, a column of ash and pumice rose some 30 km into the sky and fell on Pompeii for hours, before surges of hot gas and rock swept down the mountain and killed those who had stayed.\n\nThe ash kept wall paintings, graffiti, loaves of bread and the hollow shapes of the dead, which Giuseppe Fiorelli filled with plaster from 1863. At Herculaneum the deep, hot deposit even preserved wood and the carbonised scrolls of the Villa of the Papyri, now being read by X-ray scanning. The pin marks Pompeii’s forum; Herculaneum lies 13 km along the coast.',
    wiki: 'Pompeii',
    certaintyNote: 'Both towns are excavated and their walls surveyed. They are ruins, so the marker is drawn as known ruins; about a third of Pompeii is still unexcavated.',
  },
  {
    id: 'doggerland',
    category: 'lost-city',
    certainty: 'estimated-zone',
    built: -6200,
    zoom: 5,
    name: 'Doggerland',
    place: 'Southern North Sea, between Britain, the Netherlands, Germany and Denmark',
    lat: 54.7,
    lon: 2.5,
    approx: true,
    date: 'c. 6200 BC',
    dateWhat: 'Last lowlands drowned',
    ancient: { year: -6199, month: 7, day: 1, note: 'Only the era is known: the sea rose over centuries, and the date shown is a round figure for the last of the land. The sky is shown for 1 July 6200 BC, as a proleptic Julian date.' },
    lede: 'The drowned country that once joined Britain to Europe, now the floor of the North Sea.',
    facts: [
      { label: 'What it was', value: 'Low hills, river valleys, marshes and lagoons left dry when the ice sheets held back the sea' },
      { label: 'People', value: 'Mesolithic hunter-gatherers, who fished, fowled and hunted across it' },
      { label: 'Drowned by', value: 'Sea-level rise after the last Ice Age; the Storegga Slide tsunami of about 6150 BC struck the last of its coasts' },
      { label: 'First clue', value: 'In 1931 the trawler Colinda dragged up a lump of peat holding a carved antler point, between the Leman and Ower banks off Norfolk' },
    ],
    story:
      'At the end of the last Ice Age so much water was locked in ice that the southern North Sea was dry land. Britain was not an island but the north-western corner of a broad plain, crossed by rivers and dotted with lakes, that ran across to the Netherlands, Germany and Denmark. Archaeologists call it Doggerland, after the Dogger Bank.\n\nAs the ice melted, the sea crept in. Over thousands of years the coasts moved inland, the valleys became estuaries and the hills became islands. The higher ground around the Dogger Bank probably held out longest. Around 6150 BC a vast undersea landslide off Norway, the Storegga Slide, sent a tsunami across what was left, and within a few centuries Britain was cut off for good.\n\nFishing boats have hauled up mammoth bones and worked flint and antler for more than a century. Since the early 2000s, Vince Gaffney’s team and others have used seismic surveys made for the oil and gas industry to map its buried river valleys and shorelines, and to look for the places where people lived.',
    wiki: 'Doggerland',
    certaintyNote: 'The land is certain; its shape changed with every century of rising sea, so the hatched zone shows the general area of the late plain around the Dogger Bank, not a coastline at one date.',
    uncertaintyPolygons: [
      {
        label: 'Doggerland — the late lowlands around the Dogger Bank',
        note: 'A broad sketch of the area mapped from seabed seismic surveys; the edges moved as the sea rose.',
        coordinates: ellipse(2.5, 54.6, 260, 170),
      },
    ],
  },
  {
    id: 'troy-hisarlik',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: -1180,
    zoom: 12,
    name: 'Troy (Hisarlik)',
    place: 'Hisarlik, Çanakkale, Türkiye',
    lat: 39.9575,
    lon: 26.2389,
    date: 'c. 1180 BC',
    dateWhat: 'Troy VIIa destroyed (traditional era of the Trojan War)',
    ancient: { year: -1179, month: 7, day: 1, note: 'Only the era is known: the sky is shown for 1 July 1180 BC, as a proleptic Julian date.' },
    lede: 'A mound of nine cities, one on top of the next, above the mouth of the Dardanelles.',
    facts: [
      { label: 'Excavated by', value: 'Frank Calvert, then Heinrich Schliemann from 1871, Wilhelm Dörpfeld, Carl Blegen and Manfred Korfmann' },
      { label: 'Layers', value: 'Nine main cities from about 3000 BC to Roman Ilion; Troy VI and VIIa are the candidates for Homer’s Troy' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site since 1998' },
    ],
    story:
      'The mound of Hisarlik commands the plain where the Scamander river meets the sea, close to the entrance of the Hellespont. Schliemann dug a great trench through it looking for Homer’s city and, in his haste, cut through the very layers he sought; the gold he called “Priam’s Treasure” came from a city a thousand years too old.\n\nDörpfeld and later excavators sorted the layers out. Troy VI, with its fine sloping walls, was a rich Late Bronze Age citadel, and Troy VIIa ended in fire around 1180 BC. Korfmann’s work from 1988 showed a large lower town around the citadel. Whether either is the city of the Iliad is still argued, so the hatched zone covers the citadel and its lower town rather than a single spot.',
    wiki: 'Troy',
    certaintyNote: 'The ruins of Hisarlik are certain and excavated. That they are Homer’s Troy is the accepted view but cannot be proved; the hatched zone marks the citadel and lower town where the Bronze Age city lay.',
    uncertaintyPolygons: [
      {
        label: 'Hisarlik — citadel and Late Bronze Age lower town',
        note: 'Korfmann’s magnetometer survey traced a ditch and a lower town of perhaps 30 hectares south of the citadel.',
        coordinates: ellipse(26.2389, 39.955, 0.9, 0.7),
      },
    ],
  },
  {
    id: 'persepolis',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: -515,
    zoom: 13,
    name: 'Persepolis',
    place: 'Marvdasht plain, Fars, Iran',
    lat: 29.9355,
    lon: 52.8916,
    date: 'c. 515 BC',
    dateWhat: 'Darius the Great begins the terrace',
    ancient: { year: -514, month: 7, day: 1, note: 'Only the era is known: the sky is shown for 1 July 515 BC, as a proleptic Julian date.' },
    lede: 'The ceremonial capital of the Persian kings, burned by Alexander.',
    facts: [
      { label: 'Built by', value: 'Darius I, continued by Xerxes I and Artaxerxes I' },
      { label: 'Apadana', value: 'An audience hall with 72 columns, about 20 m tall; its stairs show 23 nations bringing gifts' },
      { label: 'Destroyed', value: 'Burned by Alexander the Great in 330 BC' },
    ],
    story:
      'On a great stone terrace at the foot of the Mountain of Mercy, Darius and his successors built palaces and halls for the court of the Achaemenid empire, which stretched from Egypt to India. Carved stairways show Medes and Persians, and envoys from across the empire leading horses, camels and bringing gold, cloth and vessels.\n\nAlexander burned the palaces in 330 BC, perhaps in revenge for the Persian burning of Athens. Thousands of clay tablets from the treasury and fortification archives survived the fire, baked hard, and tell how the workers who built the city were paid.',
    wiki: 'Persepolis',
    certaintyNote: 'The terrace and its ruined palaces stand and are excavated, so the site is drawn as known ruins.',
  },
  {
    id: 'palmyra',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: 200,
    zoom: 13,
    name: 'Palmyra',
    place: 'Tadmur, Homs Governorate, Syria',
    lat: 34.5517,
    lon: 38.2694,
    date: 'c. 200',
    dateWhat: 'Palmyra at its height under Rome',
    lede: 'The caravan city in the Syrian desert that rose against Rome under Queen Zenobia.',
    facts: [
      { label: 'Trade', value: 'Caravans between the Euphrates and the Mediterranean, linking Rome with Parthia and India' },
      { label: 'Queen', value: 'Zenobia, who ruled from 267 and took Egypt and much of Anatolia before Aurelian defeated her in 272' },
      { label: 'Damage', value: 'The Temple of Bel and other monuments were blown up by ISIS in 2015' },
    ],
    story:
      'Palmyra grew up around the Efqa spring, the only water for a long way in the desert between Syria and Mesopotamia. Its merchants organised the caravans that crossed to the Euphrates and on to the Persian Gulf, and the city grew rich on the trade in silk, spices and perfumes. Its colonnaded street, temples and tower tombs mixed Greek, Roman and Persian styles.\n\nAfter the emperor Aurelian crushed Zenobia’s revolt, Palmyra declined to a small town. In 2015 ISIS fighters killed the site’s veteran antiquities chief, Khaled al-Asaad, and destroyed several monuments; restoration work has begun.',
    wiki: 'Palmyra',
    certaintyNote: 'The ruins are known and surveyed; several monuments were destroyed in 2015, so the marker is drawn as known ruins.',
  },
  {
    id: 'great-zimbabwe',
    category: 'lost-city',
    certainty: 'exact',
    built: 1300,
    zoom: 13,
    name: 'Great Zimbabwe',
    place: 'Near Masvingo, Zimbabwe',
    lat: -20.2674,
    lon: 30.9338,
    date: 'c. 1300',
    dateWhat: 'The Great Enclosure is built',
    lede: 'Massive walls of granite blocks, laid without mortar, at the heart of a gold-trading kingdom.',
    facts: [
      { label: 'Built by', value: 'Ancestors of the Shona people, from the 11th to the 15th century' },
      { label: 'Great Enclosure', value: 'Walls up to 11 m high and 250 m around, with a solid conical tower' },
      { label: 'Trade', value: 'Gold and ivory to the Swahili coast; Chinese porcelain and Persian glass found in the ruins' },
    ],
    story:
      'At its height the city may have held 10,000 to 18,000 people. Its rulers controlled the gold fields of the plateau, and goods passed down to the Swahili ports such as Sofala and Kilwa for the Indian Ocean trade. Soapstone birds carved on tall columns, found in the ruins, are now the national emblem of Zimbabwe.\n\nColonial writers refused to believe Africans had built it and credited Phoenicians or the Queen of Sheba. Archaeologists from David Randall-MacIver in 1905 and Gertrude Caton-Thompson in 1929 showed it was an African city, and the country took its name from it at independence in 1980.',
    wiki: 'Great Zimbabwe',
    certaintyNote: 'The walls stand and are surveyed, so the marker is drawn solid.',
  },
  {
    id: 'tikal',
    category: 'lost-city',
    certainty: 'exact',
    built: 700,
    zoom: 13,
    name: 'Tikal',
    place: 'Petén, Guatemala',
    lat: 17.222,
    lon: -89.6237,
    date: 'c. 700',
    dateWhat: 'Tikal’s revival under Jasaw Chan Kʼawiil',
    lede: 'Temple-pyramids of a great Classic Maya city, rising above the rainforest canopy.',
    facts: [
      { label: 'Temple I', value: 'The Temple of the Great Jaguar, about 47 m tall, the tomb of king Jasaw Chan Kʼawiil I' },
      { label: 'Temple IV', value: 'About 65 m tall, among the tallest buildings of the pre-Columbian Americas' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site since 1979' },
    ],
    story:
      'Tikal was one of the greatest cities of the Classic Maya, with perhaps tens of thousands of people around its plazas and reservoirs. It fought a long war with the rival kingdom of Calakmul, and after a defeat in 562 entered a long silence. Jasaw Chan Kʼawiil I restored its power with a victory over Calakmul in 695, and the great temples of the Central Acropolis date from his reign and his son’s.\n\nThe city was abandoned in the 10th century and swallowed by the forest. Its temple tops still break through the canopy, and the Maya aligned many buildings on the rising and setting points of the Sun.',
    wiki: 'Tikal',
    certaintyNote: 'The temples stand and the city is mapped, recently by airborne lidar, so the marker is drawn solid.',
  },
  {
    id: 'cahokia',
    category: 'lost-city',
    certainty: 'exact',
    built: 1100,
    zoom: 13,
    name: 'Cahokia Mounds',
    place: 'Collinsville, Illinois, USA',
    lat: 38.6604,
    lon: -90.062,
    date: 'c. 14 Jun 1100',
    dateWhat: 'Summer solstice at Woodhenge (Julian date; 21 June in today’s calendar)',
    lede: 'The largest city north of Mexico before Columbus, with a sun calendar of wooden posts.',
    facts: [
      { label: 'Monks Mound', value: 'About 30 m high, the largest earthwork in the Americas' },
      { label: 'Population', value: 'Perhaps 10,000–20,000 at its height, about AD 1050–1150' },
      { label: 'Woodhenge', value: 'Circles of red-cedar posts that marked the solstice and equinox sunrises' },
    ],
    story:
      'On the floodplain called the American Bottom, near where the Missouri and Illinois rivers join the Mississippi, the Mississippian people built a city of more than 100 earthen mounds, plazas and wooden palisades. Monks Mound held a great building on its summit, and people came from far away for feasts and ceremonies.\n\nWarren Wittry found the post pits of several great timber circles in the 1960s. From a central post, the sunrise at the solstices and equinoxes lines up with particular posts on the rim, with the equinox sun rising over Monks Mound. The date shown is a summer solstice of the city’s heyday, written as the Julian calendar of the time, seven days behind ours.',
    wiki: 'Cahokia',
    certaintyNote: 'The mounds stand and the Woodhenge post pits are excavated and marked, so the marker is drawn solid.',
  },
  {
    id: 'mohenjo-daro',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: -2500,
    zoom: 13,
    name: 'Mohenjo-daro',
    place: 'Larkana, Sindh, Pakistan',
    lat: 27.3243,
    lon: 68.1357,
    date: 'c. 2500 BC',
    dateWhat: 'The Indus city at its height',
    ancient: { year: -2499, month: 7, day: 1, note: 'Only the era is known: the sky is shown for 1 July 2500 BC, as a proleptic Julian date.' },
    lede: 'A grid-planned brick city of the Indus Valley, with drains under its streets.',
    facts: [
      { label: 'Great Bath', value: 'A brick tank about 12 by 7 m, made watertight with bitumen' },
      { label: 'Planning', value: 'Streets on a grid, standard-sized bricks, and covered drains from most houses' },
      { label: 'Found', value: 'R. D. Banerji, 1922; excavated by John Marshall’s team from 1924' },
    ],
    story:
      'Mohenjo-daro was one of the largest cities of the Indus civilisation, which spread across what is now Pakistan and north-west India around 2600–1900 BC. Perhaps 40,000 people lived there. Its houses had wells, bathrooms and drains, and a raised citadel held the Great Bath and a large building once called a granary.\n\nThe Indus script, found on hundreds of small seals, has never been deciphered, so we do not know what the city’s people called it or how they were ruled. Its name means “mound of the dead” in Sindhi. Salt and flooding now threaten the excavated walls.',
    wiki: 'Mohenjo-daro',
    certaintyNote: 'The city is excavated and its walls surveyed; it is ruined and partly unexcavated, so it is drawn as known ruins.',
  },
  {
    id: 'ani',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: 1000,
    zoom: 13,
    name: 'Ani — “City of 1,001 Churches”',
    place: 'Kars Province, Türkiye, on the Armenian border',
    lat: 40.5075,
    lon: 43.5728,
    date: '1001',
    dateWhat: 'Cathedral of Ani completed',
    lede: 'The ruined capital of medieval Armenia, on a cliff above the Akhurian River gorge.',
    facts: [
      { label: 'Capital of', value: 'The Bagratid kings of Armenia from 961' },
      { label: 'Cathedral', value: 'Designed by the architect Trdat and finished in 1001' },
      { label: 'Recognition', value: 'UNESCO World Heritage Site since 2016' },
    ],
    story:
      'Ani sat on a triangle of land defended by ravines on two sides and the Akhurian river gorge, which is now the border between Türkiye and Armenia. Around the year 1000 it may have held tens of thousands of people and rivalled Constantinople and Baghdad. Its churches were famous for their pointed arches and clustered piers, long before Gothic Europe used them.\n\nThe city was taken by the Byzantines in 1045, by the Seljuks in 1064 and later by Georgians and Mongols, and an earthquake in 1319 sped its decline. Today its walls and a handful of churches stand alone on the empty plateau.',
    wiki: 'Ani',
    certaintyNote: 'The walls and several churches stand and the site is surveyed; most of the city is ruined, so it is drawn as known ruins.',
  },

  // --- Silk Road & Trans-Saharan Caravan Oases -------------------------------------------
  {
    id: 'samarkand-registan',
    category: 'lost-city',
    certainty: 'exact',
    built: 1400,
    zoom: 13,
    name: 'Samarkand — Registan',
    place: 'Samarkand, Uzbekistan',
    lat: 39.6547,
    lon: 66.9758,
    date: '1420',
    dateWhat: 'Ulugh Beg’s madrasa completed on the Registan',
    lede: 'Timur’s capital, at the crossroads of the Silk Road, faced in blue tile.',
    facts: [
      { label: 'Sogdian city', value: 'Afrasiyab, the ancient city on the hill to the north, traded across Asia from the 6th century BC' },
      { label: 'Registan', value: 'Three madrasas around a square: Ulugh Beg (1417–1420), Sher-Dor (1636) and Tilya-Kori (1660)' },
      { label: 'See also', value: 'Ulugh Beg’s Observatory in Archaeoastronomy & Sky Monuments' },
    ],
    story:
      'Sogdian merchants from Samarkand ran much of the Silk Road trade between China and Persia for centuries; their letters have been found as far away as the Great Wall. Genghis Khan sacked the city in 1220, and Timur rebuilt it from 1370 as the capital of an empire, bringing craftsmen from every land he conquered.\n\nHis grandson Ulugh Beg made it a centre of learning. His madrasa on the Registan taught astronomy and mathematics, and his observatory on the hill north of the city produced a star catalogue of more than a thousand stars.',
    wiki: 'Registan',
    certaintyNote: 'The madrasas stand and were restored in the 20th century, so the marker is drawn solid.',
  },
  {
    id: 'bukhara',
    category: 'lost-city',
    certainty: 'exact',
    built: 1000,
    zoom: 13,
    name: 'Bukhara — Oasis of the Kyzylkum',
    place: 'Bukhara, Uzbekistan',
    lat: 39.7759,
    lon: 64.4146,
    date: 'c. 1000',
    dateWhat: 'Bukhara as the Samanid capital',
    lede: 'A holy city of madrasas, domes and covered bazaars on the edge of the desert.',
    facts: [
      { label: 'Capital of', value: 'The Samanid dynasty, 9th–10th century, when Ibn Sina (Avicenna) studied here' },
      { label: 'Kalyan Minaret', value: 'Built in 1127, about 45 m tall; Genghis Khan is said to have spared it' },
      { label: 'Bazaars', value: 'Domed trading crossroads (toqi) where money-changers and hatmakers kept stalls' },
    ],
    story:
      'Bukhara lay in the oasis of the Zarafshan river between the Kyzylkum and Karakum deserts, a natural halt for caravans between China, India, Persia and the steppe. Under the Samanids it was one of the great cities of the Islamic world, famous for its scholars, its libraries and its money-changers.\n\nThe Samanid Mausoleum, from the early 10th century, is built of baked brick laid in patterns like woven cloth. The covered bazaars of the 16th century, where caravans unloaded, still stand at the old crossroads.',
    wiki: 'Bukhara',
    certaintyNote: 'The historic centre stands and is a UNESCO World Heritage Site, so the marker is drawn solid.',
  },
  {
    id: 'dunhuang-mogao',
    primaryQuote: { text: 'Reverently made for universal free distribution by Wang Jie on behalf of his two parents on the 13th of the 4th moon of the 9th year of Xiantong.', attribution: 'Colophon of the Diamond Sutra from the Library Cave, the oldest dated printed book (11 May 868)', year: '868' },
    category: 'lost-city',
    certainty: 'exact',
    built: 366,
    zoom: 12,
    name: 'Dunhuang & the Mogao Caves',
    place: 'Dunhuang, Gansu, China',
    lat: 40.0369,
    lon: 94.8089,
    date: '366',
    dateWhat: 'The monk Lezun cuts the first cave',
    lede: 'Where the Silk Road split to pass north and south of the Taklamakan Desert.',
    facts: [
      { label: 'Caves', value: 'About 490 decorated caves, with some 45,000 m² of wall paintings' },
      { label: 'Library Cave', value: 'Sealed about AD 1000, found in 1900: tens of thousands of manuscripts, including the Diamond Sutra of 868, the oldest dated printed book' },
      { label: 'Gates', value: 'The Jade Gate and Yang Pass forts guarded the roads west' },
    ],
    story:
      'At the western end of the Gansu Corridor, Dunhuang was the last Chinese garrison before the desert. Caravans heading west chose here between the northern road through Turpan and Kucha and the southern road through Khotan, both skirting the Taklamakan. Monks, merchants and pilgrims prayed for safe passage, and over a thousand years they paid for caves to be cut and painted in the cliff of Mogao.\n\nIn 1900 the Daoist caretaker Wang Yuanlu found a sealed room crammed with scrolls in many languages. Aurel Stein, Paul Pelliot and others bought much of it, and the manuscripts are now spread across libraries from London to Paris to Beijing.',
    wiki: 'Mogao Caves',
    certaintyNote: 'The caves are intact, conserved and mapped, so the marker is drawn solid.',
  },
  {
    id: 'kashgar',
    category: 'lost-city',
    certainty: 'exact',
    built: 100,
    zoom: 12,
    name: 'Kashgar',
    place: 'Kashgar, Xinjiang, China',
    lat: 39.4721,
    lon: 75.9876,
    date: 'c. 100',
    dateWhat: 'Han general Ban Chao holds the Tarim Basin',
    lede: 'The westernmost oasis of the Tarim Basin, where roads came down from the Pamir and Tian Shan.',
    facts: [
      { label: 'Ancient name', value: 'Shule, one of the oasis kingdoms of the Western Regions' },
      { label: 'Passes', value: 'Roads west over the Terek and Irkeshtam passes to Fergana, and south over the Pamir to Bactria and India' },
      { label: 'Market', value: 'Its Sunday market has drawn traders from across Central Asia for centuries' },
    ],
    story:
      'Every caravan crossing between China and the lands to the west had to pass Kashgar, where the northern and southern roads around the Taklamakan met again. The Han general Ban Chao spent some 30 years bringing the oasis kingdoms of the Tarim under Chinese control, and Kashgar was a key base.\n\nMarco Polo passed through in the 1270s and praised its gardens and vineyards. The Id Kah Mosque, the largest in China, stands near the heart of the old town.',
    wiki: 'Kashgar',
    certaintyNote: 'The oasis city has been lived in continuously; the marker shows the old town and is drawn solid.',
  },
  {
    id: 'timbuktu',
    primaryQuote: { text: 'Here are great store of doctors, judges, priests, and other learned men, that are bountifully maintained at the king’s cost and charges.', attribution: 'Leo Africanus, Description of Africa (trans. John Pory, 1600)', year: '1526' },
    category: 'lost-city',
    certainty: 'exact',
    built: 1450,
    zoom: 12,
    name: 'Timbuktu',
    place: 'Tombouctou, Mali',
    lat: 16.7735,
    lon: -3.0074,
    date: 'c. 1450',
    dateWhat: 'Sankore and the scholars of Timbuktu',
    lede: 'Where the camel caravans of the Sahara met the boats of the Niger.',
    facts: [
      { label: 'Trade', value: 'Salt slabs from Taghaza and Taoudenni came south; gold, ivory and enslaved people went north' },
      { label: 'Mosques', value: 'Djinguereber (1327), Sankore and Sidi Yahia, built of mud brick and rebuilt each year' },
      { label: 'Manuscripts', value: 'Hundreds of thousands of manuscripts in family libraries, many smuggled to safety in 2012–13' },
    ],
    story:
      'Timbuktu was founded by Tuareg herders around 1100 near the northernmost bend of the Niger, where desert met river. It grew rich as the meeting place of the trans-Saharan caravans and the river trade, under the empires of Mali and then Songhai. Mansa Musa built the Djinguereber Mosque after his famous pilgrimage to Mecca in 1324.\n\nIn the 15th and 16th centuries scholars gathered at the Sankore Mosque and in private libraries to teach law, theology, astronomy and medicine. In 2012 militants destroyed several of the city’s saints’ tombs; they have since been rebuilt.',
    wiki: 'Timbuktu',
    certaintyNote: 'The city and its great mosques stand; the marker is drawn solid.',
  },

  // --- The Norse & Viking world (norse-site) ----------------------------------------
  {
    id: 'thingvellir',
    primaryQuote: { text: 'With law shall our land be built up, but with lawlessness laid waste.', attribution: 'Njáls saga, ch. 70, the Icelandic legal proverb (translations vary)', year: 'c. 1280' },
    category: 'norse-site',
    certainty: 'exact',
    built: 930,
    zoom: 11,
    name: 'Þingvellir (Thingvellir) & the Alþingi',
    place: 'Þingvellir National Park, Iceland',
    lat: 64.2559,
    lon: -21.1299,
    date: 'Jun 930',
    dateWhat: 'First Alþingi meets (traditional year; it met at midsummer)',
    lede: 'The open-air parliament of the Icelanders, in the rift where two continents pull apart.',
    facts: [
      { label: 'Founded', value: '930, by the traditional reckoning of Ari Þorgilsson’s Íslendingabók' },
      { label: 'Assembly', value: 'Two weeks every midsummer; the Lawspeaker recited a third of the law each year from the Lögberg, the Law Rock' },
      { label: 'Turning point', value: 'In 999 or 1000 the Alþingi accepted Christianity as the law of Iceland' },
      { label: 'Heritage', value: 'UNESCO World Heritage Site (2004); national park since 1930' },
    ],
    story:
      'Some sixty years after the first settlers came, the chieftains of Iceland agreed to meet every summer at Þingvellir, the “assembly plains”, in a valley a few days’ ride from most of the island. There, without king or palace, they made law and settled feuds; the sagas are full of lawsuits, killings and marriages arranged at the Thing.\n\nThe valley is the visible crest of the Mid-Atlantic Ridge. The North American and Eurasian plates are pulling apart here by about 2 cm a year, opening fissures such as Almannagjá beneath the Law Rock and Silfra, where divers float between the continents in glacial water.',
    wiki: 'Þingvellir',
    certaintyNote: 'The assembly site, the Law Rock area and the ruins of the booths are known and protected, so the marker is drawn solid.',
  },
  {
    id: 'birka-hovgarden',
    primaryQuote: { text: 'Many rich merchants, and abundance of all goods, and much money and treasure.', attribution: 'Rimbert, Life of Saint Ansgar, of Birka in the 820s (translations vary)', year: 'c. 870' },
    category: 'norse-site',
    certainty: 'destroyed-known',
    built: 750,
    zoom: 12,
    name: 'Birka & Hovgården',
    place: 'Björkö and Adelsö, Lake Mälaren, Sweden',
    lat: 59.3347,
    lon: 17.5436,
    date: 'c. 750',
    dateWhat: 'Trading town founded',
    lede: 'The Viking-age emporium where Baltic furs met Abbasid silver.',
    facts: [
      { label: 'Flourished', value: 'About 750 to 975; home to perhaps 700–1,000 people' },
      { label: 'Trade', value: 'Furs, amber and slaves out; Arab silver dirhams, Frankish glass, Chinese silk and Byzantine goods in' },
      { label: 'Royal estate', value: 'Hovgården on neighbouring Adelsö, with its great burial mounds and the king’s hall' },
      { label: 'Heritage', value: 'UNESCO World Heritage Site with Hovgården (1993)' },
    ],
    story:
      'On the island of Björkö, in a lake that was then still an arm of the sea, a market grew up under the eye of the Svea kings on Adelsö next door. The missionary Ansgar came here in about 830 and found merchants with silver to spare. Excavations of the “Black Earth” of the town and its 3,000 graves have yielded Arab coins, silks and even a ring inscribed “for Allah”.\n\nRising land cut Birka off from the sea, and around 975 it was abandoned; Sigtuna took over. The Varangian and Ingvar voyages on the globe start here, in the waters of Mälaren.',
    wiki: 'Birka',
    certaintyNote: 'The town is gone, but its rampart, hillfort, harbour and grave fields are excavated and mapped, so the marker is drawn solid.',
  },
  {
    id: 'hedeby-danevirke',
    primaryQuote: { text: 'Hedeby is a very large town at the far end of the world ocean.', attribution: 'Ibrahim ibn Yaqub al-Turtushi, recorded by al-Qazwini (translations vary)', year: 'c. 965' },
    category: 'norse-site',
    certainty: 'destroyed-known',
    built: 800,
    zoom: 11,
    name: 'Hedeby (Haithabu) & the Danevirke',
    place: 'Schleswig, Schleswig-Holstein, Germany',
    lat: 54.4911,
    lon: 9.5653,
    date: 'c. 800',
    dateWhat: 'Market town grows',
    lede: 'The Danish gateway between the North Sea and the Baltic, behind a wall across Jutland.',
    facts: [
      { label: 'First named', value: '804, when the Danish king Godfred is at Sliesthorp; in 808 he moves the merchants of Reric here' },
      { label: 'The portage', value: 'Goods crossed the 15 km neck of Jutland from the Schlei to the Treene and Eider, avoiding the voyage round the Skaw' },
      { label: 'Danevirke', value: 'Earthworks some 30 km long, begun about 500 and much rebuilt; a major phase dated by tree rings to 737' },
      { label: 'End', value: 'Burned by Harald Hardrada about 1050, sacked by Slavs in 1066' },
    ],
    story:
      'Hedeby lay where the Jutland peninsula is narrowest, at the head of the long Schlei inlet. Ships from the Baltic unloaded here and goods went overland a few kilometres to rivers that ran to the North Sea. Merchants came from the Frankish Rhineland, England, Norway and the Slav lands, and Hedeby struck its own coins.\n\nA semicircular rampart, still standing, enclosed the town, and the Danevirke, the great wall across Jutland, linked to it and guarded the Danish border against the Franks. Haithabu’s harbour wrecks, in Featured Shipwrecks, lie just offshore of the town.',
    wiki: 'Hedeby',
    certaintyNote: 'The town is gone, but its semicircular rampart and the Danevirke still stand and the town is excavated, so the marker is drawn solid.',
  },
  {
    id: 'jelling',
    primaryQuote: {
      text: 'King Haraldr ordered this monument made in memory of Gormr, his father, and in memory of Thyrvé, his mother; that Haraldr who won for himself all of Denmark and Norway and made the Danes Christian.',
      attribution: 'The larger Jelling stone (DR 42), raised by Harald Bluetooth (Rundata translation)',
      year: 'c. 965',
    },
    category: 'norse-site',
    certainty: 'exact',
    built: 965,
    zoom: 14,
    name: 'Jelling Rune Stones & Royal Mounds',
    place: 'Jelling, Vejle, Denmark',
    lat: 55.7565,
    lon: 9.4196,
    date: 'c. 965',
    dateWhat: 'Harald Bluetooth raises the great stone',
    lede: 'Denmark’s “baptismal certificate”: two runestones, two mounds and a giant stone ship.',
    facts: [
      { label: 'Monuments', value: 'Two burial mounds, two runestones, a church, and a stone ship setting some 356 m long inside a palisade' },
      { label: 'Gorm’s stone', value: 'King Gorm’s memorial to Queen Thyra, “Denmark’s adornment”, the first written use of the name Denmark in Denmark' },
      { label: 'Harald’s stone', value: 'A three-sided granite block with the oldest image of Christ in Scandinavia' },
      { label: 'Heritage', value: 'UNESCO World Heritage Site (1994)' },
    ],
    story:
      'Gorm the Old and his son Harald Bluetooth made Jelling the showpiece of the first Danish kingdom. Gorm raised a stone for his queen; Harald raised a larger one for both his parents, carved with a great beast entwined with a serpent and a figure of Christ, boasting that he had won Denmark and Norway and made the Danes Christian.\n\nHarald also built the Trelleborg ring fortresses and the Ravning bridge. His nickname lives on in Bluetooth wireless, whose logo joins his initials in runes.',
    wiki: 'Jelling stones',
    certaintyNote: 'The stones, mounds and church stand where they were raised, so the marker is drawn solid.',
  },
  {
    id: 'trelleborg-slagelse',
    category: 'norse-site',
    certainty: 'destroyed-known',
    built: 980,
    zoom: 14,
    name: 'Trelleborg Viking Ring Fortress',
    place: 'Hejninge, near Slagelse, Zealand, Denmark',
    lat: 55.3942,
    lon: 11.265,
    date: 'c. 980',
    dateWhat: 'Fortress built (tree-ring date 980–981)',
    lede: 'A perfect circle of earth and timber, laid out with a surveyor’s precision.',
    facts: [
      { label: 'Built', value: 'From oak felled in 980 or 981, in the reign of Harald Bluetooth' },
      { label: 'Plan', value: 'A circular rampart about 136 m across inside, cut by two roads at right angles into four quarters, each with four longhouses in a square' },
      { label: 'Sisters', value: 'Aggersborg, Fyrkat, Nonnebakken and Borgring, found in 2014; together a UNESCO World Heritage Site (2023)' },
    ],
    story:
      'Trelleborg was one of a set of identical ring fortresses built across the Danish kingdom in a few years around 980. Their geometry is strict: the gates face the four quarters, the roads are paved with timber, and the boat-shaped halls, each about 29 m long, are laid out in the same pattern at every site.\n\nWho they were for is still argued: a royal army to hold the realm together after a revolt, a base for the attacks on England that ended with Sweyn Forkbeard on the English throne, or both. They were used only for a few years before they were abandoned.',
    wiki: 'Trelleborg (Slagelse)',
    certaintyNote: 'The timber buildings are gone, but the rampart stands and the house footprints are excavated and marked out, so the marker is drawn solid.',
  },
  {
    id: 'rok-runestone',
    primaryQuote: { text: 'In memory of Vámóðr stand these runes. And Varinn coloured them, the father, in memory of his dead son.', attribution: 'The Rök runestone (Ög 136), its opening lines (Rundata translation)', year: 'c. 800' },
    category: 'norse-site',
    certainty: 'exact',
    built: 800,
    zoom: 15,
    name: 'Rök Runestone',
    place: 'Rök church, Ödeshög, Östergötland, Sweden',
    lat: 58.2949,
    lon: 14.7757,
    date: 'c. 800',
    dateWhat: 'Stone raised',
    lede: 'The longest runic inscription in the world, full of riddles.',
    facts: [
      { label: 'Inscription', value: 'Some 760 runes on all five faces, in long-branch and short-twig runes and cipher' },
      { label: 'Found', value: 'Built into the wall of the old church; taken out in 1862 and set up in the churchyard' },
      { label: 'Reading', value: 'A father’s memorial to his son, posed as a series of questions about legends, heroes and the turning of the world' },
    ],
    story:
      'Varinn raised the stone for his dead son Vámóðr and covered it with riddles: who were the twenty kings who sat on Zealand, what were the two war-booties taken twelve times, and the tale of Theodoric riding his horse by the shore of the Hreiðsea.\n\nA 2020 study by Per Holmberg and colleagues read the riddles as fear of cosmic cold: the sun’s battle with darkness, and a dread of another “Fimbulwinter” like the years of famine after the eruptions of 536. Others read it as heroic legend or ritual. Either way, it is the first great work of Swedish literature, carved in stone.',
    wiki: 'Rök runestone',
    certaintyNote: 'The stone stands by Rök church, a few metres from where it was found, so the marker is drawn solid.',
  },
  {
    id: 'jomsborg',
    primaryQuote: { text: 'It is truly the largest of all the cities in Europe.', attribution: 'Adam of Bremen, Deeds of the Bishops of Hamburg, of Jumne at the mouth of the Oder (translations vary)', year: 'c. 1075' },
    category: 'norse-site',
    certainty: 'estimated-zone',
    built: 960,
    zoom: 9,
    name: 'Jomsborg: Stronghold of the Jomsvikings',
    place: 'Wolin Island and the Oder (Szczecin) Lagoon, Poland',
    lat: 53.84,
    lon: 14.61,
    approx: true,
    date: 'c. 960',
    dateWhat: 'Fortress founded (in the sagas)',
    lede: 'The sea-fortress of a legendary mercenary brotherhood, still unfound.',
    facts: [
      { label: 'The sagas', value: 'Jómsvíkinga saga and Heimskringla: founded by Palnatoki, with a harbour inside the walls for 360 longships behind an arched sea-gate' },
      { label: 'The laws', value: 'No man under 18 or over 50, no women in the fort, no fleeing from an equal foe, all booty shared' },
      { label: 'The real town', value: 'Wolin, a great Slavic and Scandinavian market town of the 9th–12th centuries, Adam of Bremen’s “Jumne”' },
    ],
    story:
      'The Jomsvikings were said to be a brotherhood of sworn warriors who sold their swords to Danish kings and Wendish princes from a fortress at Jómsborg on the southern Baltic coast. Their vow brought them to disaster at Hjörungavágr in Norway, and they fought on both sides of the wars that ended with Svolder.\n\nNo fortress has been found. Excavations at Wolin since the 1950s have revealed a rich trading town with Scandinavian finds, harbour quays and a hill, the Silberberg, where some place the stronghold; others think Jomsborg was a Danish garrison within or beside Wolin, or a saga invention. The hatched zones show where the search looks.',
    wiki: 'Jomsborg',
    certaintyNote:
      'No Jomsvikings’ fortress has been found. The map draws two search zones: the Wolin town site, Adam of Bremen’s Jumne, which most scholars favour; and the wider mouths of the Oder around the lagoon, where other candidates have been proposed.',
    uncertaintyPolygons: [
      { label: 'Wolin town & Silberberg — leading candidate', note: 'Excavated Viking-age port with Scandinavian finds (Polish Academy of Sciences, since the 1950s)', coordinates: ellipse(14.61, 53.84, 2.5, 2) },
      { label: 'Oder mouths & Szczecin Lagoon — wider search zone', note: 'The Dziwna, Świna and Peene mouths, where other sites have been proposed', coordinates: ellipse(14.35, 53.8, 32, 18) },
    ],
  },
  // --- Pacific homelands, ancient harbours and treasure legends --------------------
  {
    id: 'hawaiki-raiatea',
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: 500,
    zoom: 8,
    name: 'Hawaiki — Ancestral Polynesian Homeland',
    place: 'Raiatea, Tahaʻa and Bora Bora, Leeward Society Islands, French Polynesia',
    lat: -16.75,
    lon: -151.45,
    approx: true,
    date: 'c. 500',
    dateWhat: 'The voyaging homeland (traditional; no single date)',
    lede: 'The homeland every Polynesian people remembers, where the canoes came from and where souls return.',
    facts: [
      { label: 'The name', value: 'Hawaiki (Māori), Havaiʻi (old Tahitian name of Raiatea), Savaiʻi (Samoa), and Hawaiʻi itself' },
      { label: 'In tradition', value: 'The ancestral land the great canoes left; the place of origin of the gods, and where the spirits of the dead go home' },
      { label: 'In archaeology', value: 'Radiocarbon dates put the Society Islands’ settlement around AD 1000 (some argue earlier), with East Polynesia reached from West Polynesia (Samoa and Tonga)' },
    ],
    story:
      'From Aotearoa to Hawaiʻi to Rapa Nui, Polynesian genealogies begin with a voyage from Hawaiki. Māori traditions name the canoes, Tainui, Te Arawa, Mataatua, Tokomaru and the rest, that left it; at death, the spirit travels back to Hawaiki by way of the leaping place at Cape Reinga.\n\nHawaiki is more a homeland of memory than a single island: each people placed it in the islands their ancestors had come from. Raiatea, anciently called Havaiʻi, has the strongest claim in central East Polynesia. Its marae of Taputapuātea was the religious heart of the voyaging world, and the reef pass of Te Ava Moʻa its sacred gate to the ocean. The hatched zone covers Raiatea, Tahaʻa and Bora Bora; the marae itself is in Myths & Legends of the Sea.',
    wiki: 'Hawaiki',
    certaintyNote:
      'Hawaiki is a homeland of tradition, not a mapped site. The hatched zone covers the Leeward Society Islands, Raiatea (Havaiʻi), Tahaʻa and Bora Bora, which East Polynesian tradition and scholarship most often identify with it; Samoa’s Savaiʻi is the western candidate.',
    uncertaintyPolygons: [
      {
        label: 'Raiatea, Tahaʻa & Bora Bora — Havaiʻi of the Society Islands',
        note: 'The leading East Polynesian identification: Raiatea’s ancient name and the marae of Taputapuātea (UNESCO, 2017)',
        coordinates: ellipse(-151.5, -16.72, 42, 30),
      },
    ],
  },
  {
    id: 'cothon-carthage',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: -200,
    zoom: 14,
    name: 'The Cothon: Naval Harbour of Carthage',
    place: 'Salammbô, Carthage, Tunis, Tunisia',
    lat: 36.8472,
    lon: 10.3236,
    date: 'c. 200 BC',
    dateWhat: 'Circular war harbour in its final form',
    ancient: { year: -199, month: 7, day: 1, note: 'Only the era is known: excavation dates the circular harbour’s final building to the early 2nd century BC. The sky is shown for 1 July 200 BC, as a proleptic Julian date.' },
    lede: 'A circular, ringed dock for some 220 warships, with the admiral’s tower on an island in the middle.',
    facts: [
      { label: 'Plan', value: 'A rectangular merchant harbour leading by one channel to a circular naval harbour about 325 m across' },
      { label: 'Ship sheds', value: 'Appian counts docks for 220 ships round the ring and the island, each framed by Ionic columns' },
      { label: 'The admiralty', value: 'On the central island, a raised headquarters from which the admiral could watch the sea and give signals' },
      { label: 'Excavated', value: 'British and other teams from 1973, in UNESCO’s “Save Carthage” campaign; Carthage is a World Heritage Site (1979)' },
    ],
    story:
      'Carthage hid its war fleet behind walls. Ships entered a rectangular commercial harbour from the sea and passed through a single channel into the circular cothon, where they could not be seen from outside. Round the rim and on the central island ran slipways, roofed ship sheds that drew the warships up out of the water, with storerooms above.\n\nAppian’s account of the siege of 146 BC describes it, and the excavations of Henry Hurst found the island’s slipways where he said. When Scipio Aemilianus took the city, the harbour was fought over street by street and burned. Today the two basins survive as lagoons in the suburb of Salammbô, with the round island still in the middle.',
    wiki: 'Ports of Carthage',
    certaintyNote: 'The harbour is gone as a working port, but its two basins and central island survive as lagoons and are excavated, so the marker is drawn solid.',
  },
  {
    id: 'caesarea-sebastos',
    category: 'lost-city',
    certainty: 'destroyed-known',
    built: -10,
    zoom: 14,
    name: 'Caesarea Maritima: Herod’s Sunken Harbour of Sebastos',
    place: 'Caesarea, Israel',
    lat: 32.5017,
    lon: 34.8897,
    approx: true,
    date: 'c. 10 BC',
    dateWhat: 'Harbour and city dedicated to Augustus',
    ancient: { year: -9, month: 7, day: 1, note: 'Only the era is known: Josephus places the dedication in Herod’s 28th year, about 10–9 BC. The sky is shown for 1 July 10 BC, as a proleptic Julian date.' },
    lede: 'The first great harbour built of Roman concrete in the open sea, now lying broken on the sea floor.',
    facts: [
      { label: 'Built', value: 'About 22–10 BC by Herod the Great, and named Sebastos for Augustus (Sebastos in Greek)' },
      { label: 'Technique', value: 'Wooden forms floated out and filled with hydraulic concrete of Italian volcanic ash (pozzolana) and lime, which set under water' },
      { label: 'Size', value: 'Breakwaters enclosing some 20 acres (8 ha) of water; Josephus compares it to Piraeus' },
      { label: 'Fate', value: 'Sinking by the 2nd century AD, probably from subsidence along a fault and tsunamis; now 5–10 m down' },
    ],
    story:
      'The coast of Judaea has no natural harbour, so Herod built one. Engineers shipped volcanic ash from the Bay of Naples, sank huge timber caissons on the sea floor and filled them with concrete that hardened in the water, raising two long moles with towers, warehouses and a lighthouse that Josephus compared to the Pharos. A temple to Rome and Augustus looked down on the entrance.\n\nFrom here Paul was sent under guard to Rome on the voyage that ended on Malta. Within a century or two the moles began to settle and break. Since the 1970s, divers of the Caesarea Ancient Harbour Excavation Project have mapped them, and the drowned harbour is now an underwater archaeological park.',
    wiki: 'Caesarea Maritima',
    certaintyNote: 'The harbour lies broken and submerged, but its moles are mapped by underwater survey, so the marker is drawn solid.',
  },
  {
    id: 'atlantis-zones',
    primaryQuote: { text: 'In a single day and night of misfortune all your warlike men in a body sank into the earth, and the island of Atlantis in like manner disappeared in the depths of the sea.', attribution: 'Plato, Timaeus 25d (trans. Benjamin Jowett)', year: 'c. 360 BC' },
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: -360,
    zoom: 4,
    name: 'Atlantis — Classical & Geological Candidate Zones',
    place: 'Beyond the Pillars of Hercules (Gulf of Cádiz) and Santorini (Thera), Aegean',
    lat: 36.1,
    lon: -6.2,
    approx: true,
    date: 'c. 360 BC',
    dateWhat: 'Plato writes the Timaeus and Critias',
    ancient: { year: -359, month: 7, day: 1, note: ERA_ONLY },
    lede: 'Plato’s island empire beyond the Pillars, swallowed by the sea in a day and a night.',
    facts: [
      { label: 'Source', value: 'Plato’s dialogues Timaeus and Critias, the story said to come from Solon and the priests of Saïs in Egypt' },
      { label: 'The tale', value: 'A sea power larger than Libya and Asia together, 9,000 years before Solon, defeated by ancient Athens and sunk by earthquake and flood' },
      { label: 'Classical zone', value: 'Plato places it in the Atlantic “in front of” the Pillars of Hercules: the Gulf of Cádiz and the Spartel bank have drawn searchers' },
      { label: 'Geological zone', value: 'The Late Bronze Age eruption of Thera (Santorini), which buried Akrotiri and may have shaken Minoan Crete' },
    ],
    story:
      'Plato tells of Atlantis as a lesson: a proud island empire of concentric rings of land and water, rich in metals and ships, that grew arrogant, attacked the Mediterranean, was beaten by Athens and vanished beneath the sea. Most scholars read it as Plato’s own philosophical invention, and he is the only ancient source.\n\nStill, two kinds of place have drawn the search. The classical zone takes Plato at his word and looks just outside the Strait of Gibraltar, in the Gulf of Cádiz, where the drowned Spartel bank and the marshes of Doñana have each been proposed. The geological zone looks to Santorini, whose eruption blew out the heart of a round island; that story, with Knossos and the Minotaur, is told in Myths & Legends of the Sea.',
    wiki: 'Atlantis',
    certaintyNote:
      'Atlantis has never been found and may never have existed. The two hatched zones are where serious proposals cluster: the Gulf of Cádiz beyond the Pillars, as Plato’s text places it; and the Thera caldera, the Bronze Age disaster most often linked to the tale.',
    uncertaintyPolygons: [
      {
        label: 'Gulf of Cádiz & the Pillars of Hercules — classical zone',
        note: 'Plato’s own placing; candidates include the drowned Spartel bank and the Doñana marshes',
        coordinates: ellipse(-6.2, 36.1, 70, 45),
      },
      {
        label: 'Santorini (Thera) & Akrotiri — geological zone',
        note: 'Late Bronze Age eruption and caldera collapse; linked to Atlantis by Spyridon Marinatos (1939) and others',
        coordinates: ellipse(25.4, 36.4, 22, 18),
      },
    ],
  },
  {
    id: 'cocos-treasure-lima',
    category: 'lost-legend',
    certainty: 'estimated-zone',
    built: 1820,
    zoom: 10,
    name: 'Cocos Island & the Lost Treasure of Lima',
    place: 'Isla del Coco, Costa Rica, eastern Pacific',
    lat: 5.52,
    lon: -87.07,
    approx: true,
    date: '1820',
    dateWhat: 'The Mary Dear sails from Callao (legend)',
    lede: 'A rain-forest island where hundreds of expeditions have dug for a cathedral’s gold.',
    facts: [
      { label: 'The legend', value: 'In 1820, as independence armies closed on Lima, its treasures were entrusted to Captain William Thompson of the brig Mary Dear, who killed the guards and buried the hoard on Cocos' },
      { label: 'Said to include', value: 'Gold and silver plate, jewels, and a life-size gold Virgin Mary from the cathedral (accounts vary wildly)' },
      { label: 'Searchers', value: 'More than 300 expeditions; the German August Gissler lived on the island digging for nearly 20 years from 1889' },
      { label: 'Today', value: 'Cocos Island National Park, a UNESCO World Heritage Site (1997); treasure hunting is banned' },
    ],
    story:
      'The story runs like this: with San Martín’s army approaching Lima, the viceroy’s officials and the Church loaded their treasure onto Thompson’s ship for safekeeping. At sea the crew murdered the Spanish guards and sailed for Cocos, a wet, uninhabited island 550 km off Costa Rica known to whalers and pirates. They buried the hoard, were caught, and were hanged, all but Thompson and his mate, who promised to lead the Spaniards to it and escaped into the jungle.\n\nNo document of the time confirms the voyage, and the legend has grown with every retelling, mixed with tales of the pirates Benito Bonito and Edward Davis. Cocos itself is real enough: steep, cloud-wrapped, full of waterfalls, and famous now for the hammerhead sharks that school off its rocks.',
    wiki: 'Treasure of Lima',
    certaintyNote:
      'No treasure has ever been found, and the 1820 voyage is known only from later tellings. The hatched zone covers the island and its anchorages at Chatham and Wafer bays, where searchers have dug most.',
    uncertaintyPolygons: [
      {
        label: 'Isla del Coco — Chatham & Wafer bays and the island interior',
        note: 'Where Gissler and most later expeditions searched',
        coordinates: ellipse(-87.06, 5.53, 6, 5),
      },
    ],
  },
]

export const WONDER_CERTAINTY_LABEL: Record<WonderCertainty, string> = {
  exact: 'Verified Site',
  'destroyed-known': 'Ruins Verified / Destroyed',
  'estimated-zone': 'Estimated Zone — Archaeological Bounds Uncertain',
}

export const WONDER_CATEGORY_LABEL: Record<WonderCategory, string> = {
  'ancient-wonder': 'Ancient Wonder',
  'modern-wonder': 'New Wonder & Landmark',
  'lost-legend': 'Legendary & Disputed Site',
  'biblical-speculated': 'Speculated Biblical Site',
  'sky-monument': 'Archaeoastronomy & Sky Monument',
  'lost-city': 'Lost City & Caravan Oasis',
  'norse-site': 'Norse & Viking Site',
}

/** The Wonders sub-pill: all, the ancient and lost, or the modern and standing. Remembered. */
export type WonderFilter = 'all' | 'ancient-lost' | 'modern'

export const WONDER_FILTERS: { id: WonderFilter; label: string }[] = [
  { id: 'all', label: 'All Wonders' },
  { id: 'ancient-lost', label: 'Ancient & Lost' },
  { id: 'modern', label: 'Modern & Standing' },
]

/** Whether a wonder shows under the sub-pill (speculated biblical sites have their own switch). */
export const inWonderFilter = (w: Pick<Wonder, 'category'>, f: WonderFilter) =>
  f === 'all' || (f === 'modern' ? w.category === 'modern-wonder' : w.category === 'ancient-wonder' || w.category === 'lost-legend')

/** Whether a curated maritime entry is one of the wonders. */
export const isWonder = (m: Pick<MaritimePoi, 'category'>): m is Wonder => (WONDER_CATEGORIES as string[]).includes(m.category)
