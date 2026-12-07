import { MARITIME_ISLANDS } from './maritimeIslands'
import { EXPANDED_MARITIME_ATLAS } from './expandedMaritimeAtlas'
import { MARITIME_MYTHS } from './maritimeMyths'
import { WONDERS, type WonderCategory } from './wonders'
import { TRADE_STOPS } from './tradeRoutes'
import { STORM_ENTRIES } from './historicHurricanes'
import { AVIATION_STOPS } from './aviationRoutes'
import type { Model3D, PrimaryQuote } from './types'
import { MARITIME_BATTLES_MORE, MARITIME_OBSERVATORIES_MORE, MARITIME_STRAITS_MORE } from './maritimeMore'

/**
 * Four curated layers of maritime history: 29 naval battles; 25 straits, canals
 * and great capes; 12 observatories that gave sailors their time and longitude;
 * and 30 remote and historic islands. The later batches live in
 * maritimeMore.ts and maritimeIslands.ts.
 *
 * Positions are generalised (`approx`) where a battle ranged over open sea or a
 * strait runs for hundreds of kilometres: the pin marks the heart of it. Each
 * entry has a dated moment for the historical sky. Where the weather of a battle
 * is not well recorded, the entry says so rather than guess.
 */

export type MaritimeCategory = 'island' | 'battle' | 'strait' | 'observatory' | 'cable' | 'museum' | 'mystery' | 'myth' | 'trade-route' | 'aviation' | 'hurricane' | WonderCategory

export type MythTradition = 'greek' | 'norse' | 'polynesian' | 'eastern' | 'phantom'

/** The second half of a myth entry (data/maritimeMyths.ts). */
export interface MythLore {
  tradition: MythTradition
  /** Who the story is about, short. */
  figures: string
  /** The primary literary or oral source. */
  source: string
  /** Where in the source, and how old it is. */
  sourceNote?: string
  /** The Mariner's Reality: why sailors set the story here. Paragraphs split by a blank line. */
  reality: string
  /**
   * Classical art and engravings: a Wikipedia article for the lead picture, and
   * a Commons file search on a phrase, narrowed by a context word or two.
   */
  art: { wiki: string; search: string; context?: string }
}

export interface MaritimeFact {
  label: string
  value: string
}

export interface MaritimePoi {
  id: string
  category: MaritimeCategory
  name: string
  place: string
  lat: number
  lon: number
  approx?: boolean
  /** The dated moment, as written ("21 Oct 1805", "1675"). */
  date: string
  /** What happened on that date: "Battle", "Opened", "Founded". */
  dateWhat: string
  /**
   * For a date the written form cannot carry (before AD 100): the proleptic
   * Julian date with an astronomical year (480 BC is -479).
   */
  ancient?: { year: number; month: number; day: number; note: string }
  /** One line under the title. */
  lede: string
  facts: MaritimeFact[]
  /** Battles only: the weather and sea, as far as it is recorded. */
  weather?: string
  /** Paragraphs separated by a blank line. */
  story: string
  /** English Wikipedia title, for the picture plates. */
  wiki: string
  /** Sea mysteries: the competing explanations, in the order they are weighed. */
  theories?: { name: string; text: string }[]
  /** A line drawn with the pin: a cable route, a drift, or a course (lon, lat). */
  route?: [number, number][]
  routeKind?: 'cable' | 'drift' | 'course' | 'legend'
  /** What the line shows, under the reading's map note. */
  routeNote?: string
  /** Myths & sea legends only. */
  myth?: MythLore
  /** An authentic period quotation, shown as the reading's epigraph. */
  primaryQuote?: PrimaryQuote
  /** A verified 3D scan of the site, ship or object (Smithsonian 3D or a museum Sketchfab model). */
  model3d?: Model3D
}

export const MARITIME_CATEGORY_LABEL: Record<MaritimeCategory, string> = {
  island: 'Remote & historic island',
  battle: 'Naval battle',
  strait: 'Strait, canal & cape',
  observatory: 'Observatory & meridian',
  cable: 'Telegraph cable & wireless',
  museum: 'Maritime museum & tall ship',
  mystery: 'Sea mystery & ghost ship',
  myth: 'Myth & sea legend',
  'trade-route': 'Trade & spice route waystation',
  aviation: 'Historic flight airfield & waypoint',
  hurricane: 'Historic hurricane & tempest',
  'lost-city': 'Lost city & caravan oasis',
  'ancient-wonder': 'Ancient wonder of the world',
  'modern-wonder': 'New wonder & landmark',
  'lost-legend': 'Legendary & disputed site',
  'biblical-speculated': 'Speculated biblical site',
  'sky-monument': 'Archaeoastronomy & sky monument',
  'norse-site': 'Norse & Viking site',
}

export const MARITIME_LANDMARKS: MaritimePoi[] = [
  // --- Historic Naval Battles ------------------------------------------------
  {
    id: 'salamis',
    primaryQuote: { text: 'O sons of the Greeks, go on! Free your fatherland, free your children, your wives.', attribution: 'Aeschylus, The Persians, the Greek battle cry as a Persian messenger recalls it (translations vary)', year: '472 BC' },
    category: 'battle',
    name: 'Battle of Salamis',
    place: 'Strait of Salamis, Saronic Gulf, Greece',
    lat: 37.955,
    lon: 23.56,
    date: 'Sep 480 BC',
    dateWhat: 'Battle',
    ancient: {
      year: -479,
      month: 9,
      day: 29,
      note: 'The day is the traditional reckoning (late September 480 BC; some scholars argue for August). Shown as a proleptic Julian date.',
    },
    lede: 'Greek triremes trap the Persian fleet in a narrow strait.',
    facts: [
      { label: 'Commanders', value: 'Themistocles of Athens and Eurybiades of Sparta; for Persia, King Xerxes watching from the shore' },
      { label: 'Fleets', value: 'About 370 Greek triremes (Herodotus gives 378) against a much larger Persian fleet' },
      { label: 'Outcome', value: 'Decisive Greek victory; Xerxes withdrew most of his army from Greece' },
    ],
    weather:
      'Plutarch says Themistocles waited for the fresh breeze that rose from the sea each morning and raised a swell in the strait. It troubled the tall Persian ships more than the low Greek triremes.',
    story:
      'After the fall of Athens, the allied Greek fleet sheltered behind the island of Salamis. Themistocles persuaded the allies to fight there, in narrow water where Persian numbers counted for little. By tradition he also sent a false message to Xerxes, luring the Persians into the strait.\n\nPacked into the channel, the Persian ships fouled one another, and the Greek triremes rammed them in turn. Xerxes watched the defeat from a throne on the slopes of Mount Aigaleo. It was one of the first great naval battles in recorded history.',
    wiki: 'Battle of Salamis',
  },
  {
    id: 'lepanto',
    primaryQuote: { text: 'The most noble occasion that past centuries have seen, or present or future ones can hope to see.', attribution: 'Miguel de Cervantes, who fought and lost the use of his left hand at Lepanto, prologue to Don Quixote, Part II', year: '1615' },
    category: 'battle',
    name: 'Battle of Lepanto',
    place: 'Gulf of Patras, off western Greece',
    lat: 38.3,
    lon: 21.1,
    approx: true,
    date: '7 Oct 1571',
    dateWhat: 'Battle',
    lede: 'The last great battle of oared galleys.',
    facts: [
      { label: 'Commanders', value: 'Don John of Austria for the Holy League; Müezzinzade Ali Pasha for the Ottoman Empire' },
      { label: 'Fleets', value: 'Over 200 galleys on each side; the League also brought six heavy Venetian galleasses' },
      { label: 'Outcome', value: 'Holy League victory; most of the Ottoman fleet was taken or sunk and Ali Pasha was killed' },
    ],
    weather:
      'The sea was calm, as galley warfare needed. Christian accounts say the wind, against them at dawn, dropped and turned in their favour before the fleets met.',
    story:
      'The Holy League of Spain, Venice, the Papacy and their allies met the Ottoman fleet at the mouth of the Gulf of Patras. The Venetian galleasses, floating gun platforms, broke up the Ottoman line before the galleys closed.\n\nThe fight became a melee of boarding parties across locked hulls. About 12,000 Christian galley slaves were freed. Among the wounded was a young soldier, Miguel de Cervantes, who lost the use of his left hand.',
    wiki: 'Battle of Lepanto',
  },
  {
    id: 'chesapeake',
    category: 'battle',
    name: 'Battle of the Chesapeake',
    place: 'Off the Virginia Capes, USA',
    lat: 36.95,
    lon: -75.85,
    approx: true,
    date: '5 Sep 1781',
    dateWhat: 'Battle',
    lede: 'A French fleet seals the bay, and with it the fate of Yorktown.',
    facts: [
      { label: 'Commanders', value: 'Comte de Grasse for France; Rear Admiral Thomas Graves, with Samuel Hood, for Britain' },
      { label: 'Fleets', value: '24 French ships of the line against 19 British' },
      { label: 'Outcome', value: 'Tactically indecisive; strategically a French victory that cut off Cornwallis at Yorktown' },
    ],
    weather: 'The weather on the day is not well recorded. The fleets fought in the afternoon, and only their leading ships became fully engaged.',
    story:
      'De Grasse had brought his fleet north from the Caribbean into Chesapeake Bay. When Graves arrived, the French stood out to meet him. Confused signals left much of the British line out of the fight.\n\nThe fleets drifted apart over the following days, and Graves sailed back to New York. With no way to escape by sea, Lord Cornwallis surrendered at Yorktown on 19 October 1781, which effectively decided the American War of Independence.',
    wiki: 'Battle of the Chesapeake',
  },
  {
    id: 'nile',
    primaryQuote: { text: 'Before this time tomorrow I shall have gained a peerage or Westminster Abbey.', attribution: 'Rear-Admiral Horatio Nelson to his officers before the battle, as reported', year: '1798' },
    category: 'battle',
    name: 'Battle of the Nile',
    place: 'Aboukir Bay, Egypt',
    lat: 31.34,
    lon: 30.08,
    date: '1 Aug 1798',
    dateWhat: 'Battle',
    lede: 'Nelson finds Napoleon’s fleet at anchor and destroys it by night.',
    facts: [
      { label: 'Commanders', value: 'Rear Admiral Horatio Nelson (HMS Vanguard); Vice Admiral François-Paul Brueys (L’Orient)' },
      { label: 'Fleets', value: '13 British ships of the line and a 50-gun ship against 13 French ships of the line and 4 frigates' },
      { label: 'Outcome', value: 'Decisive British victory; 11 French ships of the line were taken or destroyed' },
    ],
    weather:
      'The British came in on a northerly breeze late in the afternoon, and much of the battle was fought in darkness. At about 10 pm the French flagship L’Orient caught fire and blew up.',
    story:
      'Nelson had hunted the fleet that carried Napoleon’s army to Egypt across the Mediterranean. He found it anchored in a line in Aboukir Bay, and attacked at once. Some of his captains slipped between the French ships and the shore, so the French were attacked from both sides.\n\nBrueys was killed on his quarterdeck. The explosion of L’Orient halted the battle for some minutes. Napoleon’s army was left stranded in Egypt.',
    wiki: 'Battle of the Nile',
  },
  {
    id: 'trafalgar',
    primaryQuote: { text: 'England expects that every man will do his duty.', attribution: 'Vice-Admiral Lord Nelson’s signal from HMS Victory, 21 October 1805', year: '1805' },
    category: 'battle',
    name: 'Battle of Trafalgar',
    place: 'Off Cape Trafalgar, Spain',
    lat: 36.28,
    lon: -6.25,
    approx: true,
    date: '21 Oct 1805',
    dateWhat: 'Battle',
    lede: '“England expects that every man will do his duty.”',
    facts: [
      { label: 'Commanders', value: 'Vice Admiral Lord Nelson (HMS Victory) and Cuthbert Collingwood; Pierre-Charles Villeneuve and Federico Gravina' },
      { label: 'Fleets', value: '27 British ships of the line against 33 French and Spanish' },
      { label: 'Outcome', value: 'Decisive British victory; 22 allied ships were lost and none British. Nelson was killed' },
    ],
    weather:
      'Light airs and a heavy Atlantic swell slowed the British approach to a crawl. A severe gale followed the battle, and many of the captured ships were wrecked or scuttled in the storm.',
    story:
      'Nelson attacked in two columns at right angles to the Franco-Spanish line, cutting it in three. Collingwood’s Royal Sovereign broke through first; Victory followed at the head of the second column.\n\nA French marksman in the rigging of Redoutable shot Nelson, who died below decks as the battle ended. Trafalgar ended Napoleon’s hopes of invading Britain and gave the Royal Navy command of the seas for a century.',
    wiki: 'Battle of Trafalgar',
  },
  {
    id: 'hampton-roads',
    category: 'battle',
    name: 'Battle of Hampton Roads',
    place: 'Hampton Roads, Virginia, USA',
    lat: 36.98,
    lon: -76.33,
    date: '9 Mar 1862',
    dateWhat: 'Battle',
    lede: 'The first duel between ironclad warships.',
    facts: [
      { label: 'Commanders', value: 'Lt. John L. Worden (USS Monitor); Lt. Catesby ap Roger Jones (CSS Virginia)' },
      { label: 'Ships', value: 'USS Monitor against CSS Virginia, built on the hull of the burned USS Merrimack' },
      { label: 'Outcome', value: 'Tactically a draw; the Union blockade held' },
    ],
    weather: 'The weather is not well recorded beyond calm water in the roadstead, where the two ships fought at close range for about four hours.',
    story:
      'On 8 March 1862 the Virginia sank the wooden frigates Cumberland and Congress. That night the Monitor arrived from New York. The next morning the two ironclads pounded each other at close range, and neither could pierce the other’s armour.\n\nThe Virginia withdrew; the Monitor kept the Union fleet safe. Navies across the world understood that day that the age of wooden warships was over.',
    wiki: 'Battle of Hampton Roads',
  },
  {
    id: 'tsushima',
    category: 'battle',
    name: 'Battle of Tsushima',
    place: 'Tsushima Strait, between Korea and Japan',
    lat: 34.55,
    lon: 130.1,
    approx: true,
    date: '27 May 1905',
    dateWhat: 'Battle',
    lede: 'A Russian fleet sails halfway round the world to its destruction.',
    facts: [
      { label: 'Commanders', value: 'Admiral Tōgō Heihachirō (Mikasa); Admiral Zinovy Rozhestvensky' },
      { label: 'Fleets', value: 'The Japanese Combined Fleet against the Russian Second and Third Pacific Squadrons' },
      { label: 'Outcome', value: 'Decisive Japanese victory; nearly the whole Russian fleet was sunk, captured or interned, for three Japanese torpedo boats' },
    ],
    weather: 'Tōgō’s report that morning said the weather was fine but the waves were high. Haze limited visibility, and the heavy sea troubled the low-lying Russian battleships.',
    story:
      'The Russian Baltic Fleet had sailed some 18,000 nautical miles from the Baltic to reach the Pacific. A Japanese scouting ship found it before dawn. Tōgō crossed ahead of the Russian line and concentrated his fire on its flagships.\n\nTsushima was the only decisive battle ever fought between fleets of steel battleships. It ended the Russo-Japanese War and announced Japan as a naval power.',
    wiki: 'Battle of Tsushima',
  },
  {
    id: 'jutland',
    primaryQuote: { text: 'There seems to be something wrong with our bloody ships today.', attribution: 'Vice-Admiral Sir David Beatty, as two of his battlecruisers blew up, as his flag captain recalled it', year: '1916' },
    category: 'battle',
    name: 'Battle of Jutland',
    place: 'North Sea, off Jutland, Denmark',
    lat: 56.75,
    lon: 5.9,
    approx: true,
    date: '31 May 1916',
    dateWhat: 'Battle',
    lede: 'The greatest clash of battleships in history.',
    facts: [
      { label: 'Commanders', value: 'Admiral Sir John Jellicoe and Vice Admiral David Beatty; Vice Admiral Reinhard Scheer and Franz Hipper' },
      { label: 'Fleets', value: '151 British ships against 99 German' },
      { label: 'Outcome', value: 'Inconclusive. Britain lost 14 ships and 6,094 men; Germany 11 ships and 2,551 men, but its fleet stayed in port' },
    ],
    weather: 'The sea was calm, but haze and funnel smoke cut visibility, so neither side could see much of the other. The fighting went on into the short summer night.',
    story:
      'Beatty’s battlecruisers met Hipper’s first and lost two, Indefatigable and Queen Mary, to magazine explosions. “There seems to be something wrong with our bloody ships today,” Beatty remarked.\n\nJellicoe’s Grand Fleet twice crossed the German line, and Scheer twice turned away into the smoke. In the night the Germans slipped home behind the British fleet. Britain lost more ships, but it kept control of the North Sea.',
    wiki: 'Battle of Jutland',
  },
  {
    id: 'midway',
    category: 'battle',
    name: 'Battle of Midway',
    place: 'North Pacific, northwest of Midway Atoll',
    lat: 30.3,
    lon: -178.6,
    approx: true,
    date: '4 Jun 1942',
    dateWhat: 'Battle',
    lede: 'In five minutes, three Japanese carriers are set ablaze.',
    facts: [
      { label: 'Commanders', value: 'Admiral Chester Nimitz, with Rear Admirals Frank Jack Fletcher and Raymond Spruance; Admiral Isoroku Yamamoto and Vice Admiral Chūichi Nagumo' },
      { label: 'Carriers', value: 'Enterprise, Hornet and Yorktown against Akagi, Kaga, Sōryū and Hiryū' },
      { label: 'Outcome', value: 'Decisive US victory; Japan lost all four carriers, the US lost Yorktown' },
    ],
    weather: 'A weather front screened the Japanese approach. On the day itself there was scattered cloud, which helped hide the American dive bombers until they attacked.',
    story:
      'US codebreakers had learned that Japan meant to attack Midway, and Nimitz set an ambush. Torpedo squadrons attacked first and were nearly wiped out. But they drew the Japanese fighters down to sea level.\n\nAt about 10:20 American dive bombers arrived overhead and hit Akagi, Kaga and Sōryū, their decks crowded with armed and fuelled aircraft. Hiryū struck back and crippled Yorktown before she too was sunk. Midway was the turning point of the Pacific war.',
    wiki: 'Battle of Midway',
  },
  {
    id: 'leyte-gulf',
    category: 'battle',
    name: 'Battle of Leyte Gulf',
    place: 'Off Samar and Leyte, Philippines',
    lat: 11.67,
    lon: 126.33,
    approx: true,
    date: '25 Oct 1944',
    dateWhat: 'Battle off Samar',
    lede: 'The largest naval battle of the Second World War.',
    facts: [
      { label: 'Commanders', value: 'Admirals William Halsey and Thomas Kinkaid; Admirals Takeo Kurita, Jisaburō Ozawa, Shōji Nishimura and Kiyohide Shima' },
      { label: 'Fleets', value: 'Over 200 US warships against the bulk of the Imperial Japanese Navy' },
      { label: 'Outcome', value: 'Decisive Allied victory; Japan lost four carriers, three battleships including Musashi, and many cruisers' },
    ],
    weather: 'Off Samar on 25 October, rain squalls and smoke screens helped the small escort carriers of “Taffy 3” hide from Kurita’s battleships.',
    story:
      'Japan threw nearly its whole fleet at the American landings on Leyte, from 23 to 26 October 1944. Halsey took the bait of Ozawa’s decoy carriers and steamed north. Kurita’s battleships then came through the San Bernardino Strait.\n\nOff Samar, a handful of escort carriers, destroyers and destroyer escorts fought them off. Kurita turned back within reach of the landing beaches. The battle also saw the first organised kamikaze attacks.',
    wiki: 'Battle of Leyte Gulf',
  },

  ...MARITIME_BATTLES_MORE,
  // The Viking Age at sea.
  {
    id: 'svolder',
    primaryQuote: { text: '“What was it that broke so loudly?” “Norway, king, from your hands.”', attribution: 'Snorri Sturluson, Heimskringla, Saga of Olaf Tryggvason, when Einar Thambarskelfir’s bow is shot in two (translations vary)', year: 'c. 1230' },
    category: 'battle',
    name: 'Battle of Svolder',
    place: 'Western Baltic: the Øresund, or off the island of Svolder near Rügen',
    lat: 55.85,
    lon: 12.75,
    approx: true,
    date: '9 Sep 1000',
    dateWhat: 'Battle',
    lede: 'King Olaf Tryggvason’s last stand on the Long Serpent.',
    facts: [
      { label: 'Commanders', value: 'Olaf Tryggvason, King of Norway; against Sweyn Forkbeard of Denmark, Olof Skötkonung of Sweden and Earl Eric Hákonarson of Lade' },
      { label: 'Fleets', value: 'Olaf’s 11 ships, led by the Long Serpent (Ormen Lange), against a coalition fleet the sagas put at some 70 ships' },
      { label: 'Outcome', value: 'Olaf leapt overboard in his mail and was never seen again; Norway was divided among the victors' },
      { label: 'Where', value: 'Adam of Bremen puts the battle in the Øresund; the sagas at an island called Svolder off the Wendish coast. The pin marks the Øresund' },
    ],
    weather: 'Not recorded. The sagas describe a fine late-summer day, with the fleets waiting in the lee of the island for Olaf’s ships to pass.',
    story:
      'Olaf Tryggvason, who had forced Christianity on Norway, was sailing home from Wendland with a fleet strung out along the coast. His enemies lay in wait behind an island and let the smaller ships pass until the Long Serpent came by. Olaf’s flagship, built at Nidaros, was the largest longship of her day, with 34 rowing benches a side by the saga’s count.\n\nOlaf lashed his ships together into a floating fortress, and the fight became a slaughter across the decks. The Danes and Swedes were beaten off; Earl Eric of Lade, in his iron-rammed ship Járnbarðinn, cleared the Norwegian ships one by one until he boarded the Long Serpent. When all was lost, Olaf leapt over the side with his shield and sank. Legends that he swam away and lived as a monk in the Holy Land grew up soon after.',
    wiki: 'Battle of Svolder',
  },
  {
    id: 'hjorungavagr',
    primaryQuote: { text: 'Overboard, all Bui’s men!', attribution: 'Bui the Stout, leaping into the sea with his gold, in Snorri Sturluson’s Heimskringla, Saga of Olaf Tryggvason (translations vary)', year: 'c. 1230' },
    category: 'battle',
    name: 'Battle of Hjörungavágr',
    place: 'Hjørungavåg, Hareidlandet, Sunnmøre, Norway',
    lat: 62.36,
    lon: 6.07,
    approx: true,
    date: '15 Sep 986',
    dateWhat: 'Battle (the sagas give no day)',
    lede: 'The Jomsvikings broken by Earl Haakon’s fleet in a freak hailstorm.',
    facts: [
      { label: 'Commanders', value: 'Earl Haakon Sigurdsson and his son Eric of Lade; against the Jomsvikings under Sigvaldi Strut-Haraldsson, Bui the Stout and Vagn Åkesson' },
      { label: 'Fleets', value: 'The sagas give the Jomsvikings 60 ships and Earl Haakon about 180' },
      { label: 'Outcome', value: 'Norwegian victory; Sigvaldi fled, Bui leapt overboard with his chests of gold, and the young Vagn was spared' },
      { label: 'Date', value: 'The year is uncertain (between about 974 and 987). The sagas give no day: 15 September 986 is a working date for the sky' },
    ],
    weather:
      'The sagas tell of a sudden storm from the north, with hail so heavy that it drove into the Jomsvikings’ faces and soaked their bowstrings, while Haakon’s men had it at their backs. Haakon is said to have bought it from his patron goddess Thorgerd Hölgabrúd with the sacrifice of his son.',
    story:
      'The Jomsvikings, a brotherhood of mercenaries sworn to fear no one and never flee, made a drunken vow at a funeral feast in Denmark to drive Earl Haakon out of Norway. They sailed north with 60 ships and met the earl’s fleet in the bay of Hjörungavágr, on the Sunnmøre coast.\n\nThe battle went against Haakon until he went ashore to pray to Thorgerd. The sky darkened, hail struck from the north, and the tide of the fight turned. Sigvaldi fled with his ships. Bui the Stout, his lips cut away by a sword-blow, took two chests of gold under his arms and leapt into the sea. The captured Jomsvikings were beheaded one by one on a log, joking to the end, until the young Vagn was spared for his courage.',
    wiki: 'Battle of Hjörungavágr',
  },

  // --- Historic Straits, Canals & Capes --------------------------------------
  {
    id: 'strait-of-gibraltar',
    category: 'strait',
    name: 'Strait of Gibraltar',
    place: 'Between Spain and Morocco',
    lat: 35.97,
    lon: -5.5,
    date: '711',
    dateWhat: 'Tariq ibn Ziyad crosses',
    lede: 'The Pillars of Hercules, gate between the Mediterranean and the Atlantic.',
    facts: [
      { label: 'Connects', value: 'The Mediterranean Sea and the Atlantic Ocean' },
      { label: 'Narrowest', value: 'About 13–14 km (about 7.5 nmi)' },
    ],
    story:
      'To the ancients, the rock of Gibraltar and Jebel Musa across the water were the Pillars of Hercules, the edge of the known world. In 711 Tariq ibn Ziyad crossed from Africa with an army, and the rock still carries his name: Jabal Tariq.\n\nA surface current flows in from the Atlantic, while saltier water flows out along the bottom. Sailing ships could wait weeks for an easterly wind to carry them out. Trafalgar was fought just west of the strait.',
    wiki: 'Strait of Gibraltar',
  },
  {
    id: 'strait-of-dover',
    category: 'strait',
    name: 'Strait of Dover',
    place: 'Between England and France',
    lat: 51.0,
    lon: 1.45,
    date: '25 Jul 1909',
    dateWhat: 'Louis Blériot flies across',
    lede: 'The narrowest part of the English Channel, and its busiest.',
    facts: [
      { label: 'Connects', value: 'The English Channel and the North Sea' },
      { label: 'Narrowest', value: 'About 33 km (18 nmi), Dover to Cap Gris-Nez' },
    ],
    story:
      'The strait has been England’s moat and its doorway. In 1588 the Spanish Armada anchored off Calais at its southern end before English fireships broke it up (see the Battle of Gravelines). On 25 July 1909 Louis Blériot flew across it from Calais to Dover in about 37 minutes, the first crossing of the Channel by aeroplane.\n\nToday the strait is one of the busiest shipping lanes in the world, divided into separate lanes for traffic in each direction. The white cliffs of Dover can be seen from France on a clear day.',
    wiki: 'Strait of Dover',
  },
  {
    id: 'dardanelles',
    category: 'strait',
    name: 'Dardanelles (Hellespont)',
    place: 'Çanakkale, Türkiye',
    lat: 40.13,
    lon: 26.38,
    date: '18 Mar 1915',
    dateWhat: 'Allied naval attack',
    lede: 'The narrow sea between Europe and Asia.',
    facts: [
      { label: 'Connects', value: 'The Aegean Sea and the Sea of Marmara' },
      { label: 'Length', value: 'About 61 km; at its narrowest about 1.2 km' },
    ],
    story:
      'The ancient Hellespont is the strait of Hero and Leander, which Leander swam each night. Xerxes crossed it on a bridge of boats in 480 BC, and Lord Byron swam it in 1810. Troy stood near its Aegean mouth.\n\nOn 18 March 1915 an Anglo-French fleet tried to force the Narrows. Mines laid in an unswept line sank the battleships Bouvet, Irresistible and Ocean. The failure led to the Gallipoli landings a month later.',
    wiki: 'Dardanelles',
  },
  {
    id: 'suez-canal',
    category: 'strait',
    name: 'Suez Canal',
    place: 'Ismailia, Egypt',
    lat: 30.59,
    lon: 32.32,
    approx: true,
    date: '17 Nov 1869',
    dateWhat: 'Opened',
    lede: 'The sea road from Europe to Asia without rounding Africa.',
    facts: [
      { label: 'Connects', value: 'The Mediterranean Sea and the Red Sea' },
      { label: 'Length', value: 'About 193 km, with no locks' },
    ],
    story:
      'Ferdinand de Lesseps’ company dug the canal over ten years. It opened in November 1869 with a procession of ships led by the French imperial yacht L’Aigle, carrying Empress Eugénie.\n\nThe canal cut the voyage from London to Bombay by thousands of miles, and favoured steamships over sail. Egypt nationalised it in 1956, which led to the Suez Crisis. It was closed from 1967 to 1975 after the Six-Day War.',
    wiki: 'Suez Canal',
  },
  {
    id: 'strait-of-hormuz',
    category: 'strait',
    name: 'Strait of Hormuz',
    place: 'Between Iran and the Musandam Peninsula, Oman',
    lat: 26.57,
    lon: 56.25,
    date: '1507',
    dateWhat: 'Albuquerque comes to Hormuz',
    lede: 'The narrow mouth of the Persian Gulf.',
    facts: [
      { label: 'Connects', value: 'The Persian Gulf and the Gulf of Oman' },
      { label: 'Narrowest', value: 'About 39 km (21 nmi)' },
    ],
    story:
      'The island kingdom of Hormuz was one of the great trading ports of the medieval world. Afonso de Albuquerque attacked it in 1507 and secured it for Portugal in 1515. The Portuguese held it until 1622, when a Persian army with English ships drove them out.\n\nToday a large share of the world’s seaborne oil passes through the strait, in two narrow shipping lanes.',
    wiki: 'Strait of Hormuz',
  },
  {
    id: 'strait-of-malacca',
    category: 'strait',
    name: 'Strait of Malacca',
    place: 'Between the Malay Peninsula and Sumatra',
    lat: 2.5,
    lon: 101.2,
    approx: true,
    date: '24 Aug 1511',
    dateWhat: 'Portugal takes Malacca',
    lede: 'The monsoon gateway between the Indian Ocean and the South China Sea.',
    facts: [
      { label: 'Connects', value: 'The Andaman Sea (Indian Ocean) and the South China Sea' },
      { label: 'Length', value: 'About 900 km' },
    ],
    story:
      'Ships of the spice trade waited at Malacca for the monsoon to change, and the city grew rich on their trade. Albuquerque captured it for Portugal in 1511; the Dutch took it in 1641.\n\nThe strait was long notorious for piracy, and it is one of the busiest shipping lanes on earth. Its southern end narrows into the Singapore Strait.',
    wiki: 'Strait of Malacca',
  },
  {
    id: 'torres-strait',
    category: 'strait',
    name: 'Torres Strait',
    place: 'Between Cape York, Australia, and New Guinea',
    lat: -10.5,
    lon: 142.3,
    approx: true,
    date: '1606',
    dateWhat: 'Luis Váez de Torres sails through',
    lede: 'A maze of reefs and islands at the top of Australia.',
    facts: [
      { label: 'Connects', value: 'The Arafura Sea and the Coral Sea' },
      { label: 'Width', value: 'About 150 km, strewn with reefs and islands' },
    ],
    story:
      'The Spanish navigator Luis Váez de Torres sailed through in 1606, proving that New Guinea was not joined to a southern continent. His report lay unknown in Spanish archives for over a century. In 1770 James Cook passed through in Endeavour.\n\nThe Torres Strait Islanders have their own distinct cultures. Large ships still take licensed pilots through the shallow, reef-strewn channels.',
    wiki: 'Torres Strait',
  },
  {
    id: 'bering-strait',
    category: 'strait',
    name: 'Bering Strait',
    place: 'Between Chukotka, Russia, and Alaska, USA',
    lat: 65.75,
    lon: -168.9,
    date: '1728',
    dateWhat: 'Vitus Bering sails through',
    lede: 'Where Asia and America almost touch.',
    facts: [
      { label: 'Connects', value: 'The Bering Sea (Pacific) and the Chukchi Sea (Arctic)' },
      { label: 'Narrowest', value: 'About 82 km' },
    ],
    story:
      'The Danish navigator Vitus Bering, sailing for Russia, passed through in 1728, though fog hid the American shore. In the Ice Age the strait was dry land, the Bering land bridge over which people first reached the Americas.\n\nThe two Diomede Islands lie in the middle, less than 4 km apart. The International Date Line runs between them, so the two islands are almost a day apart.',
    wiki: 'Bering Strait',
  },
  {
    id: 'strait-of-magellan',
    category: 'strait',
    name: 'Strait of Magellan',
    place: 'Patagonia, Chile',
    lat: -53.6,
    lon: -70.7,
    approx: true,
    date: '21 Oct 1520',
    dateWhat: 'Magellan enters the strait',
    lede: 'The passage that let the first circumnavigation through.',
    facts: [
      { label: 'Connects', value: 'The Atlantic and Pacific Oceans' },
      { label: 'Length', value: 'About 570 km, through narrows and fjords' },
    ],
    story:
      'Ferdinand Magellan entered the strait in October 1520 and took 38 days to thread it. One of his ships, the San Antonio, deserted and sailed home. He named the ocean beyond the Pacific for its calm.\n\nThe strait’s winds and currents are fierce, and many later captains chose the open sea round Cape Horn instead. Steamships made it a busy route again until the Panama Canal opened.',
    wiki: 'Strait of Magellan',
  },
  {
    id: 'panama-canal',
    category: 'strait',
    name: 'Panama Canal',
    place: 'Isthmus of Panama',
    lat: 9.1,
    lon: -79.7,
    approx: true,
    date: '15 Aug 1914',
    dateWhat: 'Opened',
    lede: 'Ships climb over a continent on a staircase of locks.',
    facts: [
      { label: 'Connects', value: 'The Atlantic (Caribbean) and the Pacific' },
      { label: 'Length', value: 'About 82 km, with locks raising ships to Gatun Lake' },
    ],
    story:
      'A French company under Ferdinand de Lesseps began digging in 1881. It failed, defeated by landslides, yellow fever and malaria that killed thousands of workers. The United States took over in 1904 and built a canal with locks and a vast man-made lake.\n\nThe SS Ancon made the first official transit on 15 August 1914, days after war broke out in Europe. The canal passed to Panama at the end of 1999.',
    wiki: 'Panama Canal',
  },

  ...MARITIME_STRAITS_MORE,

  // --- Maritime Observatories & Meridians -------------------------------------
  {
    id: 'uraniborg',
    category: 'observatory',
    name: 'Uraniborg (Tycho Brahe)',
    place: 'Island of Ven, Øresund, Sweden',
    lat: 55.9078,
    lon: 12.6966,
    date: '8 Aug 1576',
    dateWhat: 'Foundation stone laid',
    lede: 'The island observatory whose measurements founded modern astronomy.',
    facts: [
      { label: 'Founded by', value: 'Tycho Brahe, granted the island by King Frederick II of Denmark' },
      { label: 'Famous for', value: 'Star and planet positions measured to about one minute of arc, without a telescope' },
    ],
    story:
      'Tycho built Uraniborg, a castle of astronomy, and later the half-underground Stjerneborg beside it, where his instruments were sheltered from the wind. For twenty years his assistants measured the stars and planets night after night.\n\nJohannes Kepler used Tycho’s observations of Mars to discover that planets move in ellipses. Accurate star positions were the foundation of every navigator’s tables that followed. Little survives above ground today.',
    wiki: 'Uraniborg',
  },
  {
    id: 'paris-observatory',
    category: 'observatory',
    name: 'Paris Observatory',
    place: 'Paris, France',
    lat: 48.8364,
    lon: 2.3364,
    date: '21 Jun 1667',
    dateWhat: 'Meridian traced',
    lede: 'Home of the Paris Meridian, France’s zero of longitude.',
    facts: [
      { label: 'Meridian', value: 'The Paris Meridian, 2°20′14″ east of Greenwich' },
      { label: 'Famous for', value: 'The Cassini family of astronomers; the survey of France; measuring the metre' },
    ],
    story:
      'Founded under Louis XIV, the observatory’s meridian was traced on the summer solstice of 1667. Giovanni Domenico Cassini and three generations of his descendants directed it and mapped France by triangulation.\n\nFrench charts counted longitude from Paris for over two centuries. France abstained at the 1884 meridian conference, and it kept Paris time until 1911. Bronze Arago medallions in the streets of Paris still mark the old meridian.',
    wiki: 'Paris Observatory',
  },
  {
    id: 'greenwich',
    primaryQuote: { text: '…rectifying the tables of the motions of the heavens, and the places of the fixed stars, so as to find out the so-much-desired longitude of places, for the perfecting the art of navigation.', attribution: 'Royal warrant of Charles II appointing John Flamsteed the first Astronomer Royal', year: '1675' },
    category: 'observatory',
    name: 'Royal Observatory, Greenwich',
    place: 'Greenwich, London, England',
    lat: 51.4769,
    lon: -0.0005,
    date: '10 Aug 1675',
    dateWhat: 'Foundation stone laid',
    lede: 'Longitude 0°: the Prime Meridian of the world.',
    facts: [
      { label: 'Founded by', value: 'King Charles II, “to find out the so much desired longitude of places”' },
      { label: 'Meridian', value: 'The Prime Meridian, defined by Airy’s transit circle (1851) and adopted in 1884' },
      { label: 'Famous for', value: 'The first Astronomer Royal, John Flamsteed; Harrison’s marine timekeepers; the time ball, dropped daily since 1833' },
    ],
    wiki: 'Royal Observatory, Greenwich',
    story: 'The observatory was built to solve the longitude problem: to give sailors star tables accurate enough to find their position at sea. The red time ball on its roof drops at 13:00 each day, so ships in the Thames could set their chronometers.\n\nThe other answer to longitude was a clock that kept true time at sea. John Harrison, a Yorkshire carpenter, spent decades building marine timekeepers, now shown here: H1, H2 and H3, then H4, a large pocket watch. On a voyage to Jamaica in 1761–62, H4 lost only about five seconds in 81 days. The Board of Longitude made Harrison prove it again, and in 1766–67 the Astronomer Royal Nevil Maskelyne put H4 through ten months of trials at Greenwich. Harrison was finally rewarded by Parliament in 1773.\n\nFor the next century and more, the Royal Observatory tested and rated chronometers for the Navy, holding annual trials that set makers in competition. In 1884 the International Meridian Conference in Washington chose the meridian through Greenwich as the world’s zero of longitude, and Greenwich Mean Time became the basis of the world’s time zones.',
  },
  {
    id: 'cape-observatory',
    category: 'observatory',
    name: 'Royal Observatory, Cape of Good Hope',
    place: 'Observatory, Cape Town, South Africa',
    lat: -33.9345,
    lon: 18.4772,
    date: '1820',
    dateWhat: 'Founded',
    lede: 'Greenwich’s partner under the southern sky.',
    facts: [
      { label: 'First astronomer', value: 'Fearon Fallows, His Majesty’s Astronomer at the Cape' },
      { label: 'Famous for', value: 'Southern star catalogues; David Gill’s photographic survey of the southern sky' },
    ],
    story:
      'The British Admiralty founded the observatory to chart the southern stars, which navigators needed on the long voyages round the Cape. Thomas Maclear later re-measured the arc of the meridian in South Africa.\n\nUnder David Gill it pioneered photographing the sky for star catalogues. It is now the headquarters of the South African Astronomical Observatory.',
    wiki: 'Royal Observatory, Cape of Good Hope',
  },
  {
    id: 'usno',
    category: 'observatory',
    name: 'U.S. Naval Observatory',
    place: 'Washington, D.C., USA',
    lat: 38.9216,
    lon: -77.067,
    date: '1830',
    dateWhat: 'Depot of Charts and Instruments founded',
    lede: 'The Navy’s keeper of time, charts and the stars.',
    facts: [
      { label: 'Founded as', value: 'The Navy’s Depot of Charts and Instruments, caring for chronometers and charts' },
      { label: 'Famous for', value: 'Matthew Fontaine Maury’s wind and current charts; Asaph Hall’s discovery of the moons of Mars (1877); the US master clock' },
    ],
    story:
      'Under Matthew Fontaine Maury, from 1844, the observatory gathered thousands of ships’ logs into wind and current charts that shortened voyages around the world. In 1877 Asaph Hall found the two moons of Mars with its 26-inch refractor.\n\nThe observatory moved to its present hill in 1893. Its atomic clocks, with those of NIST, keep official time for the United States and drive GPS timing.',
    wiki: 'United States Naval Observatory',
  },
  {
    id: 'pulkovo',
    category: 'observatory',
    name: 'Pulkovo Observatory',
    place: 'Pulkovo Heights, St Petersburg, Russia',
    lat: 59.7715,
    lon: 30.3266,
    date: '1839',
    dateWhat: 'Opened',
    lede: 'Once called the astronomical capital of the world.',
    facts: [
      { label: 'First director', value: 'Friedrich Georg Wilhelm von Struve' },
      { label: 'Meridian', value: 'The Pulkovo meridian, zero of longitude for many Russian maps' },
      { label: 'Famous for', value: 'Precise star positions; for a time, the largest refracting telescope in the world' },
    ],
    story:
      'Struve made Pulkovo the finest observatory of its day, with a 15-inch refractor that was the largest in the world when it opened. Its star catalogues set the standard for precision.\n\nStruve also led the survey of the Struve Geodetic Arc, from Norway to the Black Sea, to measure the shape of the earth. The observatory was badly damaged in the Siege of Leningrad and rebuilt after the war.',
    wiki: 'Pulkovo Observatory',
  },
  ...MARITIME_OBSERVATORIES_MORE,
  ...MARITIME_ISLANDS,
  ...EXPANDED_MARITIME_ATLAS,
  ...MARITIME_MYTHS,
  ...WONDERS,
  ...TRADE_STOPS,
  ...AVIATION_STOPS,
  ...STORM_ENTRIES,
]

export const findMaritime = (id: string) => MARITIME_LANDMARKS.find((m) => m.id === id)

export const MARITIME_COUNTS = Object.fromEntries(
  (Object.keys(MARITIME_CATEGORY_LABEL) as MaritimeCategory[]).map((c) => [c, MARITIME_LANDMARKS.filter((m) => m.category === c).length]),
) as Record<MaritimeCategory, number>
