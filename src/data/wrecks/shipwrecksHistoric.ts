import type { Shipwreck } from '../types'

const yt = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`

/**
 * Wrecks of the age of sail and the ancient world: Dutch East Indiamen on the
 * coast of Western Australia, emigrant ships on Australia’s Shipwreck Coast,
 * Baltic wrecks preserved in cold, brackish water, and ships of Rome, Song China
 * and the Manila galleon trade. Only confirmed figures go in `specs`.
 */
export const SHIPWRECKS_HISTORIC: Shipwreck[] = [
  // --- The ancient & medieval world -------------------------------------------------
  {
    id: 'mahdia',
    name: 'Mahdia Shipwreck',
    vessel: 'Roman merchant ship',
    lat: 35.55,
    lon: 11.1,
    approx: true,
    date: 'c. 80–70 BC',
    depthM: 39,
    cause: 'Foundered off the coast of North Africa, probably in a storm',
    narrative:
      'A large Roman cargo ship sailing from Greece, probably from Athens or Piraeus, sank off the coast of what is now Tunisia in the early first century BC. Her cargo was a whole shipload of Greek art: marble columns, bronze statues, candelabra and furniture, perhaps loot from Sulla’s sack of Athens in 86 BC on its way to Rome’s collectors.',
    specs: {
      cargo: 'Greek marble columns, bronze statues, candelabra and furniture',
    },
    discovery:
      'Greek sponge divers found the wreck in 1907. It became one of the first underwater excavations, carried out between 1907 and 1913 by helmet divers working for the French authorities. The finds fill rooms of the Bardo Museum in Tunis.',
  },
  {
    id: 'nanhai-one',
    name: 'Nanhai One',
    vessel: 'Southern Song dynasty merchant junk',
    lat: 21.55,
    lon: 111.8,
    approx: true,
    date: 'Southern Song, 12th–13th century',
    depthM: 20,
    cause: 'Sank off the coast of Guangdong on a voyage of the Maritime Silk Road',
    narrative:
      'Nanhai One (“South China Sea No. 1”) was a wooden merchant ship about 30 metres long, outbound from China with a cargo for the markets of South-East Asia and the Indian Ocean: tens of thousands of pieces of porcelain, iron goods, coins and gold.\n\nShe gives an unusually complete picture of the sea trade of Song China, then the largest in the world.',
    specs: {
      lengthM: 30,
      cargo: 'Porcelain, iron goods, copper coins, gold and silver',
    },
    discovery:
      'Found by chance in 1987 during a search for another wreck. In 2007 the whole ship was lifted from the seabed inside a steel caisson, mud and all, and moved into a purpose-built hall at the Maritime Silk Road Museum on Hailing Island, where she is being excavated in a pool.',
  },

  // --- The age of discovery & the Armada -------------------------------------------
  {
    id: 'la-trinidad-valencera',
    name: 'La Trinidad Valencera',
    vessel: 'Venetian merchant ship pressed into the Spanish Armada',
    lat: 55.25,
    lon: -7.13,
    approx: true,
    date: 'Sep 1588',
    depthM: 10,
    cause: 'Wrecked in Kinnagoe Bay, Donegal, on the Armada’s flight round Ireland',
    narrative:
      'One of the largest ships of the Armada, La Trinidad Valencera was a Venetian merchantman seized for the campaign. After the battle off Gravelines, the fleet fled north round Scotland and Ireland, and storms drove many ships onto the Irish coast. Leaking badly, she ran onto a reef in Kinnagoe Bay.\n\nMost of the men got ashore, only to be taken by English forces; many were killed and a few escaped to Scotland.',
    specs: {
      cargo: 'Bronze siege guns with the arms of Philip II, for the invasion of England',
    },
    discovery:
      'Divers of the City of Derry Sub-Aqua Club found the wreck in 1971. Its finds include great bronze siege guns bearing the arms of Philip II, meant for the invasion of England, and are in the Tower Museum in Derry.',
  },
  {
    id: 'san-diego-1600',
    name: 'San Diego',
    vessel: 'Spanish galleon, armed as a warship',
    lat: 14.05,
    lon: 120.5,
    approx: true,
    date: '14 Dec 1600',
    depthM: 52,
    cause: 'Sank in battle with the Dutch ship Mauritius off Fortune Island, Batangas',
    narrative:
      'A trading galleon hastily armed in Manila, San Diego sailed under Antonio de Morga to drive off the Dutch privateer Olivier van Noort, who was blockading the bay. She grappled the Mauritius, but she was overloaded and badly handled; she opened her seams and sank, taking some 350 men with her.\n\nMorga survived by swimming ashore and later wrote one of the first histories of the Philippines.',
    specs: {
      captain: 'Antonio de Morga, lieutenant-governor of the Philippines',
      cargo: 'Chinese porcelain, Japanese sword fittings and Spanish silver',
    },
    discovery:
      'Franck Goddio and the Philippine National Museum found the wreck in 1991. Thousands of pieces of Chinese porcelain, Japanese sword guards, Spanish coins and the ship’s guns were recovered and are in the National Museum in Manila.',
    expeditionVideo: { title: 'The San Diego excavation', source: 'Franck Goddio and the National Museum of the Philippines, 1991–1994', searchUrl: yt('San Diego galleon 1600 wreck Goddio excavation') },
  },

  // --- The Dutch East India Company on the Southland -------------------------------
  {
    id: 'vergulde-draeck',
    name: 'Vergulde Draeck (Gilt Dragon)',
    vessel: 'Dutch East India Company (VOC) ship',
    lat: -31.22,
    lon: 115.35,
    approx: true,
    date: '28 Apr 1656',
    depthM: 6,
    cause: 'Ran onto a reef off the coast of Western Australia, north of present-day Perth',
    narrative:
      'Bound for Batavia with eight chests of silver coin, the Gilt Dragon struck a reef off Ledge Point. Of her 193 people, 75 reached the shore. Seven sailed the ship’s boat to Batavia for help.\n\nSearch ships found no trace of the 68 left behind on the coast. Their fate is one of the mysteries of early Australian history.',
    specs: {
      launched: '1653',
      captain: 'Pieter Albertsz',
      aboard: '193',
      cargo: 'Eight chests of silver coin and trade goods',
    },
    discovery:
      'Spearfishers found the wreck in 1963, scattered with silver coins and elephant tusks in shallow water. It was excavated by the Western Australian Museum and is now protected.',
  },
  {
    id: 'zuytdorp',
    name: 'Zuytdorp',
    vessel: 'Dutch East India Company (VOC) ship',
    lat: -27.18,
    lon: 113.93,
    approx: true,
    date: 'Jun 1712',
    cause: 'Wrecked at the foot of the cliffs north of Kalbarri, Western Australia',
    narrative:
      'Zuytdorp sailed from the Netherlands in 1711 with a cargo of newly minted silver coins and never arrived at Batavia. She was driven onto the coast of Western Australia below the sheer cliffs that now bear her name.\n\nThere is evidence that some of the crew survived and lived on the coast; whether they joined the local Aboriginal people is still debated.',
    specs: {
      captain: 'Marinus Wijsvliet',
      cargo: 'Silver coins minted in 1711',
    },
    discovery:
      'A stockman found relics at the cliffs in 1927, and the wreck was identified in the 1950s. It lies in a surf zone so violent that it is one of the hardest wreck sites in the world to work.',
  },
  {
    id: 'zeewijk',
    name: 'Zeewijk',
    vessel: 'Dutch East India Company (VOC) ship',
    lat: -28.88,
    lon: 113.85,
    approx: true,
    date: '9 Jun 1727',
    cause: 'Ran onto Half Moon Reef in the Houtman Abrolhos',
    narrative:
      'On her maiden voyage, Zeewijk struck the outer reef of the Abrolhos islands, where the Batavia had been lost a century before. The survivors lived on the islands for ten months.\n\nThey built a small boat, the Sloepie, from the timbers of the wreck and mangrove wood, and 82 of them sailed it to Batavia.',
    specs: {
      captain: 'Jan Steyns',
    },
    discovery: 'The wreck site on Half Moon Reef was located in 1968 and excavated by the Western Australian Museum.',
  },

  // --- The Baltic ----------------------------------------------------------------
  {
    id: 'vrouw-maria',
    name: 'Vrouw Maria',
    vessel: 'Dutch merchant snow (two-masted ship)',
    lat: 59.83,
    lon: 21.68,
    approx: true,
    date: 'Oct 1771',
    depthM: 41,
    cause: 'Holed on a rock in the Finnish archipelago and sank days later',
    narrative:
      'Vrouw Maria was bound from Amsterdam for St Petersburg with a cargo that included paintings by Dutch masters bought for Catherine the Great. She struck a rock in the archipelago off south-west Finland; the crew tried for days to save her before she sank.\n\nThe Russian court paid for a search, but the ship could not be raised.',
    specs: {
      captain: 'Reynoud Lourens',
      cargo: 'Sugar, dyes, cloth and works of art for Catherine the Great',
    },
    discovery:
      'Found in 1999 by the Pro Vrouw Maria association, sitting upright and almost intact at 41 metres. The cold, brackish Baltic has no shipworm, so the wooden hull has survived. Finland decided to leave her where she lies.',
  },
  {
    id: 'kronprins-gustav-adolf',
    name: 'Kronprins Gustav Adolf',
    vessel: 'Swedish ship of the line',
    lat: 60.12,
    lon: 24.98,
    approx: true,
    date: 'Jul 1788',
    depthM: 20,
    cause: 'Ran aground off Helsinki during Gustav III’s war with Russia',
    narrative:
      'A 62-gun ship of the Swedish navy, she ran aground on a shoal off Helsinki while pursuing the Russian fleet. The Swedes burned her to keep her out of Russian hands.\n\nThe war of 1788–1790 saw some of the largest naval battles ever fought in the Baltic.',
    specs: {
      launched: '1782',
      builder: 'Karlskrona naval dockyard',
    },
    discovery: 'The wreck was located in 1995 and became Finland’s first underwater park, with a marked trail for divers.',
  },

  // --- The British Isles ---------------------------------------------------------
  {
    id: 'hms-association',
    name: 'HMS Association',
    vessel: 'Royal Navy second-rate ship of the line, flagship',
    lat: 49.88,
    lon: -6.43,
    date: '22 Oct 1707',
    cause: 'Wrecked on the Outer Gilstone, Isles of Scilly',
    narrative:
      'Returning from the Mediterranean, Admiral Sir Cloudesley Shovell’s fleet misjudged its longitude in poor weather and ran onto the western rocks of Scilly at night. Association struck the Gilstone and sank within minutes; three more ships were lost.\n\nAround 1,500 men died, Shovell among them. The disaster helped push Parliament to pass the Longitude Act of 1714, which offered a fortune for a way to find longitude at sea.',
    specs: {
      launched: '1697',
      builder: 'Portsmouth Dockyard',
      captain: 'Capt. Edmund Loades; Adm. Sir Cloudesley Shovell aboard',
      armament: '90 guns',
    },
    discovery: 'Navy divers found the wreck in 1967; coins, guns and plate were salvaged, and the site is now protected.',
  },
  {
    id: 'royal-george',
    name: 'HMS Royal George',
    vessel: 'Royal Navy first-rate ship of the line',
    lat: 50.77,
    lon: -1.11,
    date: '29 Aug 1782',
    depthM: 20,
    cause: 'Heeled over for repairs at anchor at Spithead and filled through her gunports',
    narrative:
      'With her crew, workmen and hundreds of visitors aboard, Royal George was heeled to reach a valve below the waterline. She went over too far, the sea poured in through her lower gunports, and she sank in minutes in the crowded anchorage.\n\nAround 900 people died, including Rear-Admiral Richard Kempenfelt, who was writing in his cabin. William Cowper’s poem “Toll for the brave” mourns them.',
    specs: {
      launched: '1756',
      builder: 'Woolwich Dockyard',
      captain: 'Capt. Martin Waghorn',
      armament: '100 guns',
    },
    discovery:
      'The wreck blocked the anchorage for decades. Between 1839 and 1843 Colonel Charles Pasley’s Royal Engineers cleared it with electrically fired charges, and their divers were among the first to wear helmet suits in regular work.',
  },
  {
    id: 'tayleur',
    name: 'RMS Tayleur',
    vessel: 'Iron clipper ship chartered by the White Star Line',
    lat: 53.49,
    lon: -6.01,
    date: '21 Jan 1854',
    depthM: 18,
    cause: 'Wrecked on Lambay Island near Dublin on her maiden voyage',
    narrative:
      'One of the largest merchant ships of her day, Tayleur left Liverpool for Melbourne with about 650 people aboard. Her compasses had been thrown out by her iron hull, her rudder was too small and her crew were inexperienced; in a storm she drifted onto the east side of Lambay.\n\nAbout 380 died, most of them women and children who could not climb ashore from the rocks.',
    specs: {
      launched: '1853',
      builder: 'Bank Quay Foundry, Warrington',
      captain: 'Capt. John Noble',
      aboard: 'About 650',
    },
    discovery: 'The wreck lies at about 18 metres off Lambay and is visited by divers; it is protected under Irish law.',
  },

  // --- The North Atlantic --------------------------------------------------------
  {
    id: 'ss-arctic',
    name: 'SS Arctic',
    vessel: 'Collins Line transatlantic paddle steamer',
    lat: 46.75,
    lon: -52.5,
    approx: true,
    date: '27 Sep 1854',
    cause: 'Collided with the French steamer Vesta in fog off Cape Race',
    narrative:
      'Arctic was one of the fastest and most luxurious liners of her day. In fog off Newfoundland she collided with the small iron steamer Vesta, which survived. Arctic, holed below the waterline, sank about four hours later.\n\nMany of her crew seized the lifeboats and left the passengers to drown. Of more than 300 aboard, not one woman or child survived. The scandal led to calls for more lifeboats and better discipline at sea.',
    specs: {
      launched: '1850',
      builder: 'William H. Brown, New York',
      captain: 'Capt. James Luce',
    },
    discovery: 'The wreck has never been found.',
  },
  {
    id: 'ss-atlantic',
    name: 'SS Atlantic',
    vessel: 'White Star Line transatlantic liner',
    lat: 44.446,
    lon: -63.739,
    date: '1 Apr 1873',
    cause: 'Ran onto Mars Head near Halifax, Nova Scotia',
    specs: {
      launched: '1870',
      builder: 'Harland & Wolff, Belfast',
      captain: 'Capt. James Williams',
      tonnage: '3,707 GRT',
      lengthM: 128,
      aboard: 'About 950 passengers and crew (counts differ); about 535 lost',
      propulsion: 'Steam, single screw, with four masts of auxiliary sail',
    },
    discovery: 'The wreck lies in shallow water off Meagher’s Island and is a provincial heritage site.',
    narrative: 'Running short of coal on a stormy crossing from Liverpool to New York, Atlantic turned for Halifax. In the early hours of 1 April 1873, steaming at full speed with her captain asleep, she struck Mars Rock off Meagher’s Island near Prospect, Nova Scotia, and rolled over in the surf.\n\nAbout 535 people died, the worst loss of life in a North Atlantic merchant shipwreck at the time. Every woman aboard and all but one child were lost; the only child saved was a 12-year-old boy, John Hindley.\n\nFishermen from Prospect and Terence Bay rowed out in the dark and the rising sea, hauling hundreds of survivors ashore along lines rigged to the rocks, and the villagers sheltered them in their homes. It was the White Star Line’s worst disaster until the Titanic.',
    vesselRigType: 'Steamship',
    notableArtifacts: [
      'Crockery, fittings and personal items recovered by divers, shown at the SS Atlantic Heritage Park and Interpretation Centre, Terence Bay',
      'The mass grave of the victims, marked by a monument at Terence Bay',
    ],
  },
  {
    id: 'mary-celeste',
    name: 'Mary Celeste',
    vessel: 'American brigantine',
    lat: 38.4,
    lon: -17.25,
    specs: {
      launched: '1861',
      builder: 'Spencer’s Island, Nova Scotia (launched as Amazon)',
      tonnage: '282 tons',
      captain: 'Capt. Benjamin Spooner Briggs',
      aboard: '10: the captain, his wife and daughter, and 7 crew',
      cargo: '1,701 barrels of crude alcohol for Genoa',
      propulsion: 'Sail: two-masted brigantine',
    },
    discovery:
      'In 2001 an expedition led by the author Clive Cussler and John Davis announced it had found her remains on the Rochelais Reef. Later tree-ring dating of the timbers cast doubt on the identification.',
    date: '4 Dec 1872',
    cause: 'Found adrift and intact, with all ten aboard vanished; finally wrecked off Haiti in 1885',
    narrative: 'On 4 December 1872 the crew of the Canadian brigantine Dei Gratia sighted a ship yawing under partial sail between the Azores and Portugal. She was the Mary Celeste, which had sailed from New York for Genoa four weeks earlier with 1,701 barrels of crude alcohol. Boarding her, they found her seaworthy, with six months of food and water, but not a soul aboard. The ship’s boat was gone, the hatch covers were off, and the last log entry was ten days old.\n\nCaptain Benjamin Briggs, his wife Sarah, their two-year-old daughter Sophia and seven crew were never seen again. A hearing at Gibraltar suspected foul play, but none was found. Theories have run from mutiny and piracy to fumes from the alcohol, or a panic that the ship was about to sink, but no answer has been proved. Arthur Conan Doyle’s 1884 story about her made her the most famous ghost ship in the world.\n\nShe sailed on for twelve years. Her last captain, Gilman Parker, deliberately ran her onto the Rochelais Reef off Haiti in January 1885 for the insurance. He was tried, and the case collapsed.',
    vesselRigType: 'Brigantine',
    notableArtifacts: [
      'Timbers from the Rochelais Reef, Haiti, raised by the 2001 expedition; their identification is disputed',
    ],
  },
  {
    id: 'hms-lutine',
    name: 'HMS Lutine',
    vessel: 'Royal Navy frigate, captured from the French',
    lat: 53.35,
    lon: 5.08,
    approx: true,
    date: '9 Oct 1799',
    cause: 'Wrecked on the sandbanks off Vlieland in the Netherlands',
    narrative:
      'Lutine sailed from Yarmouth for Hamburg carrying a great cargo of gold and silver for merchants. In a gale she ran onto the banks between Vlieland and Terschelling and broke up. Of about 240 aboard, only one man survived, and he died soon after.\n\nThe cargo had been insured at Lloyd’s of London, which paid in full.',
    specs: {
      launched: '1779',
      builder: 'Toulon (as the French frigate La Lutine)',
      captain: 'Capt. Lancelot Skynner',
      cargo: 'Gold and silver bullion and coin',
    },
    discovery:
      'Salvors have worked the shifting sands for two centuries and recovered some of the bullion. Her bell, raised in 1858, hung at Lloyd’s and was rung for news of overdue ships: once for a loss, twice for a safe arrival.',
  },

  // --- Southern Africa & the Southern Ocean --------------------------------------
  {
    id: 'hms-birkenhead',
    name: 'HMS Birkenhead',
    vessel: 'Royal Navy iron paddle troopship',
    lat: -34.65,
    lon: 19.3,
    date: '26 Feb 1852',
    depthM: 30,
    cause: 'Struck a rock off Danger Point, South Africa',
    narrative:
      'Carrying soldiers to the war on the Eastern Cape, Birkenhead struck an uncharted rock at night and broke apart within half an hour. There were only enough usable boats for the women and children, and the soldiers were ordered to stand fast on deck so as not to swamp them.\n\nThey did. All the women and children survived; about 450 men died. The “Birkenhead drill”, women and children first, began here.',
    specs: {
      launched: '1845',
      builder: 'John Laird, Birkenhead',
      captain: 'Cdr Robert Salmond',
    },
    discovery: 'The wreck lies off Danger Point near Gansbaai, about 30 metres down, broken up by the sea; it is a protected war grave.',
  },
  {
    id: 'general-grant',
    name: 'General Grant',
    vessel: 'American three-masted wooden ship',
    lat: -50.75,
    lon: 165.95,
    approx: true,
    date: '13 May 1866',
    cause: 'Drifted into a sea cave on the west coast of the Auckland Islands',
    specs: {
      captain: 'Capt. William Loughlin',
      aboard: '83',
      cargo: 'Wool, hides and 2,576 oz of gold (as declared)',
      propulsion: 'Sail: three-masted, ship-rigged',
    },
    discovery: 'More than twenty expeditions have searched for the wreck and its gold since 1870, and several men died in the attempt. It has never been confirmed.',
    narrative: 'Bound from Melbourne for London in May 1866 with wool, hides and gold from the Victorian diggings, the General Grant was becalmed off the west coast of the Auckland Islands, far south of New Zealand. A swell carried her helplessly onto the cliffs, and on the night of 13 May she was swept into a great sea cave. Her masts struck the roof and broke through her hull, and she sank.\n\nOf 83 aboard, 15 reached the shore in a single boat. They lived as castaways for eighteen months on seals, birds and roots, keeping a fire alight for their whole stay. Four men set out in a boat for New Zealand and were never seen again. In November 1867 a whaler, the Amherst, rescued the ten who were left.\n\nHer manifest listed 2,576 ounces of gold, and rumours of much more fuelled one of the longest treasure hunts in the Southern Ocean.',
    notableArtifacts: [
      'No gold has ever been recovered. Expedition finds from the caves and coast are kept in New Zealand collections',
    ],
  },

  // --- Australia & New Zealand -----------------------------------------------------
  {
    id: 'hms-sirius-1790',
    name: 'HMS Sirius',
    vessel: 'Royal Navy flagship of the First Fleet',
    lat: -29.06,
    lon: 167.96,
    date: '19 Mar 1790',
    cause: 'Wrecked on the reef at Slaughter Bay, Norfolk Island',
    narrative:
      'Sirius led the First Fleet to Botany Bay in 1788, carrying the officers who founded the colony of New South Wales. In 1790, landing convicts and stores at Norfolk Island, she was swept onto the reef; nobody died, but the colony at Sydney lost its link with the outside world just as it was near starving.',
    specs: {
      captain: 'Capt. John Hunter',
    },
    discovery: 'Relics were raised over the years, including an anchor and a cannon now in Sydney. Systematic excavation began in the 1980s; the site is protected.',
  },
  {
    id: 'cataraqui',
    name: 'Cataraqui',
    vessel: 'British emigrant barque',
    lat: -39.98,
    lon: 143.86,
    approx: true,
    date: '4 Aug 1845',
    cause: 'Wrecked on the west coast of King Island, Bass Strait',
    narrative:
      'Bound for Melbourne with emigrants from Liverpool, Cataraqui misjudged her position in a storm on the approach to Bass Strait and struck King Island at night. She broke apart on the rocks over the following day.\n\nAbout 400 people died; nine survived. It remains Australia’s worst civil maritime disaster, and it led to the lighthouse at Cape Otway being finished.',
    specs: {
      launched: '1840',
      builder: 'Quebec',
      captain: 'Capt. Christopher Finlay',
    },
    discovery: 'The wreck site was located in the 1970s; it is a protected historic shipwreck.',
  },
  {
    id: 'dunbar',
    name: 'Dunbar',
    vessel: 'British passenger clipper',
    lat: -33.843,
    lon: 151.288,
    date: '20 Aug 1857',
    cause: 'Struck the cliffs below South Head at the entrance to Sydney Harbour',
    narrative:
      'Arriving from Plymouth on a dark, stormy night, Dunbar mistook a gap in the cliffs for the harbour entrance and drove into the rocks below South Head. She broke up within minutes.\n\nOf 122 aboard, only one, the seaman James Johnson, survived; he was found clinging to a ledge two days later. The disaster led to a new lighthouse at Hornby on South Head.',
    specs: {
      launched: '1853',
      builder: 'James Laing, Sunderland',
      captain: 'Capt. James Green',
      aboard: '122',
    },
    discovery: 'The scattered remains lie in shallow water below the Gap; her anchor stands on the cliff top as a memorial.',
  },
  {
    id: 'admella',
    name: 'SS Admella',
    vessel: 'Coastal passenger steamer',
    lat: -37.89,
    lon: 140.37,
    approx: true,
    date: '6 Aug 1859',
    cause: 'Struck the Carpenter Rocks reef, South Australia',
    narrative:
      'Bound from Adelaide to Melbourne, Admella struck a reef near Cape Banks and broke in three. Survivors clung to the wreck for a week within sight of the shore while rescuers tried again and again to reach them through the surf.\n\nOf 113 aboard, 89 died. The rescue gripped the colonies and was followed by telegraph.',
    specs: {
      captain: 'Capt. Hugh McEwan',
      aboard: '113',
    },
    discovery: 'The wreck was located in 1957 and lies in shallow water off Carpenter Rocks.',
  },
  {
    id: 'loch-ard',
    name: 'Loch Ard',
    vessel: 'Iron clipper of the Loch Line',
    lat: -38.65,
    lon: 143.07,
    date: '1 Jun 1878',
    depthM: 25,
    cause: 'Struck Mutton Bird Island off Port Campbell, Victoria',
    narrative:
      'After three months at sea from England, Loch Ard came upon the cliffs of Victoria in fog and struck the reef off Mutton Bird Island. Of 54 aboard, only two survived: the apprentice Tom Pearce and the passenger Eva Carmichael, whom he dragged ashore into the gorge that now bears the ship’s name.\n\nAmong the cargo was a large Minton porcelain peacock, which floated ashore in its crate almost unharmed.',
    specs: {
      launched: '1873',
      builder: 'Charles Connell, Glasgow',
      captain: 'Capt. George Gibb',
      aboard: '54',
    },
    discovery: 'The wreck is a protected historic site off the Shipwreck Coast; the Minton peacock is in the museum at Flagstaff Hill, Warrnambool.',
  },
  {
    id: 'hms-orpheus',
    name: 'HMS Orpheus',
    vessel: 'Royal Navy steam corvette',
    lat: -37.07,
    lon: 174.5,
    approx: true,
    date: '7 Feb 1863',
    cause: 'Wrecked on the Manukau Bar, west of Auckland',
    narrative:
      'Orpheus, flagship of the Australia Station, was crossing the bar into Manukau Harbour using an out-of-date chart. The sandbanks had moved; she struck and was pounded to pieces in the surf.\n\n189 of 259 men died, among them Commodore William Burnett. It is New Zealand’s worst maritime disaster.',
    specs: {
      launched: '1860',
      builder: 'Chatham Dockyard',
      captain: 'Commodore William Burnett',
      aboard: '259',
    },
    discovery: 'Remains of the wreck are buried in the moving sands of the bar and have been uncovered from time to time.',
  },
]
