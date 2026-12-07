/**
 * Then vs. Now: a place as it was at the moment the atlas remembers, beside
 * what stands there today. Keyed by reading kind and id ("maritime:suez-canal"),
 * so one entry serves whichever reading opens the place.
 */

export interface ThenVsNow {
  /** The heading over the "then" column, e.g. "1692". */
  thenLabel: string
  then: string
  now: string
}

export const THEN_VS_NOW: Record<string, ThenVsNow> = {
  'pirate:port-royal': {
    thenLabel: '1692',
    then: 'Port Royal sat at the tip of the Palisadoes sand spit and was one of the richest and most crowded English towns in the Americas: some 6,500 people, wharves, warehouses and taverns built on loose sand. On 7 June 1692 an earthquake turned the sand to slurry and about two-thirds of the town slid into the harbour.',
    now: 'A small fishing village at the end of the Palisadoes road, past Kingston’s airport. Fort Charles still stands, now well inland of the old shore. The drowned streets lie a few metres down and are a protected underwater archaeological site.',
  },
  'maritime:suez-canal': {
    thenLabel: '1869',
    then: 'Opened on 17 November 1869 with the French imperial yacht L’Aigle, carrying Empress Eugénie, leading the procession. The canal was about 164 km long and only some 8 m deep, cut largely by hand and then by steam dredgers.',
    now: 'Widened and deepened many times, it is now about 193 km long, with a second parallel channel opened in 2015. Around a tenth of world seaborne trade has passed through it in a normal year. The Ever Given closed it for six days in March 2021, and attacks on Red Sea shipping from late 2023 sent many ships back around the Cape of Good Hope.',
  },
  'maritime:panama-canal': {
    thenLabel: '1914',
    then: 'Opened on 15 August 1914, when the SS Ancon made the first official transit. The locks, 110 ft (33.5 m) wide, set the size of a “Panamax” ship for the next century. The canal and the Canal Zone around it were run by the United States.',
    now: 'Panama took full control at noon on 31 December 1999. Larger locks opened on 26 June 2016 for “Neopanamax” ships up to 366 m long and 49 m wide. Every transit draws fresh water from Gatún Lake, and the drought of 2023 forced limits on how many ships could pass.',
  },
  'maritime:strait-of-malacca': {
    thenLabel: '15th century',
    then: 'The Sultanate of Malacca grew rich by controlling the narrow passage where the monsoon trades of India and China met. Portugal seized the port in 1511, the Dutch took it in 1641, and Britain gained it by treaty in 1824.',
    now: 'One of the busiest shipping lanes on Earth, carrying tens of thousands of ships a year, many of them tankers bound for East Asia. At the Phillip Channel off Singapore the deep-water lane is under 3 km wide. Singapore, at the southern gate, is one of the world’s largest ports.',
  },
  'lighthouse:cape-hatteras': {
    thenLabel: '1870',
    then: 'First lit on 16 December 1870, the tower stood about 1,500 ft (457 m) from the sea on a wide beach of Hatteras Island.',
    now: 'By the 1990s the Atlantic had eaten the beach to within about 120 ft (37 m) of the tower. In the summer of 1999 it was moved 2,900 ft (884 m) inland on rails, and relit that November. It again stands about 1,600 ft from the surf.',
  },
  // Keyed by the reading that actually exists (the lighthouse); the maritime
  // alias below covers a wonder reading of the same name.
  'lighthouse:pharos-alexandria': {
    thenLabel: 'c. 280 BC',
    then: 'Built under the first Ptolemies on the island of Pharos, the tower was perhaps more than 100 m tall, with a fire burning at its summit. It was counted among the Seven Wonders of the World and gave its name to the word for lighthouse in several languages.',
    now: 'Earthquakes ruined it in the Middle Ages, and in 1477 the Mamluk sultan Qaitbay built a fort on the site with its stones. Since 1994 divers have mapped thousands of granite blocks, columns and statues on the seabed just off the fort.',
  },
  'maritime:doggerland': {
    thenLabel: 'c. 8000 BC',
    then: 'A green, low country of rivers, marshes and hills where Mesolithic people hunted deer and wildfowl and fished the lakes. You could have walked from what is now Norfolk to what is now the Netherlands.',
    now: 'The floor of the southern North Sea, mostly 20 to 40 m down. The Dogger Bank, its last high ground, is a sandbank worked by trawlers and now the site of one of the world’s largest offshore wind farms.',
  },
}

// The Pharos has both a wonder and a lighthouse reading.
THEN_VS_NOW['maritime:pharos-alexandria'] = THEN_VS_NOW['lighthouse:pharos-alexandria']

export function thenVsNowFor(kind: string, id: string): ThenVsNow | undefined {
  return THEN_VS_NOW[`${kind}:${id}`]
}
