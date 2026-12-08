import type { Shipwreck } from '../types'

const yt = (query: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`

/**
 * Twentieth-century losses: the great warships of both world wars and the
 * Falklands, the passenger and ferry disasters, and the tankers whose spills
 * changed the law of the sea. Only confirmed figures go in `specs`; casualty
 * counts are the usual published figures and vary between sources.
 */
export const SHIPWRECKS_MODERN: Shipwreck[] = [
  // --- Second World War: the Pacific -------------------------------------------------
  {
    id: 'musashi',
    name: 'IJN Musashi',
    vessel: 'Imperial Japanese Navy battleship, Yamato class',
    lat: 12.8,
    lon: 122.6,
    approx: true,
    date: '24 Oct 1944',
    depthM: 1000,
    cause: 'Sunk by US carrier aircraft in the Sibuyan Sea during the Battle of Leyte Gulf',
    narrative:
      'Musashi and her sister Yamato were the largest battleships ever built. On 24 October 1944, crossing the Sibuyan Sea on the way to Leyte Gulf, Musashi became the main target of wave after wave of American carrier aircraft. She took around nineteen torpedoes and seventeen bombs before she rolled over and sank that evening.\n\nMore than a thousand of her crew died, among them her captain, Toshihira Inoguchi. Her loss, and Yamato’s the next spring, ended the age of the battleship.',
    specs: {
      launched: '1 Nov 1940',
      builder: 'Mitsubishi, Nagasaki',
      tonnage: 'About 72,000 t at full load',
      lengthM: 263,
      captain: 'Rear Adm. Toshihira Inoguchi',
      aboard: 'About 2,400',
      armament: 'Nine 46 cm (18.1-inch) guns',
    },
    discovery:
      'Paul Allen’s research yacht Octopus found Musashi on 2 March 2015, about 1,000 metres down in the Sibuyan Sea, after years of searching. Its ROV footage showed her bow chrysanthemum crest mount and one of her great gun turrets lying apart from the hull.',
    expeditionVideo: { title: 'Musashi found in the Sibuyan Sea', source: 'Paul Allen’s Octopus expedition, 2015', searchUrl: yt('Musashi wreck discovery 2015 Paul Allen footage') },
  },
  {
    id: 'uss-yorktown-cv5',
    name: 'USS Yorktown (CV-5)',
    vessel: 'US Navy aircraft carrier',
    lat: 30.6,
    lon: -176.5,
    approx: true,
    date: '7 Jun 1942',
    depthM: 5074,
    cause: 'Damaged by Japanese aircraft at Midway, then torpedoed by submarine I-168',
    narrative:
      'Yorktown was patched together in three days after the Battle of the Coral Sea and sailed for Midway. Her aircraft helped sink the Japanese carrier Sōryū. Struck by dive bombers and torpedo planes, she was abandoned, then reboarded as salvage teams fought to save her.\n\nOn 6 June the submarine I-168 slipped through her escorts and hit her with torpedoes. She sank at dawn on 7 June.',
    specs: {
      launched: '4 Apr 1936',
      builder: 'Newport News Shipbuilding, Virginia',
      lengthM: 251,
      captain: 'Capt. Elliott Buckmaster',
    },
    discovery:
      'Robert Ballard found Yorktown in May 1998, more than five kilometres down, sitting upright on the seabed with paint and markings still visible.',
    expeditionVideo: { title: 'Yorktown at five kilometres', source: 'Robert Ballard’s expedition, 1998', searchUrl: yt('USS Yorktown CV-5 wreck Ballard 1998 footage') },
  },
  {
    id: 'akagi',
    name: 'IJN Akagi',
    vessel: 'Imperial Japanese Navy aircraft carrier',
    lat: 30.5,
    lon: -178.7,
    approx: true,
    date: '5 Jun 1942',
    depthM: 5490,
    cause: 'Bombed at Midway and scuttled',
    narrative:
      'Akagi was the flagship of Admiral Nagumo’s carrier force, which had attacked Pearl Harbor six months before. On 4 June 1942, American dive bombers from the Enterprise caught her with armed and fuelled aircraft on deck. A single bomb set off fires that could not be put out.\n\nShe was scuttled by Japanese destroyers early on 5 June. Midway cost Japan four fleet carriers and turned the war in the Pacific.',
    specs: {
      launched: '22 Apr 1925',
      builder: 'Kure Naval Arsenal',
      lengthM: 261,
      captain: 'Capt. Taijirō Aoki',
    },
    discovery:
      'In October 2019 the research vessel Petrel found Akagi about 5,500 metres down, along with the carrier Kaga, in one of the deepest surveys of a war wreck.',
    expeditionVideo: { title: 'Midway carriers on the seabed', source: 'RV Petrel, 2019', searchUrl: yt('Akagi wreck found 2019 Petrel Midway') },
  },
  {
    id: 'hms-prince-of-wales',
    name: 'HMS Prince of Wales',
    vessel: 'Royal Navy battleship, King George V class',
    lat: 3.56,
    lon: 104.47,
    approx: true,
    date: '10 Dec 1941',
    depthM: 68,
    cause: 'Sunk by Japanese aircraft off Kuantan, Malaya',
    narrative:
      'Prince of Wales had fought Bismarck in the Denmark Strait and carried Churchill to meet Roosevelt in 1941. Sent to Singapore with the battlecruiser Repulse as Force Z, she sailed without air cover to attack Japanese landings in Malaya.\n\nOn 10 December, land-based Japanese bombers and torpedo planes sank both ships within about two hours. It was the first time capital ships at sea had been sunk by aircraft alone. Admiral Tom Phillips went down with her.',
    specs: {
      launched: '3 May 1939',
      builder: 'Cammell Laird, Birkenhead',
      lengthM: 227,
      captain: 'Capt. John Leach; Adm. Sir Tom Phillips commanding Force Z',
      armament: 'Ten 14-inch guns',
    },
    discovery:
      'The wreck lies upside down in about 68 metres of water and was known from the end of the war. It is a protected war grave; in recent years both wrecks have been damaged by illegal salvage of their steel.',
    expeditionVideo: { title: 'Force Z wrecks', source: 'Diving surveys', searchUrl: yt('HMS Prince of Wales Repulse wreck dive') },
  },
  {
    id: 'hms-repulse',
    name: 'HMS Repulse',
    vessel: 'Royal Navy battlecruiser',
    lat: 3.69,
    lon: 104.36,
    approx: true,
    date: '10 Dec 1941',
    depthM: 56,
    cause: 'Sunk by Japanese aircraft off Kuantan, Malaya',
    narrative:
      'Repulse, launched in the First World War, was handled brilliantly by Captain William Tennant, who dodged some nineteen torpedoes before she was finally hit and overwhelmed. She sank before Prince of Wales.\n\nThe destroyers of Force Z rescued more than two thousand men from the two ships; 840 died. Churchill wrote that in all the war he never received a more direct shock.',
    specs: {
      launched: '8 Jan 1916',
      builder: 'John Brown & Company, Clydebank',
      lengthM: 242,
      captain: 'Capt. William Tennant',
      armament: 'Six 15-inch guns',
    },
    discovery: 'Like Prince of Wales, the wreck was known from the end of the war and is a protected war grave, damaged in recent years by illegal salvage.',
  },

  // --- Second World War: the Atlantic & Arctic -----------------------------------------
  {
    id: 'dkm-scharnhorst',
    name: 'Scharnhorst (1936)',
    vessel: 'German battleship of the Kriegsmarine',
    lat: 72.27,
    lon: 28.67,
    approx: true,
    date: '26 Dec 1943',
    depthM: 290,
    cause: 'Sunk by HMS Duke of York and her escorts at the Battle of the North Cape',
    narrative:
      'On Boxing Day 1943 Scharnhorst sailed to attack an Arctic convoy bound for Russia. In the polar night and a rising gale, British cruisers found her by radar and drove her off; then the battleship Duke of York closed in. Hit repeatedly, slowed and torpedoed by destroyers, she sank that evening off the North Cape of Norway.\n\nOnly 36 of about 1,968 men aboard survived, pulled from the freezing sea. It was the last battleship-against-battleship action between the British and German navies.',
    specs: {
      launched: '3 Oct 1936',
      builder: 'Kriegsmarinewerft, Wilhelmshaven',
      lengthM: 235,
      captain: 'Kapitän zur See Fritz Hintze; Konteradmiral Erich Bey in command',
      aboard: 'About 1,968',
      armament: 'Nine 28 cm guns',
    },
    discovery:
      'A Norwegian expedition with the broadcaster NRK found Scharnhorst in September 2000, upside down about 290 metres down, her bow torn away.',
  },
  {
    id: 'tirpitz',
    name: 'Tirpitz',
    vessel: 'German battleship, Bismarck class',
    lat: 69.647,
    lon: 18.81,
    date: '12 Nov 1944',
    cause: 'Capsized after hits from RAF Tallboy bombs at Håkøya, near Tromsø',
    narrative:
      'Bismarck’s sister spent almost her whole war hiding in Norwegian fjords, yet her presence tied down much of the British Home Fleet. She was attacked by midget submarines, carrier aircraft and heavy bombers.\n\nOn 12 November 1944, Lancasters of 9 and 617 Squadrons hit her with 12,000-lb Tallboy bombs. She rolled over at her moorings off Håkøya island. Between 950 and 1,000 men died, many trapped inside the upturned hull; rescuers cut 87 out through the bottom plating.',
    specs: {
      launched: '1 Apr 1939',
      builder: 'Kriegsmarinewerft, Wilhelmshaven',
      lengthM: 251,
      captain: 'Kapitän zur See Robert Weber',
      armament: 'Eight 38 cm guns',
    },
    discovery:
      'Tirpitz was never lost: she lay capsized in shallow water and was broken up for scrap by a Norwegian company between 1948 and 1957. Pieces of her are scattered around the area; her bow section and some plates remain on the seabed.',
  },
  {
    id: 'hms-hampshire',
    name: 'HMS Hampshire',
    vessel: 'Royal Navy armoured cruiser',
    lat: 59.1,
    lon: -3.4,
    approx: true,
    date: '5 Jun 1916',
    depthM: 60,
    cause: 'Struck a mine laid by U-75 off Marwick Head, Orkney',
    narrative:
      'Five days after the Battle of Jutland, Hampshire sailed from Scapa Flow carrying Field Marshal Lord Kitchener, the Secretary of State for War, on a mission to Russia. In a northerly gale she struck a mine off the west coast of Orkney and sank in about fifteen minutes.\n\nKitchener and his staff died with 737 of the men aboard; only twelve survived. His death stunned Britain and gave rise to conspiracy theories for decades.',
    specs: {
      launched: '24 Sep 1903',
      builder: 'Armstrong Whitworth, Elswick',
      lengthM: 137,
      captain: 'Capt. Herbert Savill',
    },
    discovery:
      'The wreck lies upside down at about 60 metres and is a protected war grave. A salvage operation in 1983 removed a propeller illegally; it is now at the Scapa Flow Museum.',
  },
  {
    id: 'laurentic',
    name: 'SS Laurentic',
    vessel: 'White Star liner, serving as an armed merchant cruiser',
    lat: 55.31,
    lon: -7.51,
    approx: true,
    date: '25 Jan 1917',
    depthM: 40,
    cause: 'Mined off Lough Swilly, Donegal',
    narrative:
      'Outbound for Halifax with 43 tons of gold bars to pay for munitions from North America, Laurentic struck two mines laid by U-80 at the mouth of Lough Swilly. 354 men died in the freezing water.\n\nThe Admiralty sent the diver Commander Guybon Damant to recover the gold. Working in winter seas through a wreck that collapsed further with each storm, his team brought up all but about twenty of the 3,211 bars between 1917 and 1924.',
    specs: {
      launched: '1908',
      builder: 'Harland & Wolff, Belfast',
      tonnage: '14,892 GRT',
      lengthM: 173,
      captain: 'Capt. Reginald Norton',
      cargo: 'About 43 tons of gold in 3,211 bars',
    },
    discovery:
      'The position was always known. Damant’s salvage became one of the great feats of diving history, and a few bars are still believed to lie in the wreck.',
  },
  {
    id: 'ss-politician',
    name: 'SS Politician',
    vessel: 'British cargo ship',
    lat: 57.08,
    lon: -7.29,
    approx: true,
    date: '5 Feb 1941',
    cause: 'Ran aground off Eriskay, Outer Hebrides',
    narrative:
      'Bound from Liverpool for Jamaica and New Orleans, Politician ran aground in a gale in the Sound of Eriskay. Her cargo included some 28,000 cases of Scotch whisky for export.\n\nIn wartime, with whisky rationed, the islanders salvaged thousands of bottles before the customs officers could stop them. Several men were jailed. Compton Mackenzie turned the story into the novel Whisky Galore in 1947, and it became a famous film.',
    specs: {
      cargo: 'About 28,000 cases of whisky, with cotton and other goods',
    },
    discovery:
      'The wreck was partly broken up after the war; remains still lie in the sound, and bottles turned up on the beaches for decades.',
  },
  {
    id: 'general-belgrano',
    name: 'ARA General Belgrano',
    vessel: 'Argentine Navy light cruiser',
    lat: -55.24,
    lon: -61.17,
    approx: true,
    date: '2 May 1982',
    depthM: 4200,
    cause: 'Torpedoed by the British nuclear submarine HMS Conqueror',
    narrative:
      'Belgrano had been built for the US Navy as USS Phoenix and survived the attack on Pearl Harbor. During the Falklands War she was torpedoed outside the British exclusion zone, south of the islands, by HMS Conqueror; two torpedoes struck and she sank within an hour.\n\n323 men died, about half of all Argentina’s losses in the war. The sinking remains one of its most debated decisions.',
    specs: {
      launched: '12 Mar 1938',
      builder: 'New York Shipbuilding, Camden, New Jersey',
      lengthM: 185,
      captain: 'Capt. Héctor Bonzo',
    },
    discovery:
      'The wreck has not been found. A joint Argentine and National Geographic search in 2003 failed to locate her in the deep water where she sank.',
  },

  // --- Passenger & ferry disasters -------------------------------------------------
  {
    id: 'rms-republic-1909',
    name: 'RMS Republic (1909)',
    vessel: 'White Star Line passenger liner',
    lat: 40.43,
    lon: -69.67,
    approx: true,
    date: '24 Jan 1909',
    depthM: 82,
    cause: 'Sank after a collision with SS Florida in fog off Nantucket',
    narrative:
      'Outbound from New York for the Mediterranean, Republic was rammed amidships in fog by the Italian liner Florida. Her wireless operator, Jack Binns, sent the distress call CQD for hours from a wrecked cabin, and ships came from all over the area.\n\nNearly everyone was saved; a handful died in the collision itself. It was the first great sea rescue made possible by radio, and Binns became a hero. Republic sank under tow the next day.',
    specs: {
      launched: '1903',
      builder: 'Harland & Wolff, Belfast',
      tonnage: '15,378 GRT',
      lengthM: 179,
      captain: 'Capt. Inman Sealby',
    },
    discovery:
      'Martin Bayerle found the wreck in 1981, about 80 metres down. Stories that she carried gold coins for the US Navy have drawn salvors ever since; none has been confirmed.',
  },
  {
    id: 'ss-norge',
    name: 'SS Norge',
    vessel: 'Danish emigrant steamer',
    lat: 57.59,
    lon: -13.69,
    approx: true,
    date: '28 Jun 1904',
    cause: 'Struck Hasselwood Rock beside Rockall',
    narrative:
      'Norge carried emigrants from Copenhagen, Oslo and other Scandinavian ports to New York. In the North Atlantic she drove onto Hasselwood Rock, an outlier of the tiny islet of Rockall, and sank within about twenty minutes.\n\nAbout 635 people died, many of them children; around 160 survived in lifeboats, some after a week at sea. It was the worst civilian maritime disaster in the Atlantic until the Titanic.',
    specs: {
      launched: '1881',
      builder: 'Alexander Stephen & Sons, Glasgow',
      captain: 'Capt. Valdemar Gundel',
      aboard: 'About 795',
    },
    discovery: 'The wreck lies on the slopes of Hasselwood Rock, in remote water that has been reached only by technical divers.',
  },
  {
    id: 'rms-leinster',
    name: 'RMS Leinster',
    vessel: 'City of Dublin Steam Packet Company mail ship',
    lat: 53.31,
    lon: -5.79,
    approx: true,
    date: '10 Oct 1918',
    depthM: 30,
    cause: 'Torpedoed by UB-123 off the Kish Bank',
    narrative:
      'The Leinster ran the mail between Kingstown and Holyhead. A month before the Armistice, she was torpedoed twice just outside Dublin Bay, carrying soldiers on leave, nurses, postal sorters and civilians.\n\nMore than 500 people died, the greatest loss of life ever in the Irish Sea. UB-123 herself was lost with all hands in a minefield on her way home.',
    specs: {
      launched: '1896',
      builder: 'Laird Brothers, Birkenhead',
      captain: 'Capt. William Birch',
    },
    discovery: 'The wreck lies at about 30 metres and is visited by divers; anchors and other relics have been raised for memorials.',
  },
  {
    id: 'princess-victoria',
    name: 'MV Princess Victoria',
    vessel: 'British car and passenger ferry',
    lat: 54.78,
    lon: -5.42,
    approx: true,
    date: '31 Jan 1953',
    depthM: 90,
    cause: 'Foundered in the North Channel in the great storm of 1953',
    narrative:
      'Leaving Stranraer for Larne, the ferry met the storm that would flood the coasts of the North Sea that night. Waves burst open her stern doors and flooded the car deck. She drifted for hours, listing, as her radio operator David Broadfoot kept sending until the end; he was awarded the George Cross after his death.\n\n133 died, including Northern Ireland’s Deputy Prime Minister; 44 survived.',
    specs: {
      launched: '1946',
      builder: 'William Denny & Brothers, Dumbarton',
      captain: 'Capt. James Ferguson',
    },
    discovery: 'The wreck was found in 1992 at about 90 metres, east of the Copeland Islands.',
  },
  {
    id: 'wahine',
    name: 'TEV Wahine',
    vessel: 'New Zealand inter-island ferry',
    lat: -41.34,
    lon: 174.83,
    date: '10 Apr 1968',
    depthM: 12,
    cause: 'Driven onto Barrett Reef in Cyclone Giselle at the entrance to Wellington Harbour',
    narrative:
      'Arriving from Lyttelton in the worst storm recorded in Wellington, Wahine lost her radar and steering and was driven onto Barrett Reef. She drifted into the harbour and capsized near Steeple Rock in the afternoon, within sight of the city.\n\n51 people died at the time (later counts add two more), many swept onto the rocky eastern shore. The disaster was broadcast on television, and New Zealand still remembers it.',
    specs: {
      launched: '1965',
      builder: 'Fairfield Shipbuilding, Govan',
      lengthM: 149,
      captain: 'Capt. Hector Gordon Robertson',
    },
    discovery: 'The wreck was cut up and removed in the years after the disaster; parts remain on the harbour floor.',
  },
  {
    id: 'dona-paz',
    name: 'MV Doña Paz',
    vessel: 'Philippine passenger ferry',
    lat: 13.0,
    lon: 121.75,
    approx: true,
    date: '20 Dec 1987',
    depthM: 545,
    cause: 'Collision and fire with the tanker MT Vector in the Tablas Strait',
    narrative:
      'Doña Paz was carrying people home to Manila for Christmas, far more than her listed capacity. At night in the Tablas Strait she collided with the small tanker Vector, loaded with petrol. Both ships burned and sank within hours.\n\nThe usual estimate is more than 4,300 dead, making it the deadliest peacetime shipping disaster in history. Only 24 of her passengers survived.',
    specs: {
      launched: '1963',
      lengthM: 93,
      tonnage: '2,602 GRT',
    },
    discovery: 'In 2019 the research vessel Petrel located the wrecks of Doña Paz and Vector, about 500 metres down in the strait.',
  },
  {
    id: 'ms-estonia',
    name: 'MS Estonia',
    vessel: 'Estonian cruise ferry',
    lat: 59.38,
    lon: 21.68,
    date: '28 Sep 1994',
    depthM: 80,
    cause: 'Bow visor torn off in a storm; flooded through the car deck and capsized',
    narrative:
      'On a stormy night crossing from Tallinn to Stockholm, Estonia’s bow visor was torn away by the waves, exposing the car deck to the sea. She listed and sank in less than an hour.\n\n852 people died; 137 survived. It is the worst peacetime disaster in European waters since the Second World War, and it changed the design of roll-on, roll-off ferries.',
    specs: {
      launched: '1980',
      builder: 'Meyer Werft, Papenburg',
      tonnage: '15,566 GRT',
      lengthM: 155,
      captain: 'Capt. Arvo Andresson',
      aboard: '989',
    },
    discovery:
      'The wreck was found within days and was declared a grave site by treaty, closed to divers. A 2020 documentary revealed a hole in the hull never mentioned in the official report, and new surveys followed.',
  },
  {
    id: 'le-joola',
    name: 'MV Le Joola',
    vessel: 'Senegalese government ferry',
    lat: 13.4,
    lon: -17.0,
    approx: true,
    date: '26 Sep 2002',
    depthM: 20,
    cause: 'Capsized in a squall off The Gambia, badly overloaded',
    narrative:
      'Le Joola ran between Ziguinchor in Casamance and Dakar. Designed to carry about 550 passengers, she left on her last voyage with around 2,000 aboard. In a storm off the Gambian coast she rolled over in minutes.\n\nThe official toll is 1,863 dead, and only 64 survived. It is one of the deadliest non-military disasters in maritime history.',
    specs: {
      aboard: 'About 2,000, on a ferry designed for about 550 passengers',
    },
    discovery: 'The upturned hull lies in shallow water; it was never raised.',
  },
  {
    id: 'mv-derbyshire',
    name: 'MV Derbyshire',
    vessel: 'British bulk carrier',
    lat: 25.83,
    lon: 133.57,
    approx: true,
    date: '9 Sep 1980',
    depthM: 4200,
    cause: 'Foundered in Typhoon Orchid south of Japan',
    narrative:
      'Carrying iron ore from Canada to Japan, Derbyshire disappeared in a typhoon without sending a distress call. All 44 aboard, 42 crew and two wives, were lost. She was the largest British ship ever lost at sea.\n\nThe families campaigned for years for a proper search, arguing that a design flaw, not seamanship, had sunk her.',
    specs: {
      launched: '1976',
      builder: 'Swan Hunter, Haverton Hill',
      tonnage: '91,655 GRT',
      lengthM: 294,
      captain: 'Capt. Geoffrey Underhill',
      aboard: '44',
      cargo: 'Iron ore',
    },
    discovery:
      'Found in 1994 about 4,200 metres down; a full survey by Woods Hole in 1997 mapped the wreck. A reopened inquiry in 2000 found that her forward hatch covers had given way under the seas. The rules for hatch strength were changed worldwide.',
  },
  {
    id: 'ss-waratah',
    name: 'SS Waratah',
    vessel: 'Blue Anchor Line passenger and cargo steamer',
    lat: -32.5,
    lon: 29.2,
    approx: true,
    date: 'Jul 1909',
    cause: 'Vanished between Durban and Cape Town',
    narrative:
      'Waratah left Durban on 26 July 1909, bound for Cape Town and London with 211 people aboard. She was sighted by another ship the next morning, and never seen again. No wreckage, no body and no lifeboat was ever found.\n\nOne passenger, Claude Sawyer, had left the ship at Durban, saying she rolled alarmingly and that he had dreamed of a man in bloody armour. The disappearance is one of the great mysteries of the sea.',
    specs: {
      launched: '1908',
      builder: 'Barclay Curle, Glasgow',
      tonnage: '9,339 GRT',
      lengthM: 141,
      captain: 'Capt. Josiah Ilbery',
      aboard: '211',
    },
    discovery:
      'Despite many searches off the Transkei coast, most famously by Emlyn Brown over two decades, the wreck has never been found. Several wrecks first thought to be Waratah turned out to be other ships.',
  },
  {
    id: 'kamloops',
    name: 'SS Kamloops',
    vessel: 'Canadian lake freighter',
    lat: 48.09,
    lon: -88.77,
    approx: true,
    date: 'Dec 1927',
    cause: 'Lost in a storm off Isle Royale, Lake Superior',
    narrative:
      'Late in the shipping season of 1927, Kamloops vanished in a blizzard on Lake Superior with all hands, about twenty-two men and women. Searchers found some bodies on Isle Royale the following spring.\n\nThe freighter’s fate was unknown for fifty years.',
    specs: {
      launched: '1924',
      aboard: 'About 22 crew',
    },
    discovery:
      'Divers found the wreck in 1977 off Twelve O’Clock Point on Isle Royale, lying on her side in deep, cold water. It is one of the best-preserved wrecks in the Great Lakes, protected within the national park.',
  },

  // --- Oil tankers --------------------------------------------------------------
  {
    id: 'torrey-canyon',
    name: 'Torrey Canyon',
    vessel: 'Liberian-flagged supertanker',
    lat: 50.06,
    lon: -6.07,
    date: '18 Mar 1967',
    depthM: 30,
    cause: 'Ran onto Pollard’s Rock on the Seven Stones reef between Land’s End and Scilly',
    narrative:
      'Cutting a corner to save time on the way to Milford Haven, Torrey Canyon drove at full speed onto the Seven Stones. Her cargo of about 119,000 tonnes of crude oil poured out and fouled the coasts of Cornwall, Guernsey and Brittany.\n\nIn desperation, the government sent RAF and Navy aircraft to bomb the wreck to set the oil alight. It was the world’s first great tanker disaster, and it led to international rules on oil pollution and liability.',
    specs: {
      launched: '1959',
      builder: 'Newport News Shipbuilding, Virginia (later enlarged in Japan)',
      lengthM: 297,
      captain: 'Capt. Pastrengo Rugiati',
      cargo: 'About 119,000 t of crude oil',
    },
    discovery: 'The broken wreck lies at about 30 metres on the reef and is visited by divers.',
  },
  {
    id: 'amoco-cadiz',
    name: 'Amoco Cadiz',
    vessel: 'Very large crude carrier',
    lat: 48.58,
    lon: -4.77,
    approx: true,
    date: '16 Mar 1978',
    depthM: 20,
    cause: 'Steering failed in a storm; drove ashore off Portsall, Brittany',
    narrative:
      'Her rudder jammed off Ushant in a gale. A tug tried for hours to tow her clear, but the line broke and she grounded on the rocks off Portsall and broke in two.\n\nAbout 220,000 tonnes of oil spilled onto the coast of Brittany, then the largest tanker spill ever. The disaster led France to set up its traffic separation scheme off Ushant and to station emergency tugs at Brest.',
    specs: {
      launched: '1974',
      builder: 'Astilleros Españoles, Cádiz',
      lengthM: 334,
      captain: 'Capt. Pasquale Bardari',
      cargo: 'About 223,000 t of crude oil',
    },
    discovery: 'What remains of the wreck lies in shallow water off Portsall; one of her anchors stands in the village as a memorial.',
  },
  {
    id: 'exxon-valdez',
    name: 'Exxon Valdez (grounding site)',
    vessel: 'American oil tanker',
    lat: 60.84,
    lon: -146.88,
    date: '24 Mar 1989',
    cause: 'Ran onto Bligh Reef in Prince William Sound, Alaska',
    narrative:
      'Shortly after leaving the Valdez oil terminal, the tanker turned out of the shipping lane to avoid ice and ran onto Bligh Reef. About 11 million US gallons of crude oil spilled into Prince William Sound.\n\nThe oil coated some 2,000 km of coastline and killed hundreds of thousands of seabirds, sea otters and other animals. The disaster led to the US Oil Pollution Act of 1990 and to double hulls for tankers.',
    specs: {
      launched: '1986',
      builder: 'National Steel and Shipbuilding, San Diego',
      lengthM: 301,
      captain: 'Capt. Joseph Hazelwood',
      cargo: 'About 53 million US gallons of crude oil, of which about 11 million spilled',
    },
    discovery:
      'This is not a wreck: the ship was refloated, repaired and sailed under other names until she was scrapped in 2012. The pin marks Bligh Reef, where she grounded.',
  },

  // --- Submarines ------------------------------------------------------------------
  {
    id: 'uss-thresher',
    name: 'USS Thresher',
    vessel: 'US Navy nuclear attack submarine',
    lat: 41.77,
    lon: -64.95,
    approx: true,
    date: '10 Apr 1963',
    depthM: 2560,
    cause: 'Lost during deep-diving trials east of Cape Cod',
    narrative:
      'Thresher was the lead ship of the newest class of nuclear submarines. During deep-diving trials with the rescue ship Skylark above, garbled messages reported “minor difficulties”, then the sound of a ship breaking up.\n\nAll 129 men aboard, crew and shipyard workers, died. The loss led to the Navy’s SUBSAFE programme, and no submarine certified under it has been lost since.',
    specs: {
      launched: '9 Jul 1960',
      builder: 'Portsmouth Naval Shipyard, Kittery, Maine',
      lengthM: 85,
      captain: 'Lt Cdr John Wesley Harvey',
      aboard: '129',
    },
    discovery: 'The bathyscaphe Trieste found the debris field in 1963, about 2,560 metres down. Robert Ballard later surveyed it for the Navy in 1985.',
  },
  {
    id: 'kursk',
    name: 'K-141 Kursk',
    vessel: 'Russian Navy nuclear cruise-missile submarine',
    lat: 69.62,
    lon: 37.58,
    date: '12 Aug 2000',
    depthM: 108,
    cause: 'Torpedo explosion during a naval exercise in the Barents Sea',
    narrative:
      'During exercises, a faulty practice torpedo exploded in Kursk’s bow, and two minutes later her torpedo room blew up. Twenty-three men survived in the stern compartments for some hours; a note written by Lieutenant-Captain Dmitry Kolesnikov was later found on his body.\n\nAll 118 died. The Russian government’s slow response and refusal of foreign help caused a storm of anger.',
    specs: {
      launched: '1994',
      builder: 'Sevmash, Severodvinsk',
      lengthM: 154,
      captain: 'Capt. Gennady Lyachin',
      aboard: '118',
    },
    discovery:
      'Norwegian divers opened the escape hatch nine days later and found the stern flooded. In 2001 the Dutch firms Mammoet and Smit raised the hull, leaving the shattered bow on the seabed.',
  },
]
