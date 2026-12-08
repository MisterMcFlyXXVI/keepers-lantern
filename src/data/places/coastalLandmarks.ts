import type { OsmFeature } from '../../lib/overpass'
import type { Model3D } from '../types'

/**
 * Bundled coastal forts, sea batteries, naval dockyards and canals: drawn on
 * the globe the moment the Coastal Landmarks & Forts layer is switched on, at
 * any zoom, with no network request. OpenStreetMap's own landmarks are added
 * around them once the reader zooms in close.
 *
 * Positions are rounded to about 100 m. Each entry's Wikipedia article is
 * named so the reading can fetch its history.
 */

type Kind = 'fort' | 'castle' | 'dockyard' | 'locks' | 'canal' | 'battery' | 'harbour'

/** [id, name, kind, lat, lon, built, Wikipedia title, one line] */
type Row = [string, string, Kind, number, number, string, string, string]

const ROWS: Row[] = [
  // North America
  ['fort-sumter', 'Fort Sumter', 'fort', 32.7523, -79.8747, '1829', 'Fort Sumter', 'Sea fort in Charleston Harbor where the first shots of the American Civil War were fired in 1861.'],
  ['fort-mchenry', 'Fort McHenry', 'fort', 39.2633, -76.5797, '1798', 'Fort McHenry', 'Star fort guarding Baltimore; its 1814 bombardment inspired “The Star-Spangled Banner”.'],
  ['castillo-san-marcos', 'Castillo de San Marcos', 'fort', 29.8979, -81.3113, '1672', 'Castillo de San Marcos', 'Spanish coquina-stone bastion fort guarding St. Augustine, Florida.'],
  ['fort-jefferson', 'Fort Jefferson, Dry Tortugas', 'fort', 24.6285, -82.8732, '1846', 'Fort Jefferson (Florida)', 'Vast brick coastal fort on Garden Key, guarding the Straits of Florida.'],
  ['fort-pulaski', 'Fort Pulaski', 'fort', 32.0272, -80.8906, '1829', 'Fort Pulaski National Monument', 'Masonry fort on Cockspur Island whose walls fell to rifled cannon in 1862.'],
  ['fort-ticonderoga', 'Fort Ticonderoga', 'fort', 43.8414, -73.3876, '1755', 'Fort Ticonderoga', 'Star fort commanding the narrows of Lake Champlain; a lakeside rather than a sea fort.'],
  ['fort-point', 'Fort Point, San Francisco', 'fort', 37.8106, -122.4771, '1853', 'Fort Point, San Francisco', 'Brick casemate fort beneath the southern end of the Golden Gate Bridge.'],
  ['fort-adams', 'Fort Adams', 'fort', 41.4776, -71.3389, '1824', 'Fort Adams', 'Large coastal fort at the mouth of Newport Harbor, Rhode Island.'],
  ['fort-monroe', 'Fort Monroe', 'fort', 37.0035, -76.307, '1819', 'Fort Monroe', 'Moated stone fort at Old Point Comfort guarding Hampton Roads.'],
  ['fort-moultrie', 'Fort Moultrie', 'fort', 32.7597, -79.8576, '1809', 'Fort Moultrie', 'Sullivan’s Island fort whose palmetto-log forerunner repulsed the Royal Navy in 1776.'],
  ['fort-clinch', 'Fort Clinch', 'fort', 30.7008, -81.4392, '1847', 'Fort Clinch', 'Brick fort guarding Cumberland Sound and the St. Marys River entrance.'],
  ['fort-morgan', 'Fort Morgan', 'fort', 30.2276, -88.0233, '1819', 'Fort Morgan (Alabama)', 'Star fort at the mouth of Mobile Bay, scene of the 1864 battle.'],
  ['fort-gaines', 'Fort Gaines', 'fort', 30.2482, -88.0753, '1821', 'Fort Gaines', 'Fort on Dauphin Island, opposite Fort Morgan across the Mobile Bay channel.'],
  ['fort-warren', 'Fort Warren', 'fort', 42.3197, -70.9283, '1833', 'Fort Warren (Massachusetts)', 'Granite fort on Georges Island guarding Boston Harbor.'],
  ['el-morro-san-juan', 'Castillo San Felipe del Morro', 'fort', 18.471, -66.124, '1539', 'Castillo San Felipe del Morro', 'Spanish citadel on the headland guarding the entrance to San Juan Bay.'],
  ['fort-stevens', 'Fort Stevens', 'fort', 46.2045, -123.9625, '1863', 'Fort Stevens (Oregon)', 'Coastal battery at the mouth of the Columbia River, shelled by a Japanese submarine in 1942.'],
  ['fort-ross', 'Fort Ross', 'fort', 38.5145, -123.2437, '1812', 'Fort Ross, California', 'Russian-American Company stockade on the Sonoma coast.'],
  ['fort-zachary-taylor', 'Fort Zachary Taylor', 'fort', 24.5458, -81.8108, '1845', 'Fort Zachary Taylor', 'Brick fort at Key West guarding the Straits of Florida.'],
  ['fort-mackinac', 'Fort Mackinac', 'fort', 45.8516, -84.617, '1780', 'Fort Mackinac', 'British-built fort on Mackinac Island above the Straits of Mackinac.'],
  ['boston-navy-yard', 'Boston Navy Yard', 'dockyard', 42.3726, -71.0556, '1800', 'Boston Navy Yard', 'Charlestown naval shipyard, home berth of USS Constitution.'],
  ['louisbourg', 'Fortress of Louisbourg', 'fort', 45.8916, -59.9858, '1713', 'Fortress of Louisbourg', 'French fortified town on Cape Breton Island, besieged in 1745 and 1758.'],
  ['halifax-citadel', 'Citadel Hill, Halifax', 'fort', 44.6476, -63.5806, '1856', 'Halifax Citadel National Historic Site', 'Star-shaped citadel above Halifax Harbour; the present fort is the fourth on the hill.'],
  ['quebec-citadel', 'Citadelle of Quebec', 'fort', 46.8079, -71.2075, '1820', 'Citadelle of Quebec', 'Star fort on Cap Diamant commanding the St. Lawrence.'],
  ['signal-hill', 'Signal Hill, St. John’s', 'battery', 47.5701, -52.6818, '1762', 'Signal Hill, St. John\'s', 'Harbour-mouth headland of batteries, where Marconi received the first transatlantic radio signal in 1901.'],
  ['soo-locks', 'Soo Locks', 'locks', 46.504, -84.353, '1855', 'Soo Locks', 'Locks lifting ships between Lake Superior and Lake Huron on the St. Marys River.'],
  // Caribbean & Latin America
  ['san-felipe-barajas', 'Castillo San Felipe de Barajas', 'fort', 10.4227, -75.5394, '1657', 'Castillo San Felipe de Barajas', 'Spanish fortress above Cartagena de Indias, which withstood Vernon’s siege of 1741.'],
  ['morro-havana', 'Morro Castle, Havana', 'fort', 23.15, -82.3567, '1589', 'Morro Castle (Havana)', 'Castillo de los Tres Reyes del Morro, guarding the entrance to Havana Bay.'],
  ['brimstone-hill', 'Brimstone Hill Fortress', 'fort', 17.3473, -62.8376, '1690', 'Brimstone Hill Fortress National Park', 'British hilltop fortress on St Kitts, the “Gibraltar of the West Indies”.'],
  ['fort-san-lorenzo', 'Fort San Lorenzo', 'fort', 9.3241, -79.9988, '1597', 'Fort San Lorenzo', 'Spanish fort at the mouth of the Chagres River, sacked by Henry Morgan in 1671.'],
  ['nelsons-dockyard', 'Nelson’s Dockyard', 'dockyard', 17.0066, -61.762, '1745', 'Nelson\'s Dockyard', 'Georgian Royal Navy dockyard in English Harbour, Antigua.'],
  ['miraflores-locks', 'Panama Canal Miraflores Locks', 'locks', 8.9969, -79.5916, '1914', 'Miraflores Locks', 'Two-step locks on the Pacific side of the Panama Canal.'],
  ['san-juan-de-ulua', 'San Juan de Ulúa', 'fort', 19.2094, -96.1336, '1565', 'San Juan de Ulúa', 'Island fortress guarding Veracruz, the last Spanish stronghold in Mexico.'],
  ['real-felipe', 'Real Felipe Fortress', 'fort', -12.06, -77.1494, '1774', 'Real Felipe Fortress', 'Pentagonal Spanish fortress guarding the port of Callao, Peru.'],
  ['fort-copacabana', 'Fort Copacabana', 'fort', -22.9866, -43.1874, '1914', 'Fort Copacabana', 'Coastal artillery fort at the end of Copacabana beach, Rio de Janeiro.'],
  // Britain & Ireland
  ['portsmouth-dockyard', 'Portsmouth Historic Dockyard', 'dockyard', 50.8014, -1.1086, '1495', 'Portsmouth Historic Dockyard', 'Royal dockyard holding HMS Victory, HMS Warrior and the Mary Rose.'],
  ['chatham-dockyard', 'Chatham Historic Dockyard', 'dockyard', 51.3956, 0.5276, '1567', 'Chatham Dockyard', 'Royal Navy dockyard on the Medway, raided by the Dutch in 1667.'],
  ['dover-castle', 'Dover Castle', 'castle', 51.1295, 1.3216, '1180s', 'Dover Castle', 'Medieval fortress above the white cliffs, with Second World War tunnels beneath.'],
  ['pendennis-castle', 'Pendennis Castle', 'castle', 50.1474, -5.0475, '1540', 'Pendennis Castle', 'Henrician artillery fort guarding Falmouth and the Carrick Roads.'],
  ['st-mawes-castle', 'St Mawes Castle', 'castle', 50.1557, -5.0141, '1540', 'St Mawes Castle', 'Clover-leaf artillery fort facing Pendennis across the Carrick Roads.'],
  ['deal-castle', 'Deal Castle', 'castle', 51.2196, 1.404, '1540', 'Deal Castle', 'Tudor-rose artillery fort guarding the anchorage of the Downs.'],
  ['southsea-castle', 'Southsea Castle', 'castle', 50.7781, -1.0888, '1544', 'Southsea Castle', 'Henry VIII’s fort, from which he watched the Mary Rose sink in 1545.'],
  ['spitbank-fort', 'Spitbank Fort', 'fort', 50.77, -1.0983, '1878', 'Spitbank Fort', 'One of the round Victorian “Palmerston forts” standing in the Solent.'],
  ['tilbury-fort', 'Tilbury Fort', 'fort', 51.4627, 0.3713, '1682', 'Tilbury Fort', 'Bastioned fort guarding the Thames below London.'],
  ['plymouth-citadel', 'Royal Citadel, Plymouth', 'fort', 50.364, -4.1365, '1665', 'Royal Citadel, Plymouth', 'Bastioned citadel on Plymouth Hoe, still garrisoned.'],
  ['caernarfon-castle', 'Caernarfon Castle', 'castle', 53.1393, -4.2769, '1283', 'Caernarfon Castle', 'Edward I’s castle on the Menai Strait, supplied by sea.'],
  ['dunnottar-castle', 'Dunnottar Castle', 'castle', 56.9459, -2.197, '15th c.', 'Dunnottar Castle', 'Clifftop ruin where the Honours of Scotland were hidden in 1651–52.'],
  ['spike-island', 'Spike Island, Fort Mitchel', 'fort', 51.8347, -8.2856, '1804', 'Spike Island, County Cork', 'Star fort in Cork Harbour, later a convict depot.'],
  // Northern Europe
  ['kronborg', 'Kronborg Castle', 'castle', 56.039, 12.6211, '1585', 'Kronborg', 'Renaissance castle at Helsingør that levied the Sound Dues; Hamlet’s Elsinore.'],
  ['kastellet', 'Kastellet, Copenhagen', 'fort', 55.6918, 12.5955, '1664', 'Kastellet, Copenhagen', 'Star-shaped citadel at the harbour entrance of Copenhagen.'],
  ['suomenlinna', 'Suomenlinna', 'fort', 60.1454, 24.9881, '1748', 'Suomenlinna', 'Sea fortress on islands guarding Helsinki.'],
  ['vaxholm', 'Vaxholm Fortress', 'fort', 59.4026, 18.3586, '1548', 'Vaxholm Fortress', 'Island fortress on the sea approach to Stockholm.'],
  ['akershus', 'Akershus Fortress', 'castle', 59.9071, 10.7364, '1299', 'Akershus Fortress', 'Medieval castle and fortress on the Oslofjord waterfront.'],
  ['bergenhus', 'Bergenhus Fortress', 'castle', 60.3996, 5.3171, '1240s', 'Bergenhus Fortress', 'Fortress at the entrance to Bergen’s harbour, with Haakon’s Hall.'],
  ['fort-alexander', 'Fort Alexander, Kronstadt', 'fort', 59.9947, 29.7206, '1845', 'Fort Alexander (Kronstadt)', 'Oval sea fort guarding the approach to Kronstadt and St Petersburg.'],
  ['pampus', 'Fort Pampus', 'fort', 52.3633, 5.0718, '1895', 'Pampus', 'Island fort in the IJmeer, part of the Defence Line of Amsterdam.'],
  ['kiel-canal', 'Kiel Canal, Holtenau Locks', 'canal', 54.3638, 10.1418, '1895', 'Kiel Canal', 'The Kiel Canal’s Baltic entrance locks; the canal links the North Sea to the Baltic.'],
  // France, Iberia & the Mediterranean
  ['fort-boyard', 'Fort Boyard', 'fort', 45.9997, -1.214, '1857', 'Fort Boyard', 'Oval sea fort between Île d’Aix and Île d’Oléron.'],
  ['fort-national', 'Fort National, Saint-Malo', 'fort', 48.6531, -2.0244, '1689', 'Fort National', 'Vauban tidal fort reached on foot at low water from Saint-Malo.'],
  ['chateau-d-if', 'Château d’If', 'fort', 43.2799, 5.3253, '1531', 'Château d\'If', 'Island fortress and prison off Marseille, setting of The Count of Monte Cristo.'],
  ['fort-saint-jean', 'Fort Saint-Jean, Marseille', 'fort', 43.2954, 5.3606, '1660s', 'Fort Saint-Jean (Marseille)', 'Fort at the mouth of Marseille’s Old Port.'],
  ['belem-tower', 'Belém Tower', 'fort', 38.6916, -9.216, '1519', 'Belém Tower', 'Manueline bastion on the Tagus, starting point of the Portuguese voyages of discovery.'],
  ['san-sebastian-cadiz', 'Castillo de San Sebastián, Cádiz', 'fort', 36.5287, -6.3115, '1706', 'Castle of San Sebastián (Cádiz)', 'Fort on a tidal islet off Cádiz.'],
  ['gibraltar-tunnels', 'Great Siege Tunnels, Gibraltar', 'battery', 36.1438, -5.344, '1782', 'Great Siege Tunnels', 'Gun galleries hewn into the Rock during the Great Siege of 1779–83.'],
  ['valletta-grand-harbour', 'Grand Harbour & Fort St Angelo, Valletta', 'harbour', 35.8925, 14.5188, '1530s', 'Fort St. Angelo', 'Knights’ fortress on Birgu guarding Malta’s Grand Harbour, held through the Great Siege of 1565.'],
  ['castel-dell-ovo', 'Castel dell’Ovo', 'castle', 40.8283, 14.2477, '12th c.', 'Castel dell\'Ovo', 'Seafront castle on the islet of Megaride in the Bay of Naples.'],
  ['venetian-arsenal', 'Venetian Arsenal', 'dockyard', 45.435, 12.35, '1104', 'Venetian Arsenal', 'The Republic of Venice’s state shipyard, once able to build a galley a day.'],
  ['dubrovnik-lovrijenac', 'Fort Lovrijenac, Dubrovnik', 'fort', 42.6411, 18.1042, '11th c.', 'Lovrijenac', 'Sea-cliff fortress outside Dubrovnik’s western walls.'],
  ['bourtzi', 'Bourtzi, Nafplio', 'fort', 37.5703, 22.792, '1473', 'Bourtzi (Nafplio)', 'Venetian water castle on an islet in Nafplio harbour.'],
  ['rhodes-st-nicholas', 'Fort of St Nicholas, Rhodes', 'fort', 36.4479, 28.2283, '1464', 'Fort of St. Nicholas (Rhodes)', 'Knights Hospitaller fort on the mole of Mandraki harbour.'],
  ['corinth-canal', 'Corinth Canal', 'canal', 37.9355, 22.986, '1893', 'Corinth Canal', 'Canal cut through the Isthmus of Corinth between the Gulf of Corinth and the Saronic Gulf.'],
  ['kyrenia-castle', 'Kyrenia Castle', 'castle', 35.3416, 33.3214, '16th c.', 'Kyrenia Castle', 'Harbour castle in northern Cyprus, home of the Kyrenia ship museum.'],
  ['rumelihisari', 'Rumelihisarı', 'fort', 41.0847, 29.0567, '1452', 'Rumelihisarı', 'Ottoman fortress at the narrowest point of the Bosphorus, built before the siege of Constantinople.'],
  ['qaitbay', 'Citadel of Qaitbay', 'fort', 31.214, 29.8856, '1477', 'Citadel of Qaitbay', 'Mamluk fort in Alexandria, built on the site of the Pharos lighthouse.'],
  ['suez-canal', 'Suez Canal, Port Said', 'canal', 31.2653, 32.3019, '1869', 'Suez Canal', 'The northern entrance of the sea-level canal joining the Mediterranean and the Red Sea.'],
  // Africa, Arabia & Asia
  ['elmina-castle', 'Elmina Castle', 'castle', 5.0827, -1.3486, '1482', 'Elmina Castle', 'Portuguese trading castle on the Gold Coast, later a centre of the Atlantic slave trade.'],
  ['cape-coast-castle', 'Cape Coast Castle', 'castle', 5.1032, -1.2414, '1653', 'Cape Coast Castle', 'Coastal fort on the Gold Coast, now a museum of the slave trade.'],
  ['castle-of-good-hope', 'Castle of Good Hope', 'castle', -33.9258, 18.4276, '1666', 'Castle of Good Hope', 'Pentagonal Dutch East India Company fort in Cape Town.'],
  ['fort-jesus', 'Fort Jesus, Mombasa', 'fort', -4.0627, 39.6797, '1593', 'Fort Jesus', 'Portuguese fort guarding Mombasa’s old harbour.'],
  ['sao-sebastiao-mozambique', 'Fort São Sebastião, Mozambique Island', 'fort', -15.0303, 40.7372, '1558', 'Fort São Sebastião', 'Portuguese fortress at the tip of Mozambique Island.'],
  ['al-jalali', 'Al Jalali Fort, Muscat', 'fort', 23.6152, 58.598, '1580s', 'Al Jalali Fort', 'Portuguese-built fort on the rocks guarding Muscat harbour.'],
  ['hormuz-fort', 'Portuguese Fort, Hormuz', 'fort', 27.1027, 56.4598, '1507', 'Portuguese Castle (Hormuz)', 'Fortress of Our Lady of the Conception on Hormuz Island, at the mouth of the Gulf.'],
  ['qalat-al-bahrain', 'Qal’at al-Bahrain', 'fort', 26.2335, 50.5206, '16th c.', 'Qal\'at al-Bahrain', 'Portuguese fort on an ancient harbour mound in Bahrain.'],
  ['fort-aguada', 'Fort Aguada', 'fort', 15.4925, 73.7735, '1612', 'Fort Aguada', 'Portuguese fort and lighthouse at the mouth of the Mandovi, Goa.'],
  ['fort-st-george', 'Fort St. George, Chennai', 'fort', 13.0797, 80.287, '1644', 'Fort St. George, India', 'The East India Company’s first fortress in India.'],
  ['galle-fort', 'Galle Fort', 'fort', 6.0269, 80.2168, '1588', 'Galle Fort', 'Portuguese-founded, Dutch-built fortified town on Sri Lanka’s south coast.'],
  ['fort-cornwallis', 'Fort Cornwallis, Penang', 'fort', 5.4206, 100.344, '1786', 'Fort Cornwallis', 'Star fort where Francis Light landed to found George Town.'],
  ['a-famosa', 'A Famosa, Malacca', 'fort', 2.1915, 102.249, '1511', 'A Famosa', 'Gate of the Portuguese fortress of Malacca, guarding the Strait.'],
  ['fort-santiago', 'Fort Santiago, Manila', 'fort', 14.5953, 120.969, '1571', 'Fort Santiago', 'Spanish citadel of Intramuros at the mouth of the Pasig River.'],
  ['fort-zeelandia', 'Fort Zeelandia, Anping', 'fort', 23.0016, 120.1606, '1624', 'Fort Zeelandia (Taiwan)', 'Dutch East India Company fort in Tainan, taken by Koxinga in 1662.'],
  ['fort-denison', 'Fort Denison, Sydney', 'fort', -33.855, 151.2257, '1857', 'Fort Denison', 'Martello-towered fort on Pinchgut Island in Sydney Harbour.'],
]

const TAGS: Record<Kind, (r: Row) => Record<string, string>> = {
  fort: () => ({ historic: 'fort' }),
  castle: () => ({ historic: 'castle' }),
  battery: () => ({ historic: 'fort', 'kl:subtitle': 'Coastal battery' }),
  dockyard: () => ({ harbour: 'yes', 'kl:subtitle': 'Historic naval dockyard' }),
  harbour: () => ({ harbour: 'yes', historic: 'fort', 'kl:subtitle': 'Fortified harbour' }),
  locks: () => ({ lock: 'yes', 'kl:subtitle': 'Canal locks' }),
  canal: () => ({ waterway: 'canal', 'kl:subtitle': 'Ship canal' }),
}

/** The bundled landmarks, in the same shape as OpenStreetMap's, ids prefixed `kl/`. */
export const COASTAL_LANDMARKS: OsmFeature[] = ROWS.map((r) => {
  const [id, name, kind, lat, lon, built, wiki, line] = r
  return {
    id: `kl/${id}`,
    lat,
    lon,
    name,
    tags: { name, start_date: built, wikipedia: `en:${wiki}`, description: line, 'kl:bundled': 'yes', ...TAGS[kind](r) },
  }
})

/** Verified 3D scans of bundled landmarks, keyed by the landmark's id (`kl/...`). */
const COASTAL_MODELS: Record<string, Model3D> = {
  'kl/castillo-san-marcos': {
    title: 'Castillo de San Marcos — Historic Seawall Laser Scan',
    source: 'University of South Florida Libraries / NPS',
    modelId: 'e67449687ab64abe95649894d39d8bad',
    viewerUrl: 'https://sketchfab.com/3d-models/castillo-de-san-marcos-historic-seawall-e67449687ab64abe95649894d39d8bad',
    kind: 'scan',
  },
}

/** The curated 3D scan for a bundled coastal landmark, if it has one. */
export function coastalModel3d(id: string): Model3D | undefined {
  return COASTAL_MODELS[id]
}
