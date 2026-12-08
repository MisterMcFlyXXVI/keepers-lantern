import type { MaritimePoi } from './maritimeLandmarks'

/**
 * Thirty remote and historic islands: the castaways’ and whalers’ islands of the
 * Southern Ocean, the Atlantic waystations, the Arctic, and the islands where
 * empires changed hands. Each entry has a dated moment for the historical sky.
 */
export const MARITIME_ISLANDS: MaritimePoi[] = [
  // --- South Atlantic -----------------------------------------------------------
  {
    id: 'tristan-da-cunha',
    category: 'island',
    name: 'Tristan da Cunha',
    place: 'South Atlantic Ocean (British Overseas Territory)',
    lat: -37.067,
    lon: -12.311,
    date: '10 Oct 1961',
    dateWhat: 'The volcano erupts; the islanders leave',
    lede: 'The most remote inhabited island in the world.',
    facts: [
      { label: 'Nearest neighbour', value: 'Saint Helena, about 2,400 km to the north' },
      { label: 'Named for', value: 'Tristão da Cunha, the Portuguese navigator who sighted it in 1506' },
      { label: 'Settlement', value: 'Edinburgh of the Seven Seas' },
    ],
    story:
      'A single volcanic cone rising from the South Atlantic, Tristan was garrisoned by Britain in 1816 to stop the French using it to rescue Napoleon from Saint Helena. A few soldiers stayed, and the families they founded still make up the island’s community of a few hundred people.\n\nIn October 1961 the volcano erupted right beside the settlement and the whole population was evacuated to England. Almost all of them chose to return in 1963. There is no airstrip; the island is reached by ship from Cape Town, a voyage of about a week.',
    wiki: 'Tristan da Cunha',
  },
  {
    id: 'saint-helena',
    category: 'island',
    name: 'Saint Helena',
    place: 'South Atlantic Ocean (British Overseas Territory)',
    lat: -15.928,
    lon: -5.718,
    date: '5 May 1821',
    dateWhat: 'Napoleon dies at Longwood',
    lede: 'The island of Napoleon’s last exile.',
    facts: [
      { label: 'Discovered', value: 'By the Portuguese in 1502' },
      { label: 'Capital', value: 'Jamestown' },
      { label: 'Known for', value: 'Napoleon’s exile (1815–1821); a watering station on the route to India' },
    ],
    story:
      'For three centuries Saint Helena was a vital port of call for ships on the long route between Europe and the Indies, taking on water and fresh food. The East India Company governed it from 1659.\n\nAfter Waterloo, Britain chose it as Napoleon’s prison because it was so far from anywhere. He lived at Longwood House on a windswept plateau and died there in 1821. Edmond Halley set up an observatory on the island in 1677 to map the stars of the southern sky.',
    wiki: 'Saint Helena',
  },
  {
    id: 'ascension-island',
    category: 'island',
    name: 'Ascension Island',
    place: 'South Atlantic Ocean (British Overseas Territory)',
    lat: -7.946,
    lon: -14.356,
    date: 'Oct 1815',
    dateWhat: 'The Royal Navy garrisons the island',
    lede: 'A volcanic island that was once a ship called HMS Ascension.',
    facts: [
      { label: 'Garrisoned', value: '1815, to guard against any attempt to rescue Napoleon' },
      { label: 'Known for', value: 'Green sea turtles; Darwin’s visit in 1836; the planted cloud forest of Green Mountain' },
    ],
    story:
      'When Napoleon was sent to Saint Helena, the Royal Navy put a garrison on Ascension too. For decades the island was administered as if it were a ship, the “stone frigate” HMS Ascension.\n\nDarwin called at the island on the Beagle in 1836, and on the advice of his friend Joseph Hooker the barren volcanic peak was planted with trees, creating an artificial cloud forest. In the Falklands War of 1982 Ascension was the staging post for the British task force.',
    wiki: 'Ascension Island',
  },
  {
    id: 'fernando-de-noronha',
    category: 'island',
    name: 'Fernando de Noronha',
    place: 'Pernambuco, Brazil',
    lat: -3.854,
    lon: -32.424,
    date: '20 Feb 1832',
    dateWhat: 'The Beagle calls; Darwin goes ashore',
    lede: 'A volcanic archipelago off the shoulder of Brazil, once a prison, now a marine park.',
    facts: [
      { label: 'Named for', value: 'Fernão de Loronha, a Lisbon merchant granted the islands in 1504' },
      { label: 'Known for', value: 'Spinner dolphins, sea turtles and clear water; a penal colony for two centuries' },
    ],
    story:
      'The islands lie about 350 km off the coast of Brazil. The Portuguese fortified them against the Dutch and French, and for two hundred years they served as a prison.\n\nDarwin landed here in February 1832 on the Beagle’s first stop in South America and noted the volcanic rocks and the forest. Today the archipelago is a national marine park, and the number of visitors is strictly limited.',
    wiki: 'Fernando de Noronha',
  },

  // --- Southern Ocean ------------------------------------------------------------
  {
    id: 'south-georgia',
    category: 'island',
    name: 'South Georgia',
    place: 'Southern Ocean (British Overseas Territory)',
    lat: -54.16,
    lon: -36.71,
    date: '20 May 1916',
    dateWhat: 'Shackleton walks into Stromness whaling station',
    lede: 'The island where Shackleton found rescue, and where he is buried.',
    facts: [
      { label: 'Claimed', value: 'By James Cook for Britain in 1775' },
      { label: 'Known for', value: 'King penguins and elephant seals; the whaling station at Grytviken; Shackleton’s grave' },
    ],
    story:
      'After the Endurance was crushed in the Weddell Sea, Ernest Shackleton and five men sailed the lifeboat James Caird 1,300 km across the Southern Ocean to South Georgia. They landed on the wrong side of the island. Shackleton, Worsley and Crean then crossed its unmapped glaciers and mountains in thirty-six hours and walked into the whaling station at Stromness on 20 May 1916.\n\nEvery man of the expedition was eventually saved. Shackleton died aboard the Quest at Grytviken in 1922 and is buried there. The whaling stations are ruins now, and the wildlife has returned in enormous numbers.',
    wiki: 'South Georgia',
  },
  {
    id: 'kerguelen',
    category: 'island',
    name: 'Kerguelen Islands',
    place: 'Southern Indian Ocean (French Southern and Antarctic Lands)',
    lat: -49.35,
    lon: 70.22,
    date: 'Feb 1772',
    dateWhat: 'Sighted by Yves-Joseph de Kerguelen',
    lede: 'The Desolation Islands, one of the most isolated places on earth.',
    facts: [
      { label: 'Named for', value: 'Yves-Joseph de Kerguelen de Trémarec' },
      { label: 'Station', value: 'Port-aux-Français, a French scientific base' },
    ],
    story:
      'Kerguelen hoped he had found a great southern continent and reported it as rich land. When he returned in 1773 the reality was barren, windswept rock and glaciers. James Cook called at the islands in 1776 and named them the Islands of Desolation.\n\nSealers and whalers worked there in the nineteenth century. Today the only residents are the scientists and support staff of the French base.',
    wiki: 'Kerguelen Islands',
  },
  {
    id: 'bouvet-island',
    category: 'island',
    name: 'Bouvet Island',
    place: 'South Atlantic Ocean (Norway)',
    lat: -54.42,
    lon: 3.36,
    date: '1 Jan 1739',
    dateWhat: 'Sighted by Jean-Baptiste Bouvet de Lozier',
    lede: 'The most remote island in the world, almost entirely covered by a glacier.',
    facts: [
      { label: 'Nearest land', value: 'Queen Maud Land, Antarctica, about 1,700 km away' },
      { label: 'Belongs to', value: 'Norway, since 1927–1930' },
    ],
    wiki: 'Bouvet Island',
    story: 'Bouvet sighted the island through fog on New Year’s Day 1739 and took it for a cape of the southern continent. He could not land, and his position was so far off that Cook failed to find it. It was not seen again until 1808, and Norway claimed it in 1927.\n\nThe island is a volcano covered by an ice cap, with cliffs that make landing almost impossible. Its nearest neighbour is Queen Maud Land in Antarctica, about 1,700 km away, which makes it the most remote island on Earth.\n\nIn 1964 a party from the British ship HMS Protector landed by helicopter and found, in a lagoon on a newly formed shelf of land, an abandoned lifeboat. There was no name on it and no trace of its crew, though some gear lay near it. No ship had been reported lost in those waters, and no one has ever explained how it got there.',
  },
  {
    id: 'macquarie-island',
    category: 'island',
    name: 'Macquarie Island',
    place: 'Southern Ocean (Tasmania, Australia)',
    lat: -54.62,
    lon: 158.86,
    date: '11 Jul 1810',
    dateWhat: 'Found by the sealer Frederick Hasselborough',
    lede: 'A ridge of the earth’s mantle pushed up out of the sea.',
    facts: [
      { label: 'Known for', value: 'Royal penguins, found nowhere else; rocks from the earth’s mantle exposed at sea level' },
      { label: 'Status', value: 'World Heritage Site and nature reserve' },
    ],
    story:
      'Sealers found the island in 1810 and killed its seals and penguins by the hundreds of thousands, boiling them down for oil in iron digesters whose rusting remains still stand.\n\nMacquarie is now a refuge for wildlife. It is also unique in geology: its rocks come from deep under the ocean crust and are the only place on earth where they are exposed above sea level.',
    wiki: 'Macquarie Island',
  },
  {
    id: 'auckland-islands',
    category: 'island',
    name: 'Auckland Islands',
    place: 'Southern Ocean (New Zealand)',
    lat: -50.7,
    lon: 166.1,
    date: '18 Aug 1806',
    dateWhat: 'Found by the whaler Abraham Bristow',
    lede: 'Castaway islands of the Southern Ocean.',
    facts: [
      { label: 'Known for', value: 'Shipwrecks and castaways; the General Grant’s lost gold; rare sea lions' },
      { label: 'Status', value: 'Nature reserve, part of a World Heritage Site' },
    ],
    story:
      'The Auckland Islands lie in the path of ships running east from Australia on the great-circle route to Cape Horn, and several were wrecked on their cliffs. In 1864 the crews of the Grafton and the Invercauld were wrecked on opposite ends of the main island at the same time, unaware of each other; the Grafton’s men survived through discipline and ingenuity, while most of the Invercauld’s died.\n\nThe New Zealand government later left depots of food and clothing for castaways. A settlement attempted in 1849 failed within three years.',
    wiki: 'Auckland Islands',
  },
  {
    id: 'campbell-island',
    category: 'island',
    name: 'Campbell Island',
    place: 'Southern Ocean (New Zealand)',
    lat: -52.54,
    lon: 169.15,
    date: '1810',
    dateWhat: 'Found by Frederick Hasselborough',
    lede: 'Home to a lonely tree and a great colony of albatrosses.',
    facts: [
      { label: 'Known for', value: 'Southern royal albatrosses; megaherbs; what may be the world’s most remote tree' },
      { label: 'Status', value: 'Nature reserve, part of a World Heritage Site' },
    ],
    story:
      'Found by the same sealing captain who found Macquarie Island, Campbell Island was later farmed and then abandoned. The New Zealand weather station closed in 1995.\n\nAfter rats were eradicated in 2001, in one of the largest such efforts of its time, the island’s birds recovered strongly. A single Sitka spruce planted around 1907 is often called the loneliest tree on earth, hundreds of kilometres from any other.',
    wiki: 'Campbell Island, New Zealand',
  },

  // --- Pacific ------------------------------------------------------------------
  {
    id: 'pitcairn-island',
    category: 'island',
    name: 'Pitcairn Island',
    place: 'South Pacific Ocean (British Overseas Territory)',
    lat: -25.066,
    lon: -130.1,
    date: '23 Jan 1790',
    dateWhat: 'The Bounty mutineers burn their ship',
    lede: 'The hiding place of the Bounty mutineers.',
    facts: [
      { label: 'Sighted', value: 'In 1767 by Robert Pitcairn, a midshipman on HMS Swallow' },
      { label: 'Settlement', value: 'Adamstown, home to a few dozen people' },
    ],
    story:
      'After the mutiny on the Bounty, Fletcher Christian took eight mutineers and a group of Tahitian men and women to Pitcairn, which was misplaced on the Admiralty’s charts. They stripped the ship and burned her in what is now Bounty Bay.\n\nThe settlement fell into violence, and by 1800 only John Adams survived of the mutineers. When an American sealer found the island in 1808, Adams was leading a small, devout community. Their descendants still live there.',
    wiki: 'Pitcairn Islands',
  },
  {
    id: 'rapa-nui',
    category: 'island',
    name: 'Rapa Nui (Easter Island)',
    place: 'South Pacific Ocean (Chile)',
    lat: -27.12,
    lon: -109.35,
    date: '5 Apr 1722',
    dateWhat: 'Jacob Roggeveen arrives on Easter Sunday',
    lede: 'The island of the moai.',
    facts: [
      { label: 'Settled', value: 'By Polynesian voyagers, probably around AD 1200' },
      { label: 'Known for', value: 'Nearly a thousand moai statues; the rongorongo script' },
    ],
    story:
      'Rapa Nui is one of the most remote inhabited islands in the world, at the far south-eastern corner of the Polynesian triangle. Its first people arrived in double-hulled voyaging canoes, a feat of navigation across thousands of kilometres of open ocean.\n\nThe Dutch explorer Jacob Roggeveen arrived on Easter Sunday 1722 and gave the island its European name. In the 1860s slave raids from Peru and the diseases that followed reduced the population to about a hundred people.',
    wiki: 'Easter Island',
  },
  {
    id: 'galapagos-post-office-bay',
    category: 'island',
    name: 'Galápagos Islands (Post Office Bay)',
    place: 'Floreana, Galápagos, Ecuador',
    lat: -1.24,
    lon: -90.45,
    date: 'Sep 1835',
    dateWhat: 'The Beagle arrives; Darwin goes ashore',
    lede: 'Darwin’s islands, and a barrel that has carried sailors’ letters since the 1790s.',
    facts: [
      { label: 'Post Office Bay', value: 'A barrel left by British whalers in the 1790s, where passing ships leave and collect letters' },
      { label: 'Known for', value: 'Giant tortoises, marine iguanas and Darwin’s finches' },
    ],
    story:
      'Whalers working the Pacific set up a barrel on Floreana as a post office: outbound ships left letters, and homebound ships carried them on. The custom continues today, with visitors taking cards to deliver by hand.\n\nThe Beagle spent five weeks in the islands in 1835. Darwin noticed that the tortoises and mockingbirds differed from island to island, a puzzle that helped lead him to the theory of evolution by natural selection.',
    wiki: 'Galápagos Islands',
  },
  {
    id: 'robinson-crusoe-island',
    category: 'island',
    name: 'Juan Fernández (Robinson Crusoe Island)',
    place: 'Juan Fernández Islands, Chile',
    lat: -33.64,
    lon: -78.83,
    date: '2 Feb 1709',
    dateWhat: 'Alexander Selkirk is rescued',
    lede: 'The real island of the castaway who inspired Robinson Crusoe.',
    facts: [
      { label: 'Named for', value: 'Juan Fernández, the Spanish navigator who found the islands around 1574' },
      { label: 'Renamed', value: 'Isla Róbinson Crusoe, in 1966' },
    ],
    story:
      'In 1704 the Scottish sailor Alexander Selkirk quarrelled with his captain and was put ashore here at his own request, sure the leaking Cinque Ports would sink. (She did.) He survived alone for more than four years on goats, turnips and wild cabbage, and kept watch from a lookout on the ridge.\n\nWoodes Rogers’ privateers took him off in February 1709. His story was one of the inspirations for Daniel Defoe’s Robinson Crusoe. In 1915 the German cruiser Dresden was scuttled in Cumberland Bay after a battle with British ships.',
    wiki: 'Robinson Crusoe Island',
  },
  {
    id: 'midway-atoll',
    category: 'island',
    name: 'Midway Atoll',
    place: 'North Pacific Ocean (United States)',
    lat: 28.21,
    lon: -177.38,
    date: '28 Aug 1867',
    dateWhat: 'Claimed for the United States',
    lede: 'A coral atoll in the middle of the Pacific, and the battle that turned the war.',
    facts: [
      { label: 'Known for', value: 'The Battle of Midway (June 1942); the world’s largest colony of Laysan albatrosses' },
      { label: 'Status', value: 'National wildlife refuge, part of Papahānaumokuākea' },
    ],
    story:
      'Midway was taken over by the US Navy in 1867, and in 1903 it became a relay station for the first telegraph cable across the Pacific. In the 1930s Pan American flying boats stopped there on the route to Asia.\n\nIn June 1942 the Japanese navy’s attempt to capture the atoll led to the Battle of Midway, in which four Japanese aircraft carriers were sunk. Today the atoll is home to more than a million albatrosses.',
    wiki: 'Midway Atoll',
  },

  // --- Patagonia & the Falklands ---------------------------------------------
  {
    id: 'chiloe',
    category: 'island',
    name: 'Chiloé Archipelago',
    place: 'Los Lagos, Chile',
    lat: -42.48,
    lon: -73.76,
    date: '1567',
    dateWhat: 'The Spanish found Castro',
    lede: 'Islands of wooden churches, stilt houses and sea myths.',
    facts: [
      { label: 'Known for', value: 'Wooden churches (a World Heritage Site); palafito stilt houses; Chilote mythology' },
    ],
    story:
      'Chiloé was the last Spanish stronghold in Chile, holding out for the crown until 1826, years after independence on the mainland. Jesuit missionaries built a network of wooden churches across the islands, sixteen of which are now a World Heritage Site.\n\nThe islands have their own sea legends, among them the Caleuche, a ghost ship that sails at night lit up with music.',
    wiki: 'Chiloé Archipelago',
  },
  {
    id: 'port-stanley',
    category: 'island',
    name: 'Falkland Islands (Port Stanley)',
    place: 'Stanley, East Falkland',
    lat: -51.69,
    lon: -57.86,
    date: '14 Jun 1982',
    dateWhat: 'The Argentine garrison in Stanley surrenders',
    lede: 'The harbour where Cape Horners came to die.',
    facts: [
      { label: 'Known for', value: 'Hulks of sailing ships that limped in from Cape Horn; the 1982 war' },
      { label: 'Disputed', value: 'Claimed by Argentina as the Islas Malvinas' },
    ],
    story:
      'In the age of sail, ships damaged rounding Cape Horn put into Stanley for repairs. Many were condemned and left in the harbour as hulks and storage ships; several, such as the Lady Elizabeth, are still there.\n\nArgentina invaded the islands on 2 April 1982. After a British task force landed at San Carlos, the war ended with the surrender of the Argentine forces in Stanley on 14 June. About 900 people died.',
    wiki: 'Stanley, Falkland Islands',
  },
  {
    id: 'falkland-sound',
    category: 'island',
    name: 'Falkland Sound (San Carlos Water)',
    place: 'Between East and West Falkland',
    lat: -51.5,
    lon: -59.05,
    date: '21 May 1982',
    dateWhat: 'British troops land at San Carlos',
    lede: 'The narrow sound that became “Bomb Alley”.',
    facts: [
      { label: 'Connects', value: 'The two main islands of the Falklands' },
      { label: 'Ships lost here', value: 'HMS Ardent, HMS Antelope and others, to air attack' },
    ],
    story:
      'The sound between the two main islands takes its name from Viscount Falkland, a patron of the English captain John Strong, who sailed through it in 1690 and made the first recorded landing on the islands.\n\nIn May 1982 the British landings at San Carlos Water, off the sound, came under days of low-level attack by Argentine aircraft, and the anchorage became known as Bomb Alley. Several warships were sunk, but the landing force got ashore.',
    wiki: 'Falkland Sound',
  },

  // --- Atlantic Europe & the Arctic ----------------------------------------------
  {
    id: 'svalbard',
    category: 'island',
    name: 'Svalbard (Spitsbergen)',
    place: 'Arctic Ocean (Norway)',
    lat: 78.22,
    lon: 15.65,
    date: 'Jun 1596',
    dateWhat: 'Willem Barentsz sights the islands',
    lede: 'The pointed mountains of the high Arctic, between Norway and the Pole.',
    facts: [
      { label: 'Named by Barentsz', value: 'Spitsbergen, “pointed mountains”' },
      { label: 'Known for', value: 'Polar bears; whaling; the Global Seed Vault; starting point of polar expeditions' },
    ],
    story:
      'Barentsz found the islands while searching for a north-east passage to China. Within twenty years Dutch and English whalers were hunting bowhead whales in their fjords, and stations like Smeerenburg boiled blubber all summer.\n\nPolar expeditions from Andrée’s balloon in 1897 to Amundsen’s airship Norge in 1926 set off from Svalbard. Under a 1920 treaty the islands belong to Norway but are open to citizens of every signatory nation.',
    wiki: 'Svalbard',
  },
  {
    id: 'jan-mayen',
    category: 'island',
    name: 'Jan Mayen',
    place: 'Greenland Sea (Norway)',
    lat: 71.0,
    lon: -8.4,
    date: '1614',
    dateWhat: 'Visited by Jan Jacobszoon May',
    lede: 'A lonely Arctic volcano between Iceland and Svalbard.',
    facts: [
      { label: 'Volcano', value: 'Beerenberg, the northernmost active volcano above sea level' },
      { label: 'Inhabitants', value: 'Only the staff of a Norwegian military and weather station' },
    ],
    story:
      'Dutch whalers used the island in the seventeenth century, setting up stations to render blubber. In 1633–34 seven Dutch sailors tried to winter there to guard the station; all died of scurvy, and their diaries were found by the returning fleet.\n\nThe island is dominated by the ice-capped volcano Beerenberg, which last erupted in 1985.',
    wiki: 'Jan Mayen',
  },
  {
    id: 'faroe-islands',
    category: 'island',
    name: 'Faroe Islands',
    place: 'North Atlantic Ocean (Kingdom of Denmark)',
    lat: 62.01,
    lon: -6.77,
    date: '1 Apr 1948',
    dateWhat: 'Home rule within the Danish realm',
    lede: 'Sheep islands of the North Atlantic, settled by Norse seafarers.',
    facts: [
      { label: 'Capital', value: 'Tórshavn' },
      { label: 'Parliament', value: 'The Løgting, one of the oldest parliaments in the world' },
    ],
    story:
      'Irish monks may have lived on the islands before the Norse arrived in the ninth century. The Faroese kept their own language and parliament through centuries of Norwegian and Danish rule.\n\nDuring the Second World War Britain occupied the islands to keep them from Germany. Home rule followed in 1948. Faroese boats still sail the stormy seas around the islands, and their design comes straight from the Viking ships.',
    wiki: 'Faroe Islands',
  },
  {
    id: 'lofoten',
    category: 'island',
    name: 'Lofoten Islands',
    place: 'Nordland, Norway',
    lat: 68.23,
    lon: 14.57,
    date: '4 Mar 1941',
    dateWhat: 'British commandos raid the islands (Operation Claymore)',
    lede: 'The great cod fishery of the north, and the Maelstrom.',
    facts: [
      { label: 'Known for', value: 'The winter cod fishery and stockfish trade; the tidal whirlpool of Moskstraumen' },
    ],
    story:
      'Every winter for a thousand years the Arctic cod have come to spawn off Lofoten, and fishermen from all along the coast came after them. The fish, dried on racks in the wind, were traded through Bergen to all of Europe.\n\nAt the southern tip of the islands, the tidal current Moskstraumen inspired the legend of the Maelstrom, told by Edgar Allan Poe and Jules Verne. In March 1941 British commandos raided the islands, destroyed fish-oil factories and captured parts of a German Enigma machine.',
    wiki: 'Lofoten',
  },
  {
    id: 'helgoland',
    category: 'island',
    name: 'Helgoland',
    place: 'North Sea (Germany)',
    lat: 54.18,
    lon: 7.89,
    date: '9 Aug 1890',
    dateWhat: 'Handed from Britain to Germany',
    lede: 'A red sandstone fortress island in the North Sea.',
    facts: [
      { label: 'British', value: '1807–1890' },
      { label: 'Exchanged', value: 'In the Heligoland–Zanzibar Treaty of 1890' },
    ],
    story:
      'Britain took Helgoland from Denmark in 1807 and held it for most of the nineteenth century. In 1890 it was handed to Germany in exchange for British interests in East Africa, including Zanzibar.\n\nGermany made the island a naval fortress. In 1947 the British tried to destroy the fortifications with one of the largest non-nuclear explosions in history; the island survived, and was returned to Germany in 1952.',
    wiki: 'Heligoland',
  },
  {
    id: 'gotland-visby',
    category: 'island',
    name: 'Gotland (Visby)',
    place: 'Baltic Sea (Sweden)',
    lat: 57.64,
    lon: 18.29,
    date: '27 Jul 1361',
    dateWhat: 'Valdemar IV of Denmark takes Visby',
    lede: 'The Hanseatic town behind its medieval walls.',
    facts: [
      { label: 'Known for', value: 'Visby’s town wall and church ruins (World Heritage Site); Viking-age silver hoards' },
    ],
    story:
      'Gotland lay in the middle of the Baltic trade routes, and its farmers grew rich from Viking times onward; more Viking silver has been found on Gotland than anywhere else. Visby became one of the great towns of the Hanseatic League.\n\nIn 1361 King Valdemar IV of Denmark invaded. The island’s farmers were slaughtered outside the city walls, and Visby surrendered. The pirates of the Victual Brothers later used Gotland as a base.',
    wiki: 'Visby',
  },

  // --- Atlantic waystations ------------------------------------------------------
  {
    id: 'faial-horta',
    category: 'island',
    name: 'Azores (Faial, Horta)',
    place: 'Faial, Azores, Portugal',
    lat: 38.53,
    lon: -28.63,
    date: 'Jul 1895',
    dateWhat: 'Joshua Slocum calls on his solo voyage round the world',
    lede: 'The crossroads harbour of the Atlantic yachting world.',
    facts: [
      { label: 'Known for', value: 'The painted marina wall; Peter Café Sport; transatlantic cables and flying boats' },
    ],
    story:
      'Horta has sheltered ships crossing the Atlantic for centuries: whalers, cable ships and, in the 1930s, the flying boats of the first transatlantic air services. In 1895 Joshua Slocum stopped here in the Spray at the start of the first solo voyage round the world.\n\nToday nearly every yacht crossing the Atlantic stops at Horta, and crews paint their boat’s name and emblem on the harbour wall for luck. Leaving without one is said to bring bad weather.',
    wiki: 'Horta, Azores',
  },
  {
    id: 'madeira',
    category: 'island',
    name: 'Madeira',
    place: 'North Atlantic Ocean (Portugal)',
    lat: 32.65,
    lon: -16.91,
    date: '1419',
    dateWhat: 'João Gonçalves Zarco and Tristão Vaz Teixeira reach the islands',
    lede: 'The first great prize of Portugal’s age of discovery.',
    facts: [
      { label: 'Capital', value: 'Funchal' },
      { label: 'Known for', value: 'Madeira wine, aged in ships’ holds on the voyage to the tropics' },
    ],
    story:
      'Portuguese captains sent by Prince Henry the Navigator reached Madeira in 1419, and settlers followed. Sugar plantations made the island rich, and it became a training ground for the voyages that pushed down the African coast.\n\nMadeira wine became famous when merchants found that the heat and motion of a long voyage improved it. Ships bound for India and the Americas called at Funchal for wine and water.',
    wiki: 'Madeira',
  },
  {
    id: 'cape-verde-santiago',
    category: 'island',
    name: 'Cape Verde (Santiago, Cidade Velha)',
    place: 'Santiago, Cape Verde',
    lat: 14.92,
    lon: -23.6,
    date: '1462',
    dateWhat: 'Ribeira Grande founded',
    lede: 'The first European colonial town in the tropics.',
    facts: [
      { label: 'Known for', value: 'Cidade Velha, a World Heritage Site; a waystation on the Atlantic routes' },
    ],
    story:
      'The Portuguese settled the uninhabited islands in the 1460s. Ribeira Grande, now Cidade Velha, became a hub of the Atlantic slave trade between West Africa and the Americas, and a supply port for ships bound for Brazil and India. Drake sacked it in 1585.\n\nDarwin made his first landfall of the Beagle voyage at Santiago in January 1832; the geology he saw there set him thinking about how land rises and falls.',
    wiki: 'Cidade Velha',
  },

  // --- Indian Ocean & the Gulf -----------------------------------------------------
  {
    id: 'socotra',
    category: 'island',
    name: 'Socotra',
    place: 'Arabian Sea (Yemen)',
    lat: 12.5,
    lon: 53.9,
    date: '1507',
    dateWhat: 'The Portuguese seize the island',
    lede: 'The island of dragon’s blood trees.',
    facts: [
      { label: 'Known for', value: 'Dragon’s blood trees and many other plants found nowhere else; frankincense' },
      { label: 'Status', value: 'World Heritage Site' },
    ],
    story:
      'Socotra lies off the Horn of Africa, on the ancient trade routes from the Red Sea to India. Its incense and aloes were known to the Greeks and Romans, and sailors of many nations left inscriptions in its caves.\n\nThe Portuguese occupied it in 1507, hoping to use it to block the Red Sea trade, but gave up within a few years. Its long isolation produced plants and animals found nowhere else on earth.',
    wiki: 'Socotra',
  },
  {
    id: 'zanzibar-stone-town',
    category: 'island',
    name: 'Zanzibar (Stone Town)',
    place: 'Unguja, Zanzibar, Tanzania',
    lat: -6.16,
    lon: 39.19,
    date: '27 Aug 1896',
    dateWhat: 'The Anglo-Zanzibar War, the shortest war in history',
    lede: 'The island of the monsoon trade, spices and the sultans.',
    facts: [
      { label: 'Known for', value: 'Stone Town (World Heritage Site); cloves; the dhow trade with Arabia and India' },
    ],
    story:
      'For centuries the monsoon winds carried dhows between Arabia, India and the coast of East Africa, and Zanzibar became the greatest port of that trade. In 1840 the Sultan of Oman moved his capital here. The island grew rich on cloves and on the slave trade, until the slave market closed in 1873.\n\nOn 27 August 1896 the Royal Navy bombarded the sultan’s palace after a disputed succession. The war lasted less than forty-five minutes.',
    wiki: 'Stone Town',
  },
  {
    id: 'hormuz-island',
    category: 'island',
    name: 'Hormuz Island',
    place: 'Strait of Hormuz (Iran)',
    lat: 27.06,
    lon: 56.46,
    date: '1622',
    dateWhat: 'Persian and English forces take the Portuguese fortress',
    lede: 'The red island that ruled the Gulf trade.',
    facts: [
      { label: 'Known for', value: 'Red and ochre soils; the Portuguese fortress; the medieval kingdom of Ormus' },
    ],
    story:
      'The medieval kingdom of Ormus was one of the great markets of the Indian Ocean, praised by Marco Polo and Ibn Battuta. Afonso de Albuquerque seized it for Portugal in 1507 and built a fortress that controlled the Gulf for a century.\n\nIn 1622 Shah Abbas I took it with the help of East India Company ships. Trade moved to the mainland port of Bandar Abbas, and the island’s great days were over.',
    wiki: 'Hormuz Island',
  },
  {
    id: 'clipperton-island',
    category: 'island',
    name: 'Clipperton Island',
    place: 'Eastern Pacific Ocean (France)',
    lat: 10.3,
    lon: -109.22,
    date: '18 Jul 1917',
    dateWhat: 'The last survivors are rescued by USS Yorktown',
    lede: 'A ring of coral, a stagnant lagoon, and a forgotten garrison.',
    facts: [
      {
        label: 'Nearest land',
        value: 'Mexico, about 1,000 km to the north-east',
      },
      {
        label: 'Belongs to',
        value: 'France, by the arbitration of the King of Italy in 1931',
      },
    ],
    story:
      'Clipperton is an uninhabited coral atoll in the eastern Pacific, a narrow ring of land around a closed lagoon of brackish water, named, by tradition, after the English pirate John Clipperton. In the early 1900s it was held by Mexico, which kept a small garrison there to guard guano diggings, supplied by ship every few months.\n\nIn 1914 the Mexican Revolution broke out and the supply ship stopped coming. Cut off, the soldiers and their families fell sick with scurvy. The commander, Capt. Ramón Arnaud, drowned in 1915 with most of the remaining men trying to reach a passing ship. The lighthouse keeper, Victoriano Álvarez, then declared himself king of the island and terrorised the women and children left alive, until in July 1917 the women killed him.\n\nThe next day USS Yorktown, passing by chance, saw them and took off the survivors: three women and eight children. The island has been French since an arbitration in 1931, and is visited today only by scientists and radio amateurs.',
    wiki: 'Clipperton Island',
  },
]
