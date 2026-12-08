import type { Lighthouse } from '../types'

/**
 * Lights of the Mediterranean, the Atlantic coasts of Europe, the Baltic, North
 * America and the Canadian Arctic. Written from standard histories; a light
 * characteristic or dimension that could not be confirmed is left out.
 */
export const LIGHTHOUSES_NORTH: Lighthouse[] = [
  // --- Mediterranean & the Azores ---------------------------------------------
  {
    id: 'cabo-de-palos',
    name: 'Cabo de Palos Lighthouse',
    place: 'Cartagena, Murcia, Spain',
    lat: 37.6342,
    lon: -0.6911,
    built: 1865,
    character: 'Fl (2) W 10s',
    heightM: 51,
    story:
      'A tall stone tower on the cape that closes the Mar Menor lagoon, first lit in 1865. It stands on the site of an old watchtower built against Barbary corsairs, who raided this coast for centuries.\n\nThe sea off the cape, around the Islas Hormigas, is now a marine reserve and one of the best dive sites in the western Mediterranean.',
    wreckLore:
      'On 4 August 1906 the Italian liner Sirio, carrying emigrants from Genoa to South America, struck the Bajo de Fuera reef off the cape and sank. Fishermen from Cabo de Palos rescued hundreds, but by the usual counts more than 200 people died.',
  },
  {
    id: 'cap-de-formentor',
    name: 'Cap de Formentor Lighthouse',
    place: 'Formentor peninsula, Mallorca, Spain',
    lat: 39.9619,
    lon: 3.2128,
    built: 1863,
    character: 'Fl (4) W 20s',
    story:
      'First lit in 1863 at the north-eastern tip of Mallorca, on a cliff some 200 metres above the sea. For decades the keepers could reach it only by boat or by a mule track.\n\nThe road that winds along the peninsula’s ridge, built in the 1920s and 1930s by the engineer Antonio Parietti, is now one of the most famous drives in the Mediterranean.',
    keepers:
      'Before the road, keepers’ families lived as if on an island, depending on supply boats that could not land in a northerly gale.',
    wreckLore:
      'The cape faces the Gulf of Lion, where the tramontana and mistral can raise a heavy sea in a few hours.',
  },
  {
    id: 'capo-spartivento',
    name: 'Capo Spartivento Lighthouse',
    place: 'Chia, Domus de Maria, Sardinia, Italy',
    lat: 38.8789,
    lon: 8.8442,
    built: 1866,
    character: 'Fl (3) W 15s',
    story:
      'Capo Spartivento, “the cape that divides the wind”, is the southern tip of Sardinia. Its nineteenth-century lighthouse stands on a granite headland above the beaches of Chia.\n\nThe keeper’s house has been converted into a guesthouse, one of several Italian lighthouses given new life after automation.',
    wreckLore:
      'Ships between Gibraltar and the central Mediterranean round this cape; the mistral from the north-west can make the passage rough.',
  },
  {
    id: 'capo-murro-di-porco',
    name: 'Capo Murro di Porco Lighthouse',
    place: 'Maddalena peninsula, Syracuse, Sicily, Italy',
    lat: 37.0016,
    lon: 15.3343,
    built: '19th century',
    character: 'Fl W 5s',
    story:
      'A white tower at the tip of the Maddalena peninsula, which closes the Great Harbour of Syracuse on the south. Its odd name means “pig’s snout cape”.\n\nThe harbour it guards was the scene of the great sea battles of 413 BC, when the Syracusans destroyed the Athenian fleet. The waters around the cape are now a marine reserve.',
    wreckLore:
      'The Ionian coast of Sicily has been sailed for three thousand years, and its seabed holds wrecks from Greek, Roman and Byzantine times.',
  },
  {
    id: 'ponta-do-arnel',
    name: 'Ponta do Arnel Lighthouse',
    place: 'Nordeste, São Miguel, Azores, Portugal',
    lat: 37.825,
    lon: -25.1356,
    built: 1876,
    character: 'Fl (2) W 10s',
    story:
      'First lit in 1876, Ponta do Arnel is the oldest lighthouse in the Azores. It sits on a ledge at the foot of a high cliff at the eastern end of São Miguel, reached by a road so steep that visitors usually walk down.\n\nFor ships coming from Europe, it is the first light of the archipelago.',
    wreckLore:
      'The Azores lie in the middle of the North Atlantic, a crossroads for sailing ships, whalers and transatlantic yachts. Their steep, harbourless coasts caught many ships in winter gales.',
  },

  // --- Atlantic Europe ------------------------------------------------------
  {
    id: 'ar-men',
    name: 'Phare d’Ar-Men',
    place: 'Chaussée de Sein, off the Île de Sein, Brittany, France',
    lat: 48.0547,
    lon: -4.9972,
    built: 1881,
    heightM: 37,
    character: 'Fl (3) W 20s',
    wreckLore:
      'The Chaussée de Sein wrecked ships for centuries; the islanders of Sein were famous both as rescuers and, in older tales, as wreckers.',
    story: 'Ar-Men stands on a narrow rock at the seaward end of the Chaussée de Sein, a chain of reefs running about 15 miles out into the Atlantic from the Île de Sein, at the meeting of the ocean swell and the strong tides of the Iroise. The rock is only about 7.5 by 15 metres, and the waves break over it almost all the time.\n\nBuilding it took fourteen years, from 1867 to 1881. In the first season the workers, mostly fishermen from Sein, could land only seven times, for a total of about eight hours’ work. They drilled holes for iron bolts while lashed to the rock with ropes, with a lookout to warn of every big wave, and cork belts to keep them afloat when they were swept off.\n\nLittle by little the base rose, its stones bolted to the rock and to each other. The tower was finished in 1881 and lit that year. It is still one of the most famous of the Breton “hells”, the offshore towers whose keepers had no way off until the weather allowed.',
    keepers: 'Keepers called it “l’Enfer des enfers”, the hell of hells. Reliefs were made by a line swung from the tower to a boat that could not come alongside, and in bad winters keepers waited weeks past their time. The light was automated in 1990.',
  },
  {
    id: 'wolf-rock',
    name: 'Wolf Rock Lighthouse',
    place: 'Off Land’s End, Cornwall, England',
    lat: 49.9453,
    lon: -5.8083,
    built: '1 Jan 1870',
    heightM: 41,
    character: 'Fl W 15s',
    story:
      'The rock is said to be named for the howling that air made in a fissure when the sea surged through it. Earlier attempts to mark it with a beacon were swept away. The granite tower, designed by James Walker and finished under James Douglass, took from 1862 to 1869 to build.\n\nIn 1973 Wolf Rock became the first lighthouse in the world fitted with a helipad on top of its lantern.',
    keepers:
      'Before the helipad, keepers came and went by boat and line, and relief could be weeks late. The light was automated in 1988.',
    wreckLore:
      'The rock lies in the main shipping lane between Land’s End and the Isles of Scilly, the first and last English landfall for countless voyages.',
  },
  {
    id: 'longships',
    name: 'Longships Lighthouse',
    place: 'Carn Bras, off Land’s End, Cornwall, England',
    lat: 50.0667,
    lon: -5.7469,
    built: 1875,
    heightM: 35,
    character: 'Iso WR 10s',
    story:
      'A granite tower on Carn Bras, the highest rock of the Longships reef, a mile off Land’s End. A first tower was built in 1795; it stood too low and was often hidden by spray, and the present tower replaced it in 1875.\n\nIts red sector warns ships away from the Runnel Stone and the reefs south of Land’s End.',
    keepers:
      'Keepers on the old tower told of waves breaking right over the lantern. The light was automated in 1988.',
    wreckLore:
      'The waters between Land’s End and Scilly have wrecked ships since records began; the Longships stand right in the way of vessels cutting the corner.',
  },
  {
    id: 'butt-of-lewis',
    name: 'Butt of Lewis Lighthouse',
    place: 'Ness, Isle of Lewis, Outer Hebrides, Scotland',
    lat: 58.5156,
    lon: -6.2617,
    built: 1862,
    heightM: 37,
    character: 'Fl W 20s',
    story:
      'At the northern tip of the Outer Hebrides, the red-brick tower was designed by David Stevenson and first lit in 1862. Unusually for a Scottish lighthouse it was never painted.\n\nThe Butt is one of the windiest places in Britain, and the cliffs below it face the open Atlantic and the passage to the north of Scotland.',
    keepers: 'The light was automated in 1998.',
    wreckLore:
      'Ships taking the northern route round Scotland, between the Atlantic and Scandinavia, pass close by; the tidal streams off the Butt run hard.',
  },

  // --- The Baltic --------------------------------------------------------------
  {
    id: 'kopu',
    name: 'Kõpu Lighthouse',
    place: 'Hiiumaa island, Estonia',
    lat: 58.9161,
    lon: 22.1997,
    built: 1531,
    character: 'Fl (2) W 10s',
    story:
      'Kõpu is one of the oldest lighthouses in the world still in use. The massive square stone tower was completed in 1531, on the highest point of Hiiumaa, at the request of the Hanseatic merchants of Tallinn, to mark the Hiiu shoal for ships bound in and out of the Gulf of Finland.\n\nFor its first centuries a wood fire burned on top; the tower was later raised and given a lantern. Its walls are so thick that it looks more like a fortress than a lighthouse.',
    wreckLore:
      'The Hiiu shoal runs miles out into the Baltic from the island’s western tip. Before Kõpu was built, it was one of the most feared hazards on the Hanseatic trade routes.',
  },
  {
    id: 'bengtskar',
    name: 'Bengtskär Lighthouse',
    place: 'Archipelago Sea, off Hanko, Finland',
    lat: 59.7228,
    lon: 22.5025,
    built: '19 Dec 1906',
    character: 'Fl (3) W 20s',
    heightM: 52,
    story:
      'At 52 metres, Bengtskär is the tallest lighthouse in the Nordic countries. It was built of granite in 1906 on a bare skerry at the mouth of the Gulf of Finland, after a run of wrecks in the outer archipelago.\n\nThe tower and keepers’ quarters form one large building. It is now a museum and guesthouse, reached by boat in summer.',
    keepers:
      'Several keeping families lived in the building together, through winters when the sea froze around the skerry.',
    wreckLore:
      'On 26 July 1941 Soviet troops landed on the skerry to destroy the light, which guided German and Finnish shipping. The Finnish garrison held on, and the Battle of Bengtskär left the building scarred and dozens of men dead.',
  },
  {
    id: 'hogland',
    name: 'Gogland (Hogland) Island Lights',
    place: 'Gogland, Gulf of Finland, Russia',
    lat: 60.05,
    lon: 26.97,
    built: 'Not confirmed',
    story:
      'Gogland, called Hogland in Swedish and Suursaari in Finnish, is a high, wooded island in the middle of the Gulf of Finland, with lighthouses at its northern and southern ends. It lay on the main sea route to St Petersburg.\n\nTwo stations of the Struve Geodetic Arc, the survey that measured the shape of the earth in the nineteenth century, are on the island and are part of a World Heritage Site.',
    wreckLore:
      'On 17 July 1788 the Russian and Swedish fleets fought the Battle of Hogland off the island; neither side won outright, but the battle ended Sweden’s hopes of attacking St Petersburg by sea. The waters around the island are full of Second World War wrecks and mines.',
  },

  // --- Atlantic Canada & the Arctic ------------------------------------------
  {
    id: 'cape-chidley',
    name: 'Cape Chidley',
    place: 'Killiniq Island, Labrador–Nunavut border, Canada',
    lat: 60.38,
    lon: -64.43,
    built: 'Not confirmed',
    story:
      'Cape Chidley is the northern tip of Labrador, at the entrance to Hudson Strait and Ungava Bay. It was named in 1587 by John Davis after his friend John Chidley. Every ship bound into Hudson Bay, from the fur-trade vessels of the Hudson’s Bay Company onward, has had to pass it.\n\nThe cape lies beyond the Torngat Mountains, in some of the most remote country in North America; details of the navigation light on it could not be confirmed and are left out.',
    wreckLore:
      'The strait is choked with ice for much of the year, and its tides are among the largest in the world. Hudson’s Bay Company ships waited here for the ice to open.',
  },
  {
    id: 'resolution-island',
    name: 'Resolution Island',
    place: 'Entrance of Hudson Strait, Nunavut, Canada',
    lat: 61.5,
    lon: -64.9,
    built: 'Not confirmed',
    story:
      'Resolution Island guards the north side of the entrance to Hudson Strait, opposite Cape Chidley. It was named after Thomas Button’s ship Resolution, which passed in 1612 on the search for the Northwest Passage.\n\nIn the Cold War the island had a radar station, and its clean-up became one of the large environmental restorations of the Canadian Arctic. Details of its navigation light could not be confirmed and are left out.',
    wreckLore:
      'Explorers from Frobisher to Hudson and Franklin sailed past these cliffs; the strait’s fog and ice made it a dangerous gate to the Arctic.',
  },
  {
    id: 'st-paul-island',
    name: 'St. Paul Island Lights',
    place: 'Cabot Strait, Nova Scotia, Canada',
    lat: 47.2236,
    lon: -60.1478,
    built: 1839,
    story:
      'St. Paul Island lies in the middle of Cabot Strait, the main entrance to the Gulf of St. Lawrence. Lighthouses were built at both ends of the island in 1839, along with a lifesaving station, because so many ships had been lost on it.\n\nThe island is steep, rocky and often wrapped in fog. Its original lantern was later moved to the mainland for display.',
    keepers:
      'Keepers and lifesaving crews lived on the island year-round, and many shipwrecked crews owed their lives to them.',
    wreckLore:
      'Called the “Graveyard of the Gulf”, St. Paul Island caused hundreds of wrecks in the age of sail. Survivors who reached the shore before the stations were built often died of cold and hunger.',
  },
  {
    id: 'sable-island-west',
    name: 'Sable Island West Light',
    place: 'Sable Island, Nova Scotia, Canada',
    lat: 43.93,
    lon: -60.02,
    built: 1873,
    status: 'Deactivated in July 2004; only red aircraft-warning lights now flash on the station.',
    story:
      'Sable Island is a 40-km crescent of sand far out in the Atlantic, home to wild horses and seals. Lighthouses were built at both ends in 1873. The sea eats away the west end so fast that the west light has had to be moved inland several times.\n\nThe island is now a national park reserve.',
    keepers:
      'Lifesaving crews patrolled the beaches on horseback from 1801, looking for wrecks and survivors.',
    wreckLore:
      'Known as the “Graveyard of the Atlantic”, Sable Island has caused some 350 recorded wrecks. Its shoals and fog lie right across the great-circle route between Europe and New York.',
  },

  // --- United States: Atlantic & Gulf --------------------------------------------
  {
    id: 'fire-island',
    name: 'Fire Island Lighthouse',
    place: 'Fire Island, Long Island, New York, USA',
    lat: 40.6323,
    lon: -73.2187,
    built: 1858,
    heightM: 51,
    character: 'Fl W 7.5s',
    story:
      'For transatlantic passengers, Fire Island Light was the first sight of America and, outbound, the last. The present 51-metre tower was finished in 1858 to replace a shorter one, and was painted in its black and white bands in 1891.\n\nIt was turned off in 1974 and relit in 1986 after local people raised money to save it.',
    wreckLore:
      'In 1850 the barque Elizabeth was wrecked off Fire Island; the writer Margaret Fuller drowned with her husband and child within sight of the beach.',
  },
  {
    id: 'cape-may',
    name: 'Cape May Lighthouse',
    place: 'Cape May Point, New Jersey, USA',
    lat: 38.9331,
    lon: -74.9603,
    built: 1859,
    heightM: 48,
    character: 'Fl W 15s',
    story:
      'At the southern tip of New Jersey, where Delaware Bay meets the Atlantic, the present tower was first lit in 1859. It has 199 steps to the gallery, and on a clear day the Delaware shore is visible across the bay.\n\nIt was built with an inner and outer wall, a design meant to stand up to wind.',
    wreckLore:
      'The shoals at the mouth of Delaware Bay, on the route to Philadelphia, wrecked many ships before the lights and lightships were established.',
  },
  {
    id: 'currituck-beach',
    name: 'Currituck Beach Lighthouse',
    place: 'Corolla, Outer Banks, North Carolina, USA',
    lat: 36.3767,
    lon: -75.8306,
    built: '1 Dec 1875',
    heightM: 49,
    character: 'Fl W 20s',
    story:
      'First lit in 1875, Currituck filled the last dark gap on the Outer Banks between Cape Henry and Bodie Island. It was left as bare red brick, unpainted, so that sailors could tell it from its striped neighbours by day.\n\nThe keepers’ house, a Victorian “stick style” building, was restored by local preservationists.',
    wreckLore:
      'In 1877 and 1878 two disasters on the dark stretch nearby, the USS Huron and the steamer Metropolis, killed nearly 200 people and led to more lifesaving stations on the Outer Banks.',
  },
  {
    id: 'bodie-island',
    name: 'Bodie Island Lighthouse',
    place: 'Nags Head, Outer Banks, North Carolina, USA',
    lat: 35.8183,
    lon: -75.5633,
    built: 1872,
    heightM: 48,
    character: 'Fl (2) W 30s',
    story:
      'The present black-and-white banded tower is the third on the site. The first, of 1847, leaned so badly it was abandoned; the second was blown up by Confederate troops in 1861. The third was first lit in 1872.\n\nIts first-order Fresnel lens was restored and relit in 2013.',
    wreckLore:
      'Bodie Island guards the stretch north of Oregon Inlet, part of the Outer Banks’ Graveyard of the Atlantic.',
  },
  {
    id: 'tybee-island',
    name: 'Tybee Island Light Station',
    place: 'Tybee Island, Georgia, USA',
    lat: 32.0222,
    lon: -80.8456,
    built: 1867,
    heightM: 44,
    character: 'F W',
    story:
      'The first tower on Tybee was built in 1736, under James Oglethorpe in the new colony of Georgia. The present tower’s lower 60 feet date from 1773; Confederate troops burned it in 1862, and the upper part was rebuilt in 1867.\n\nIt marks the entrance to the Savannah River and still shows a steady white light from its first-order Fresnel lens.',
    wreckLore:
      'The bars at the mouth of the Savannah River shift with every storm, and the port’s pilots have guided ships through them since colonial times.',
  },
  {
    id: 'key-west',
    name: 'Key West Lighthouse',
    place: 'Key West, Florida, USA',
    lat: 24.5506,
    lon: -81.8006,
    built: 1848,
    status: 'Decommissioned in 1969; now a museum.',
    story:
      'The first Key West lighthouse, of 1825, was destroyed in the great hurricane of 1846, which killed its keeper’s family members and others who had sheltered in it. The keeper, Barbara Mabrity, survived and kept the new tower, built in 1848, until she was in her eighties.\n\nThe town grew around the light until it stood among houses, and it was switched off in 1969.',
    wreckLore:
      'Key West grew rich on wrecking: salvaging ships cast onto the Florida Reef. For a time in the nineteenth century it was among the wealthiest towns per head in the United States.',
  },
  {
    id: 'loggerhead-key',
    name: 'Dry Tortugas Lighthouse (Loggerhead Key)',
    place: 'Loggerhead Key, Dry Tortugas, Florida, USA',
    lat: 24.6333,
    lon: -82.92,
    built: 1858,
    status: 'Inactive since 2015.',
    heightM: 46,
    story:
      'At the far western end of the Florida Keys, 110 km beyond Key West, the tower on Loggerhead Key was first lit in 1858 to replace a weaker light on nearby Garden Key. Fort Jefferson, the huge unfinished brick fortress where Dr Samuel Mudd was imprisoned after Lincoln’s assassination, is within sight.\n\nThe islands are now a national park, one of the most remote in the United States.',
    wreckLore:
      'The reefs of the Tortugas lie on the route between the Gulf of Mexico and the Florida Strait. Spanish treasure ships and later steamers were lost here; the Tortugas are rich in wrecks from four centuries.',
  },

  // --- United States: Pacific, Alaska & Hawaii -----------------------------------
  {
    id: 'old-point-loma',
    name: 'Old Point Loma Lighthouse',
    place: 'Cabrillo National Monument, San Diego, California, USA',
    lat: 32.6722,
    lon: -117.2408,
    built: '15 Nov 1855',
    status: 'Retired in 1891; a new light lower on the point replaced it.',
    story:
      'One of the first lighthouses on the US Pacific coast, Old Point Loma was lit in 1855 on the high ridge at the entrance to San Diego Bay. At 129 metres above the sea, its light was often hidden by low cloud and fog, and in 1891 it was replaced by a tower near the water.\n\nIt stands within the monument to Juan Rodríguez Cabrillo, who in 1542 led the first European expedition to sail into San Diego Bay.',
    wreckLore:
      'The kelp beds and rocks off Point Loma have caught ships since the Spanish mission era.',
  },
  {
    id: 'alcatraz',
    name: 'Alcatraz Island Lighthouse',
    place: 'Alcatraz Island, San Francisco Bay, California, USA',
    lat: 37.8263,
    lon: -122.4222,
    built: 1909,
    character: 'Fl W 5s',
    story:
      'The first lighthouse on the US West Coast was lit on Alcatraz in 1854. When the military prison was enlarged in 1909, its new cellhouse blocked the old tower’s light, and the present concrete tower replaced it.\n\nThe island later became the federal penitentiary, and its light shone over the cellblocks through the years of Al Capone and the famous 1962 escape.',
    wreckLore:
      'The Golden Gate and the bay inside it are often filled with fog; the bay’s lights and fog signals were among the first on the coast for that reason.',
  },
  {
    id: 'yaquina-head',
    name: 'Yaquina Head Lighthouse',
    place: 'Newport, Oregon, USA',
    lat: 44.6767,
    lon: -124.0794,
    built: '20 Aug 1873',
    heightM: 28,
    character: 'Fl (2) W 20s',
    story:
      'At 28 metres, Yaquina Head is the tallest lighthouse in Oregon. It was first lit in 1873 on a narrow basalt headland formed by an ancient lava flow.\n\nThe tide pools at its foot are a protected natural area, with puffins and harbour seals on the offshore rocks.',
    wreckLore:
      'The Oregon coast offers few harbours of refuge, and its river bars are among the most dangerous in the world.',
  },
  {
    id: 'tillamook-rock',
    name: 'Tillamook Rock Lighthouse',
    place: 'Off Tillamook Head, Oregon, USA',
    lat: 45.9375,
    lon: -124.0186,
    built: '21 Jan 1881',
    status: 'Retired in 1957; later a private columbarium.',
    wreckLore:
      'Just days before the light was first shown, the barque Lupatia was wrecked nearby with the loss of all hands; only the ship’s dog survived.',
    story: 'Tillamook Rock is a basalt sea stack a mile off Tillamook Head on the Oregon coast, rising sheer from deep water in the full force of the Pacific. Building on it took more than 500 days. Before work began, the master mason John Trewavas, sent to survey it, was swept off the rock in 1879 and drowned. Workers were landed by breeches buoy, and blasted away the summit to make a flat platform for the station.\n\nThe light was first lit in January 1881. Winter storms on Tillamook are among the worst on any lighthouse. Waves broke right over the rock, flinging stones, some said to weigh 135 lb or more, through the roof and the lantern glass, more than 100 feet above the sea. A 1934 storm smashed the lantern and the lens, and the station earned the nickname “Terrible Tilly”.\n\nThe light was retired in 1957 and the rock sold. Since 1980 it has been a private columbarium, Eternity at Sea, and is closed to visitors.',
    keepers: 'Tillamook was one of the US Lighthouse Service’s hardest postings. Keepers served stretches of months on the rock, relieved by breeches buoy from a tender. Winter storms flooded the living quarters more than once.',
  },
  {
    id: 'cape-flattery',
    name: 'Cape Flattery Lighthouse',
    place: 'Tatoosh Island, Washington, USA',
    lat: 48.3917,
    lon: -124.7369,
    built: 1857,
    status: 'The 1857 tower has been inactive since 2009; the working light now stands on a skeletal tower beside it.',
    story:
      'The light on Tatoosh Island, off the north-western tip of the contiguous United States, was first lit in 1857 to mark the entrance to the Strait of Juan de Fuca. The island is part of the Makah Nation’s lands.\n\nCaptain James Cook named Cape Flattery in 1778, because the cape had flattered him with hope of a harbour.',
    wreckLore:
      'Every ship bound for Seattle, Tacoma or Vancouver passes Tatoosh. The entrance is often fog-bound and swept by Pacific gales.',
  },
  {
    id: 'eldred-rock',
    name: 'Eldred Rock Lighthouse',
    place: 'Lynn Canal, Alaska, USA',
    lat: 58.9711,
    lon: -135.2214,
    built: 1906,
    character: 'Fl W 6s',
    story:
      'An octagonal lighthouse on a small rock in Lynn Canal, the fjord that led prospectors to Skagway and the Klondike gold fields. First lit in 1906, it was the last of the early Alaskan lighthouses to be built and is the oldest standing in its original form.',
    wreckLore:
      'In February 1898 the steamer Clara Nevada, heading south from Skagway during the gold rush, was lost near Eldred Rock with everyone aboard. The rush to the Klondike sent many overloaded, unsafe ships up this channel.',
  },
  {
    id: 'diamond-head',
    name: 'Diamond Head Lighthouse',
    place: 'Diamond Head, Honolulu, Oahu, Hawaiʻi, USA',
    lat: 21.2553,
    lon: -157.8094,
    built: 1918,
    character: 'Oc (2) WR 10s',
    story:
      'A first light tower stood here from 1899; the present white tower was built in 1917–18 on the seaward slope of Diamond Head crater, marking the approach to Honolulu.\n\nThe keeper’s house is the official residence of a US Coast Guard commander, so the lighthouse is seen from the beach road and the sea rather than visited.',
    wreckLore:
      'Ships coming to Honolulu from the mainland raise Diamond Head first; the reefs along Waikīkī have caught vessels that misjudged the approach.',
  },
  {
    id: 'stannard-rock',
    name: 'Stannard Rock Lighthouse',
    place: 'Lake Superior, about 24 miles from the nearest land, Michigan, USA',
    lat: 47.1836,
    lon: -87.2253,
    built: 1882,
    character: 'Fl W 6s',
    heightM: 31,
    story:
      'Stannard Rock is a reef rising from deep water in the middle of Lake Superior, about 24 miles from the nearest land and some 45 miles from Marquette. It was found in 1835 by Capt. Charles Stannard of the American Fur Company. For decades it was marked only by a daybeacon, and it lay right across the shipping lanes of the iron-ore trade.\n\nBuilding on it was one of the great engineering feats of the Great Lakes. From 1877 a timber crib was floated out and sunk around the reef, then filled with concrete to make a pier above the waves. On it, in 1882, the US Lighthouse Board raised a stone tower of cut blocks, first lit on 4 July 1882. At about 24 miles from shore it is the farthest lighthouse from land in the United States.\n\nWinter ice buries the tower in great frozen sheets, and the lake’s storms raise waves as high as any on the ocean.',
    wreckLore:
      'Before the light, the reef was a menace to ore boats steering between the Keweenaw Peninsula and Marquette, all the more because it lies far from any coast and rises sharply from deep water.',
    keepers:
      'Keepers called it “The Loneliest Place in America”. They served long summer seasons on the pier with no way off, and the station was closed each winter when the lake froze. On 18 June 1961 an explosion in the fuel store killed three of the four men on duty; the survivor was found days later, badly hurt, by a passing crew. The light was automated in 1962 and later converted to solar power.',
    notableKeeper: 'Walter Scobie, the only survivor of the 1961 explosion, who held out for days on the damaged station until he was rescued',
  },
]
