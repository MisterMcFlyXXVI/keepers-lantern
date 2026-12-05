import { SHIPWRECKS } from './shipwrecks'
import type { PirateSite } from './types'

/** Eighteen havens, battles, treasure sites and sea routes of the pirate ages. */
export const PIRATE_SITES: PirateSite[] = [
  {
    id: 'nassau',
    name: 'Nassau — the Republic of Pirates',
    kind: 'haven',
    era: '1706–1718',
    lat: 25.078,
    lon: -77.343,
    figures: 'Benjamin Hornigold, Edward Teach (Blackbeard), Charles Vane, Jack Rackham, Anne Bonny, Mary Read',
    narrative:
      'After the governor fled in the War of the Spanish Succession, New Providence became a lawless free port. Its shallow harbour could take pirate sloops but not navy frigates. At its height more than a thousand pirates called Nassau home, until Woodes Rogers arrived in 1718 with a royal pardon in one hand and the gallows in the other.',
  },
  {
    id: 'port-royal',
    name: 'Port Royal — 1692 earthquake',
    kind: 'haven',
    era: '1655–1692',
    lat: 17.9375,
    lon: -76.8408,
    figures: 'Henry Morgan, Roche Brasiliano, the buccaneers of Jamaica',
    narrative:
      'Called the “wickedest city on earth”, Port Royal grew rich on buccaneers licensed by Jamaica’s governors to raid Spanish towns. On 7 June 1692 an earthquake liquefied the sand spit the city stood on, and about two-thirds of the town slid into the harbour within minutes. The sunken city is now one of the most important underwater archaeological sites in the Americas.',
  },
  {
    id: 'ocracoke',
    name: 'Ocracoke Inlet — Blackbeard’s last fight',
    kind: 'battle',
    era: '22 Nov 1718',
    lat: 35.115,
    lon: -76.04,
    figures: 'Edward Teach (Blackbeard), Lt. Robert Maynard',
    narrative:
      'Sent by Virginia’s governor, Lt. Maynard caught Blackbeard at anchor in Ocracoke Inlet. After a broadside raked his sloop, Maynard hid his men below decks and drew the pirates aboard. In the hand-to-hand fight that followed, Blackbeard fell with five pistol wounds and some twenty sword cuts. Maynard sailed home with Blackbeard’s head hanging from his bowsprit.',
  },
  {
    id: 'tortuga',
    name: 'Tortuga',
    kind: 'haven',
    era: '1630s–1680s',
    lat: 20.06,
    lon: -72.78,
    figures: 'The Brethren of the Coast, François l’Olonnais, Bertrand d’Ogeron',
    narrative:
      'The rocky island off Hispaniola’s north coast was the first great buccaneer stronghold. Its first buccaneers were French and English cattle hunters who turned to raiding Spanish shipping. French governors later encouraged the buccaneers as an unofficial navy. L’Olonnais, among the cruellest of them all, sailed from here.',
  },
  {
    id: 'ile-sainte-marie',
    name: 'Île Sainte-Marie',
    kind: 'haven',
    era: '1690s–1720s',
    lat: -17.0,
    lon: 49.86,
    figures: 'Adam Baldridge, William Kidd, Thomas Tew, Christopher Condent',
    narrative:
      'Off Madagascar’s east coast, this island was a pirate base on the Indian Ocean routes. The trader Adam Baldridge ran a fortified trading post here that supplied the Red Sea raiders with goods from New York. The bay where Kidd’s Adventure Galley was burned is still known as Pirate Island.',
  },
  {
    id: 'red-flag-fleet',
    name: 'Zheng Yi Sao’s Red Flag Fleet',
    kind: 'haven',
    era: '1807–1810',
    lat: 22.25,
    lon: 113.75,
    figures: 'Zheng Yi Sao (Ching Shih), Cheung Po Tsai',
    narrative:
      'After her husband Zheng Yi died, Zheng Yi Sao took command of the Red Flag Fleet, a confederation of perhaps 1,800 junks and tens of thousands of pirates in the Pearl River Delta. She enforced a strict code and defeated Qing, Portuguese and British forces. In 1810 she negotiated a surrender in which her people kept their plunder, and she retired to run a gambling house. She died at the age of 69.',
  },
  {
    id: 'barataria',
    name: 'Barataria Bay',
    kind: 'haven',
    era: '1810–1814',
    lat: 29.27,
    lon: -89.95,
    figures: 'Jean & Pierre Lafitte',
    narrative:
      'From Grand Terre in the Louisiana bayous, the Lafitte brothers ran a smuggling and privateering empire that sold captured goods in New Orleans. When the British offered Jean Lafitte a commission in 1814, he warned the Americans instead. His men and their guns fought for Andrew Jackson at the Battle of New Orleans.',
  },
  {
    id: 'charleston-blockade',
    name: 'Blockade of Charleston',
    kind: 'battle',
    era: 'May 1718',
    lat: 32.75,
    lon: -79.87,
    figures: 'Blackbeard, Stede Bonnet',
    narrative:
      'For about a week Blackbeard’s squadron sealed off the harbour of Charleston, one of the richest ports in the colonies. He seized ships and hostages and demanded a ransom: not gold, but a chest of medicines.',
  },
  {
    id: 'sack-of-panama',
    name: 'Sack of Panamá',
    kind: 'battle',
    era: 'Jan 1671',
    lat: 9.006,
    lon: -79.485,
    figures: 'Henry Morgan',
    narrative:
      'Morgan led some 1,400 buccaneers across the Isthmus. Half-starved, they routed the Spanish defenders outside the city, which then burned for weeks. Much of the treasure had already been shipped away. Because the raid broke a peace treaty, Morgan was arrested and sent to London, but he came home knighted as Lieutenant Governor of Jamaica.',
  },
  {
    id: 'maracaibo',
    name: 'Raid on Maracaibo',
    kind: 'battle',
    era: '1669',
    lat: 10.65,
    lon: -71.6,
    figures: 'Henry Morgan, Admiral Alonso del Campo',
    narrative:
      'Caught inside Lake Maracaibo by a Spanish squadron blocking the narrow exit, Morgan sent a fireship disguised as a warship among them, with logs dressed as crew. Then he faked a landing to draw the fort’s guns inland and slipped out past it by night with his plunder.',
  },
  {
    id: 'algiers',
    name: 'Algiers — Barbary corsairs',
    kind: 'haven',
    era: '16th–19th century',
    lat: 36.77,
    lon: 3.06,
    figures: 'Hayreddin Barbarossa, Murat Reis, the corsair captains (reis)',
    narrative:
      'Under the Ottoman regency, the corsairs of Algiers raided Mediterranean shipping and coasts as far as Iceland. They took captives for ransom or slavery. Fear of these raids led to the founding of the United States Navy and to the Barbary Wars.',
  },
  {
    id: 'sale',
    name: 'Republic of Salé',
    kind: 'haven',
    era: '1627–1668',
    lat: 34.04,
    lon: -6.8,
    figures: 'Jan Janszoon (Murat Reis the Younger), the Salé Rovers',
    narrative:
      'Moriscos expelled from Spain set up a corsair republic at the mouth of the Bou Regreg. Its “Salé Rovers” sailed far into the Atlantic. The Dutch renegade Jan Janszoon was its first president and grand admiral; in 1631 he raided Baltimore in Ireland and took more than a hundred villagers captive.',
  },
  {
    id: 'pirate-round',
    name: 'The Pirate Round',
    kind: 'route',
    era: '1690s–1720s',
    lat: -17.0,
    lon: 49.86,
    figures: 'Thomas Tew, Henry Every, William Kidd',
    narrative:
      'The Pirate Round was a long route for Atlantic pirates. They sailed from the American colonies round the Cape of Good Hope to Madagascar, then on to the mouth of the Red Sea to prey on Mughal pilgrim and treasure ships. Then they came home rich. Merchants in New York openly supplied the trade.',
    path: [
      [-74.0, 40.7],
      [-55, 30],
      [-25, 10],
      [-15, -20],
      [18.4, -34.5],
      [38, -32],
      [49.86, -17.0],
      [50.5, -8],
      [48, 5],
      [43.4, 12.6],
      [55, 16],
      [70.5, 20.5],
    ],
  },
  {
    id: 'treasure-fleet',
    name: 'Spanish Treasure Fleet route',
    kind: 'route',
    era: '1566–1790',
    lat: 23.15,
    lon: -82.36,
    figures: 'The Flota de Indias and the corsairs who hunted it',
    narrative:
      'Each year, silver from Peru and Mexico gathered at Cartagena, Portobelo and Veracruz, joined into convoy at Havana and ran the Florida Straits on the Gulf Stream. The fleet then crossed via the Azores to Seville. It was the richest prize on the seas and the lure for generations of buccaneers and privateers.',
    path: [
      [-96.13, 19.2],
      [-88, 22],
      [-82.36, 23.15],
      [-80.0, 25.0],
      [-79.0, 28.5],
      [-72, 34],
      [-50, 37],
      [-27.2, 38.6],
      [-12, 37],
      [-6.35, 36.78],
    ],
  },
  {
    id: 'cape-lopez',
    name: 'Battle of Cape Lopez',
    kind: 'battle',
    era: '10 Feb 1722',
    lat: -0.63,
    lon: 8.7,
    figures: 'Bartholomew Roberts (Black Bart), Capt. Chaloner Ogle of HMS Swallow',
    narrative:
      'The most successful pirate of the golden age, with some 400 ships taken, Roberts was killed by grapeshot early in the action against HMS Swallow. His crew threw his body overboard in his finery, as he had asked. The mass trial of his men at Cape Coast Castle helped end the golden age of piracy.',
  },
  {
    id: 'ganj-i-sawai',
    name: 'Capture of the Ganj-i-Sawai',
    kind: 'treasure',
    era: 'Sep 1695',
    lat: 20.0,
    lon: 70.5,
    figures: 'Henry Every',
    narrative:
      'Every’s Fancy and her consorts took the Mughal emperor’s great treasure ship as she returned from Mocha to Surat. The haul made his crew among the richest pirates in history. The violence of the attack provoked Aurangzeb and threatened the East India Company’s trade, and the first worldwide manhunt followed. Every himself vanished.',
  },
  {
    id: 'negril',
    name: 'Capture of Calico Jack, Anne Bonny & Mary Read',
    kind: 'battle',
    era: 'Oct 1720',
    lat: 18.27,
    lon: -78.35,
    figures: 'Jack Rackham, Anne Bonny, Mary Read, Capt. Jonathan Barnet',
    narrative:
      'Pirate hunter Jonathan Barnet surprised Rackham’s sloop off Negril Point while the crew were drinking. Accounts say only Bonny and Read stood and fought. Rackham was hanged at Port Royal. Both women avoided execution by declaring they were pregnant; Read died in prison.',
  },
  {
    id: 'gardiners-island',
    name: 'Captain Kidd’s buried treasure',
    kind: 'treasure',
    era: '1699',
    lat: 41.09,
    lon: -72.1,
    figures: 'William Kidd, John Gardiner',
    narrative:
      'Sailing home to clear his name, Kidd buried a cache of gold, silver and jewels on Gardiners Island off Long Island, with the owner’s permission. It is the only confirmed buried pirate treasure. Lord Bellomont seized it as evidence for Kidd’s trial, which only fed the legend of treasure still hidden elsewhere.',
  },
]

export const PIRATE_WRECK_IDS = new Set(SHIPWRECKS.filter((w) => w.isPirate).map((w) => w.id))
