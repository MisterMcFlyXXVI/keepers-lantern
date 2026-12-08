import type { Feature, MultiPolygon } from 'geojson'

/**
 * Colonial North America, 1700–1783: the colonies, provinces and imperial
 * holdings that the world-scale borders (historical-basemaps) fold into a single
 * "British Empire" or "France" polygon. Laid over the Historic Borders snapshot
 * for 1700, 1715, 1763 and 1783: the overlay's territories replace whatever the
 * base map drew beneath them, then the borders worker clips them to the coast.
 *
 * Outlines are generalised to the scale of a province: charter lines, rivers and
 * the 1763 Proclamation Line followed through a few dozen points. Neighbouring
 * colonies share their vertices, so the provinces meet without gaps. Interior
 * claims (Rupert's Land, Louisiana, the Pays d'en Haut) are drawn as approximate,
 * dotted frontiers.
 */

export type ColonialEra = 1715 | 1763 | 1783

export type ColonialSovereign = 'britain' | 'france' | 'spain' | 'usa' | 'vermont'

/** Plain names for the sovereigns; the base map's own name is used instead where it has one. */
export const SOVEREIGN_NAME: Record<ColonialSovereign, string> = {
  britain: 'Kingdom of Great Britain',
  france: 'Kingdom of France',
  spain: 'Spanish Empire',
  usa: 'United States',
  vermont: 'Vermont Republic',
}

/** How each sovereign is recognised among the base map's own owners. */
export const SOVEREIGN_MATCH: Record<ColonialSovereign, RegExp> = {
  britain: /brit|england|english|united kingdom|great britain/i,
  france: /france|french/i,
  spain: /spain|spanish|castile/i,
  usa: /united states/i,
  vermont: /vermont/i,
}

export interface ColonialTransition {
  year: string
  text: string
}

export interface Colony {
  id: string
  /** The short name used in lists ("Virginia"). */
  short: string
  /** When and by what charter or act it began. */
  charter: string
  transitions: ColonialTransition[]
}

/** One drawn territory in one era. */
export interface ColonialShape {
  colony: string
  era: ColonialEra
  name: string
  sovereign: ColonialSovereign
  /** An approximate claim or sphere, drawn as a dotted frontier. */
  fluid?: boolean
  rings: [number, number][][]
}

// --- Shared vertices ([lon, lat]) -------------------------------------------------------------

type P = [number, number]
// The 45th parallel and the highlands of Maine and Quebec.
const LAKE_CHAMPLAIN_N: P = [-73.35, 45.0]
const CT_RIVER_45: P = [-71.5, 45.0]
const NH_ME_N: P = [-71.08, 45.3]
const HIGHLANDS: P = [-70.0, 46.0]
const ST_JOHN: P = [-69.2, 47.45]
const MADAWASKA: P = [-67.8, 47.9]
const CHALEUR: P = [-66.5, 48.0]
const ST_LAWRENCE_45: P = [-74.6, 45.0]
const THOUSAND_ISLANDS: P = [-75.0, 44.6]
const OSWEGO: P = [-76.3, 43.6]
const NIAGARA: P = [-79.0, 43.25]
const NY_ERIE: P = [-79.76, 42.27]
const NY_SW: P = [-79.76, 42.0]
const PA_NW: P = [-80.52, 42.0]
const PA_ERIE: P = [-80.52, 42.27]
const PA_SW: P = [-80.52, 39.72]
// New England.
const PISCATAQUA: P = [-70.7, 43.08]
const MA_NH_COAST: P = [-70.82, 42.87]
const MA_NH_1: P = [-71.3, 42.7]
const MA_NH_CT: P = [-72.46, 42.73]
const MA_NY_N: P = [-73.26, 42.75]
const MA_CT_NY: P = [-73.48, 42.05]
const CT_RI_MA: P = [-71.8, 42.0]
const RI_MA_E: P = [-71.38, 42.02]
const RI_COAST_E: P = [-71.12, 41.5]
const CT_RI_COAST: P = [-71.86, 41.3]
const CT_NY_COAST: P = [-73.65, 40.98]
const CT_NY_MID: P = [-73.52, 41.65]
const NH_CT_RIVER_MID: P = [-72.4, 43.5]
const NH_CT_RIVER_UP: P = [-72.0, 44.3]
const NH_ME_MID: P = [-70.95, 44.3]
// The Middle Colonies.
const NY_NJ_HUDSON: P = [-73.9, 40.99]
const NY_NJ_DELAWARE: P = [-74.7, 41.36]
const NY_PA_DELAWARE: P = [-75.36, 42.0]
const STATEN: P = [-74.25, 40.5]
const NJ_PA_1: P = [-75.1, 40.8]
const NJ_PA_2: P = [-74.85, 40.4]
const NJ_PA_3: P = [-74.98, 40.05]
const PHILADELPHIA_RIVER: P = [-75.13, 39.88]
const DE_BAY_NJ: P = [-75.55, 39.6]
const PA_DE_ARC: P = [-75.4, 39.83]
const MASON_DIXON_E: P = [-75.79, 39.72]
const DE_MD_S: P = [-75.7, 38.45]
const DE_COAST_S: P = [-75.05, 38.45]
const MD_VA_ES: P = [-75.24, 38.03]
const MD_VA_ES_BAY: P = [-75.6, 38.0]
const FAIRFAX_N: P = [-79.48, 39.72]
const FAIRFAX: P = [-79.48, 39.2]
// The Potomac.
const POTOMAC: P[] = [[-78.8, 39.6], [-78.0, 39.55], [-77.5, 39.2], [-77.1, 38.95], [-77.3, 38.6], [-77.0, 38.4], [-76.24, 38.0]]
// The Proclamation Line of 1763, north to south (Virginia to Georgia).
const PROCLAMATION: P[] = [[-79.5, 38.5], [-80.3, 37.4], [-81.7, 36.59], [-82.3, 35.9], [-83.1, 35.2], [-83.1, 35.0]]
const VA_NC_COAST: P = [-75.87, 36.55]
const VA_NC_WEST: P = [-81.7, 36.59]
// The Carolinas and Georgia.
const NC_SC: P[] = [[-78.54, 33.85], [-79.7, 34.8], [-80.8, 35.1], [-80.93, 35.0], [-82.4, 35.2], [-83.1, 35.0]]
const SAVANNAH: P[] = [[-83.35, 34.7], [-82.6, 33.9], [-81.95, 33.47], [-81.5, 32.6], [-80.88, 32.03]]
const GA_INLAND: P = [-82.3, 33.7]
const GA_WEST: P = [-82.6, 32.5]
const ST_MARYS_HEAD: P = [-82.2, 30.7]
const ST_MARYS_MOUTH: P = [-81.45, 30.7]
const FLINT_CHATTAHOOCHEE: P = [-84.87, 30.71]
const CHATTAHOOCHEE_31: P = [-84.9, 31.0]
const MISSISSIPPI_31: P = [-91.6, 31.0]
// The Mississippi, from 31° up to its source, and the boundary with Rupert's Land.
const MISSISSIPPI: P[] = [[-91.0, 33.0], [-90.1, 35.0], [-89.2, 37.0], [-90.2, 38.8], [-91.0, 40.5], [-91.2, 43.5], [-92.9, 45.4], [-93.2, 47.3]]
const LAKE_OF_THE_WOODS: P = [-95.2, 49.0]
const WATERSHED: P[] = [[-90.0, 48.8], [-85.0, 49.3], [-80.0, 48.0]]
const NIPISSING: P = [-79.7, 46.2]
// Louisiana's western frontier with New Spain.
const LOUISIANA_WEST: P[] = [[-104.0, 49.5], [-108.0, 47.5], [-106.0, 42.0], [-104.0, 38.0], [-100.0, 34.0], [-96.0, 31.0], [-94.0, 29.6]]
const DELTA: P = [-89.0, 29.0]
const RIGOLETS: P = [-89.6, 30.2]
const PONTCHARTRAIN: P = [-90.4, 30.3]
const MANCHAC: P = [-91.0, 30.4]
// The 1783 boundary through the Great Lakes.
const GREAT_LAKES_1783: P[] = [[-89.6, 48.0], [-84.4, 46.5], [-82.4, 45.3], [-82.5, 42.6]]

const ring = (...pts: (P | P[])[]): P[] => {
  const out: P[] = []
  for (const p of pts) if (Array.isArray(p[0])) out.push(...(p as P[]))
    else out.push(p as P)
  if (out.length && (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1])) out.push(out[0])
  return out
}
const rev = (pts: P[]) => [...pts].reverse()

// --- Rings ------------------------------------------------------------------------------------

const NH_EAST = ring(PISCATAQUA, MA_NH_COAST, MA_NH_1, MA_NH_CT, NH_CT_RIVER_MID, NH_CT_RIVER_UP, CT_RIVER_45, NH_ME_N, NH_ME_MID)
const NH_WITH_GRANTS = ring(PISCATAQUA, MA_NH_COAST, MA_NH_1, MA_NH_CT, MA_NY_N, LAKE_CHAMPLAIN_N, CT_RIVER_45, NH_ME_N, NH_ME_MID)
const VERMONT = ring(MA_NH_CT, MA_NY_N, LAKE_CHAMPLAIN_N, CT_RIVER_45, NH_CT_RIVER_UP, NH_CT_RIVER_MID)
const MASSACHUSETTS = ring(MA_CT_NY, CT_RI_MA, RI_MA_E, RI_COAST_E, [-70.0, 41.2], [-69.9, 41.9], [-70.6, 42.6], MA_NH_COAST, MA_NH_1, MA_NH_CT, MA_NY_N)
const MAINE = ring(PISCATAQUA, NH_ME_MID, NH_ME_N, HIGHLANDS, ST_JOHN, [-67.8, 47.1], [-67.8, 45.7], [-67.1, 45.1], [-67.0, 44.4], [-68.5, 43.8], [-70.0, 43.5])
const RHODE_ISLAND = ring(CT_RI_MA, RI_MA_E, RI_COAST_E, [-71.2, 41.3], CT_RI_COAST)
const CONNECTICUT = ring(MA_CT_NY, CT_RI_MA, CT_RI_COAST, [-72.5, 41.25], CT_NY_COAST, CT_NY_MID)
const NEW_YORK = ring(
  MA_NY_N, MA_CT_NY, CT_NY_MID, CT_NY_COAST, [-72.6, 41.0], [-71.85, 41.07], [-72.8, 40.75], [-73.9, 40.55], STATEN, NY_NJ_HUDSON,
  NY_NJ_DELAWARE, NY_PA_DELAWARE, NY_SW, NY_ERIE, NIAGARA, OSWEGO, THOUSAND_ISLANDS, ST_LAWRENCE_45, LAKE_CHAMPLAIN_N,
)
const NEW_JERSEY = ring(NY_NJ_HUDSON, STATEN, [-73.95, 40.3], [-74.1, 39.7], [-74.9, 38.93], DE_BAY_NJ, PHILADELPHIA_RIVER, NJ_PA_3, NJ_PA_2, NJ_PA_1, NY_NJ_DELAWARE)
const PENNSYLVANIA = ring(NY_NJ_DELAWARE, NJ_PA_1, NJ_PA_2, NJ_PA_3, PHILADELPHIA_RIVER, PA_DE_ARC, MASON_DIXON_E, FAIRFAX_N, PA_SW, PA_NW, NY_SW, NY_PA_DELAWARE)
const DELAWARE = ring(MASON_DIXON_E, PA_DE_ARC, DE_BAY_NJ, [-75.05, 38.8], DE_COAST_S, DE_MD_S)
const MARYLAND = ring(MASON_DIXON_E, FAIRFAX_N, FAIRFAX, POTOMAC, [-75.9, 37.95], MD_VA_ES_BAY, MD_VA_ES, DE_COAST_S, DE_MD_S)
const VA_EASTERN_SHORE = ring(MD_VA_ES, MD_VA_ES_BAY, [-75.95, 37.1], [-75.6, 37.2])
const VA_TIDEWATER_COAST: P[] = [VA_NC_COAST, [-76.0, 36.9], [-76.3, 37.6]]
const VIRGINIA_1763 = ring(rev(POTOMAC), FAIRFAX, FAIRFAX_N, PA_SW, PROCLAMATION.slice(0, 3), VA_TIDEWATER_COAST)
const VIRGINIA_1715 = ring(rev(POTOMAC), FAIRFAX, FAIRFAX_N, PA_SW, [-80.6, 40.62], [-82.6, 38.4], [-84.8, 39.1], [-86.0, 38.0], [-88.0, 37.0], [-88.0, 36.5], VA_NC_WEST, VA_TIDEWATER_COAST)
const NC_COAST: P[] = [[-77.9, 33.9], [-76.5, 34.6], [-75.5, 35.25]]
const NORTH_CAROLINA = ring(VA_NC_COAST, PROCLAMATION.slice(2), rev(NC_SC).slice(1), NC_COAST)
const SC_COAST: P[] = [[-79.9, 32.7], [-79.2, 33.2]]
const SOUTH_CAROLINA = ring(NC_SC, SAVANNAH, SC_COAST)
const SOUTH_CAROLINA_1715 = ring(NC_SC, SAVANNAH.slice(0, 2), GA_INLAND, GA_WEST, [-81.9, 31.3], [-81.3, 31.3], SAVANNAH[4], SC_COAST)
const GEORGIA_1763 = ring(SAVANNAH[4], SAVANNAH[3], SAVANNAH[2], GA_INLAND, GA_WEST, ST_MARYS_HEAD, ST_MARYS_MOUTH, [-81.2, 31.5])
const GEORGIA_1783 = ring(SAVANNAH[4], rev(SAVANNAH).slice(1), [-83.1, 35.0], [-85.6, 35.0], [-85.0, 32.0], FLINT_CHATTAHOOCHEE, ST_MARYS_HEAD, ST_MARYS_MOUTH, [-81.2, 31.5])
const FLORIDA_PENINSULA: P[] = [[-83.0, 29.0], [-82.7, 27.5], [-81.8, 26.0], [-80.4, 25.1], [-80.0, 26.8], [-80.6, 28.5], [-81.3, 30.3]]
const EAST_FLORIDA = ring(ST_MARYS_MOUTH, ST_MARYS_HEAD, FLINT_CHATTAHOOCHEE, [-84.9, 29.7], FLORIDA_PENINSULA)
const WEST_FLORIDA = ring(FLINT_CHATTAHOOCHEE, CHATTAHOOCHEE_31, MISSISSIPPI_31, MANCHAC, PONTCHARTRAIN, RIGOLETS, [-88.4, 30.3], [-87.5, 30.3], [-86.5, 30.4], [-84.9, 29.7])
const SPANISH_FLORIDA_1715 = ring([-81.3, 31.3], [-81.9, 31.3], CHATTAHOOCHEE_31, [-87.5, 31.0], [-87.5, 30.3], [-86.5, 30.4], [-84.9, 29.7], FLORIDA_PENINSULA)
const INDIAN_RESERVE = ring(
  PA_NW, PA_SW, PROCLAMATION, SAVANNAH[0], SAVANNAH[1], GA_INLAND, GA_WEST, ST_MARYS_HEAD, FLINT_CHATTAHOOCHEE, CHATTAHOOCHEE_31, MISSISSIPPI_31,
  MISSISSIPPI, LAKE_OF_THE_WOODS, WATERSHED, NIPISSING, ST_LAWRENCE_45, THOUSAND_ISLANDS, OSWEGO, NIAGARA, NY_ERIE, NY_SW,
)
const TRANS_APPALACHIAN = ring(
  PA_NW, PA_SW, PROCLAMATION.slice(0, 5), [-83.1, 35.0], [-85.6, 35.0], [-85.0, 32.0], CHATTAHOOCHEE_31, MISSISSIPPI_31, MISSISSIPPI, LAKE_OF_THE_WOODS,
  GREAT_LAKES_1783, PA_ERIE,
)
const QUEBEC_1763 = ring([-64.2, 48.8], [-66.0, 50.2], [-72.0, 48.5], NIPISSING, ST_LAWRENCE_45, LAKE_CHAMPLAIN_N, CT_RIVER_45, NH_ME_N, HIGHLANDS, ST_JOHN, MADAWASKA, CHALEUR, [-64.2, 48.4])
const CANADA_NORTH: P[] = [[-64.2, 48.8], [-66.0, 50.3], [-70.0, 53.0], [-75.0, 52.5], [-79.5, 51.5], [-80.0, 48.0], [-85.0, 49.3], [-90.0, 48.8], LAKE_OF_THE_WOODS]
const LAKES_AND_ST_LAWRENCE: P[] = [PA_ERIE, NY_ERIE, NIAGARA, OSWEGO, THOUSAND_ISLANDS, ST_LAWRENCE_45, LAKE_CHAMPLAIN_N, CT_RIVER_45, NH_ME_N, HIGHLANDS, ST_JOHN, MADAWASKA, CHALEUR, [-64.2, 48.4]]
const QUEBEC_1783 = ring(CANADA_NORTH, GREAT_LAKES_1783, LAKES_AND_ST_LAWRENCE)
const NEW_FRANCE_1715 = ring(CANADA_NORTH, rev(MISSISSIPPI).slice(0, 3), [-90.6, 42.0], [-87.5, 41.5], [-84.5, 41.5], [-82.5, 41.6], LAKES_AND_ST_LAWRENCE)
const NOVA_SCOTIA_1715 = ring([-66.2, 44.0], [-65.4, 43.5], [-63.5, 44.4], [-61.0, 45.2], [-61.5, 45.65], [-63.8, 45.85], [-64.4, 45.3])
const NOVA_SCOTIA_1763 = ring(MADAWASKA, [-67.8, 47.1], [-67.8, 45.7], [-67.1, 45.1], [-66.0, 43.4], [-65.4, 43.5], [-63.5, 44.4], [-61.0, 45.2], [-59.7, 46.0], [-60.4, 47.1], [-61.5, 46.6], [-64.5, 47.9], CHALEUR)
const RUPERTS_LAND = ring(
  [-80.0, 48.0], [-79.5, 51.5], [-75.0, 52.5], [-70.0, 55.0], [-69.0, 58.5], [-64.5, 60.3], [-78.0, 62.5], [-86.0, 66.0], [-96.0, 64.5], [-103.0, 61.0],
  [-112.0, 58.0], [-114.0, 52.0], [-110.0, 49.0], [-104.0, 49.5], LAKE_OF_THE_WOODS, [-90.0, 48.8], [-85.0, 49.3],
)
const LOUISIANA_SPANISH = ring(RIGOLETS, PONTCHARTRAIN, MANCHAC, MISSISSIPPI_31, MISSISSIPPI, LAKE_OF_THE_WOODS, LOUISIANA_WEST, DELTA)
const LOUISIANA_FRENCH = ring([-87.5, 41.5], [-90.6, 42.0], [-91.2, 43.5], [-95.0, 45.0], [-104.0, 46.0], LOUISIANA_WEST.slice(2), DELTA, [-87.5, 30.3], [-87.0, 32.5], [-87.5, 35.0], [-88.0, 37.0])
const NEW_SPAIN_NORTH = ring(LOUISIANA_WEST.slice(3), [-97.2, 27.8], [-97.1, 25.9], [-99.5, 27.5], [-103.0, 29.0], [-106.5, 31.8], [-111.0, 31.3], [-114.7, 32.7], [-117.1, 32.5], [-114.0, 37.0], [-108.0, 39.0])

// --- The colonies and holdings ------------------------------------------------------------

export const COLONIES: Colony[] = [
  { id: 'new-hampshire', short: 'New Hampshire', charter: '1679: royal province, separated from Massachusetts (first settled 1623)', transitions: [{ year: '1749–1764', text: 'Governor Benning Wentworth issues the New Hampshire Grants west of the Connecticut River, later Vermont.' }, { year: '1776', text: 'Adopts the first state constitution of the Revolution (January 1776).' }, { year: '1783', text: 'A state of the United States by the Treaty of Paris.' }] },
  { id: 'massachusetts-bay', short: 'Massachusetts Bay', charter: '1629: charter of the Massachusetts Bay Company; 1691: Province of Massachusetts Bay, joining Plymouth and the District of Maine', transitions: [{ year: '1763', text: 'British, behind the Proclamation Line.' }, { year: '1775', text: 'Lexington and Concord open the War of Independence.' }, { year: '1783', text: 'The Commonwealth of Massachusetts, with Maine, a state of the United States (Maine became a state in 1820).' }] },
  { id: 'rhode-island', short: 'Rhode Island', charter: '1636: founded by Roger Williams at Providence; 1663: royal charter of Rhode Island and Providence Plantations', transitions: [{ year: '1776', text: 'Renounces allegiance to the Crown on 4 May 1776, two months before the Declaration.' }, { year: '1783', text: 'A state of the United States.' }] },
  { id: 'connecticut', short: 'Connecticut', charter: '1636: river towns founded; 1662: royal charter', transitions: [{ year: '1783', text: 'A state of the United States; it kept its Western Reserve in Ohio until 1800.' }] },
  { id: 'new-york', short: 'New York', charter: '1664: English conquest of New Netherland (Dutch from 1624), granted to the Duke of York', transitions: [{ year: '1763', text: 'British; the Iroquois country to the west stays Haudenosaunee land.' }, { year: '1783', text: 'A state of the United States; the British leave New York City on 25 November 1783.' }] },
  { id: 'new-jersey', short: 'New Jersey', charter: '1664: granted to Berkeley and Carteret; 1702: East and West Jersey united as a royal province', transitions: [{ year: '1783', text: 'A state of the United States.' }] },
  { id: 'pennsylvania', short: 'Pennsylvania', charter: '1681: royal charter to William Penn', transitions: [{ year: '1763', text: 'British; Pontiac’s War sweeps the western frontier.' }, { year: '1783', text: 'A state of the United States.' }] },
  { id: 'delaware', short: 'Delaware', charter: '1682: the Lower Counties granted to William Penn; 1704: their own assembly', transitions: [{ year: '1776', text: 'Separates from Pennsylvania and Britain as the Delaware State.' }, { year: '1783', text: 'A state of the United States.' }] },
  { id: 'maryland', short: 'Maryland', charter: '1632: charter to Cecilius Calvert, Lord Baltimore; St. Mary’s City settled 1634', transitions: [{ year: '1767', text: 'The Mason–Dixon line settles the border with Pennsylvania.' }, { year: '1783', text: 'A state of the United States.' }] },
  { id: 'virginia', short: 'Virginia', charter: '1606: Virginia Company charter; Jamestown 1607; royal colony 1624', transitions: [{ year: '1715', text: 'Claims reach west beyond the mountains to the Ohio under its sea-to-sea charter.' }, { year: '1763', text: 'The Royal Proclamation halts settlement at the Appalachian divide.' }, { year: '1783', text: 'The Commonwealth of Virginia, a state of the United States; Kentucky still part of it until 1792.' }] },
  { id: 'north-carolina', short: 'North Carolina', charter: '1663: Carolina charter to the Lords Proprietors; governed apart from 1712; royal colony 1729', transitions: [{ year: '1783', text: 'A state of the United States; its western lands became Tennessee (1796).' }] },
  { id: 'south-carolina', short: 'South Carolina', charter: '1663: Carolina charter; Charles Town 1670; royal colony 1729', transitions: [{ year: '1732', text: 'Georgia carved from its southern lands.' }, { year: '1783', text: 'A state of the United States.' }] },
  { id: 'georgia', short: 'Georgia', charter: '1732: charter to James Oglethorpe’s trustees; royal colony 1752', transitions: [{ year: '1763', text: 'Its southern line moved to the St. Marys River after Spain gave up Florida.' }, { year: '1783', text: 'A state of the United States, claiming west to the Mississippi.' }] },
  { id: 'vermont', short: 'Vermont', charter: '1777: the independent Vermont Republic, on the New Hampshire Grants', transitions: [{ year: '1783', text: 'Independent, outside the thirteen states.' }, { year: '1791', text: 'Admitted as the fourteenth state.' }] },
  { id: 'new-france', short: 'New France', charter: '1608: Quebec founded by Champlain; royal province 1663', transitions: [{ year: '1713', text: 'The Treaty of Utrecht gives Acadia, Newfoundland and Hudson Bay to Britain.' }, { year: '1763', text: 'The Treaty of Paris cedes Canada to Britain.' }] },
  { id: 'louisiana', short: 'Louisiana', charter: '1682: claimed for France by La Salle; Mobile 1702, New Orleans 1718', transitions: [{ year: '1762', text: 'Treaty of Fontainebleau: France gives Louisiana west of the Mississippi, with New Orleans, to Spain.' }, { year: '1763', text: 'The east bank passes to Britain by the Treaty of Paris.' }, { year: '1800–1803', text: 'Returned to France, then sold to the United States in the Louisiana Purchase.' }] },
  { id: 'ruperts-land', short: 'Rupert’s Land', charter: '1670: royal charter to the Hudson’s Bay Company for every river draining to Hudson Bay', transitions: [{ year: '1713', text: 'French claims to the Bay given up at Utrecht.' }, { year: '1870', text: 'Transferred to Canada.' }] },
  { id: 'spanish-florida', short: 'Spanish Florida', charter: '1565: St. Augustine founded by Pedro Menéndez de Avilés', transitions: [{ year: '1763', text: 'Ceded to Britain and divided into East and West Florida.' }, { year: '1783', text: 'Returned to Spain by the Peace of Paris.' }, { year: '1819–1821', text: 'Ceded to the United States by the Adams–Onís Treaty.' }] },
  { id: 'east-florida', short: 'East Florida', charter: '1763: British province, by the Royal Proclamation', transitions: [{ year: '1783', text: 'Returned to Spain.' }] },
  { id: 'west-florida', short: 'West Florida', charter: '1763: British province, by the Royal Proclamation (its northern line moved to 32°28′ in 1764)', transitions: [{ year: '1781', text: 'Taken by Spain under Bernardo de Gálvez.' }, { year: '1783', text: 'Spanish by the Peace of Paris.' }] },
  { id: 'quebec', short: 'Quebec', charter: '1763: British Province of Quebec, by the Royal Proclamation', transitions: [{ year: '1774', text: 'The Quebec Act extends it to the Ohio and guarantees French civil law and the Catholic Church.' }, { year: '1783', text: 'Cut back to the Great Lakes by the Treaty of Paris.' }, { year: '1791', text: 'Divided into Upper and Lower Canada.' }] },
  { id: 'nova-scotia', short: 'Nova Scotia', charter: '1713: Acadia ceded to Britain at Utrecht; Halifax founded 1749', transitions: [{ year: '1755', text: 'The Expulsion of the Acadians.' }, { year: '1784', text: 'New Brunswick separated for the Loyalists.' }] },
  { id: 'indian-reserve', short: 'Indian Reserve', charter: '7 October 1763: the Royal Proclamation reserves the lands west of the Appalachian divide to the Indigenous nations', transitions: [{ year: '1768', text: 'The Treaty of Fort Stanwix moves the line west to the Ohio.' }, { year: '1783', text: 'Britain cedes the lands south of the Great Lakes to the United States, without the nations who lived there.' }] },
  { id: 'trans-appalachian', short: 'Trans-Appalachian West', charter: '1783: ceded to the United States by the Treaty of Paris', transitions: [{ year: '1784–1786', text: 'The states give up their western claims to Congress.' }, { year: '1787', text: 'The Northwest Ordinance organises the lands north of the Ohio.' }] },
  { id: 'new-spain', short: 'New Spain', charter: '1535: Viceroyalty of New Spain; Santa Fe founded 1610, Texas missions from 1690', transitions: [{ year: '1821', text: 'Mexican independence.' }] },
]

const C = new Map(COLONIES.map((c) => [c.id, c]))
export const findColony = (id: string) => C.get(id)

const THIRTEEN_1763: ColonialShape[] = [
  { colony: 'new-hampshire', era: 1763, name: 'Province of New Hampshire', sovereign: 'britain', rings: [NH_WITH_GRANTS] },
  { colony: 'massachusetts-bay', era: 1763, name: 'Province of Massachusetts Bay', sovereign: 'britain', rings: [MASSACHUSETTS, MAINE] },
  { colony: 'rhode-island', era: 1763, name: 'Colony of Rhode Island', sovereign: 'britain', rings: [RHODE_ISLAND] },
  { colony: 'connecticut', era: 1763, name: 'Colony of Connecticut', sovereign: 'britain', rings: [CONNECTICUT] },
  { colony: 'new-york', era: 1763, name: 'Province of New York', sovereign: 'britain', rings: [NEW_YORK] },
  { colony: 'new-jersey', era: 1763, name: 'Province of New Jersey', sovereign: 'britain', rings: [NEW_JERSEY] },
  { colony: 'pennsylvania', era: 1763, name: 'Province of Pennsylvania', sovereign: 'britain', rings: [PENNSYLVANIA] },
  { colony: 'delaware', era: 1763, name: 'Lower Counties on Delaware', sovereign: 'britain', rings: [DELAWARE] },
  { colony: 'maryland', era: 1763, name: 'Province of Maryland', sovereign: 'britain', rings: [MARYLAND] },
  { colony: 'virginia', era: 1763, name: 'Colony and Dominion of Virginia', sovereign: 'britain', rings: [VIRGINIA_1763, VA_EASTERN_SHORE] },
  { colony: 'north-carolina', era: 1763, name: 'Province of North Carolina', sovereign: 'britain', rings: [NORTH_CAROLINA] },
  { colony: 'south-carolina', era: 1763, name: 'Province of South Carolina', sovereign: 'britain', rings: [SOUTH_CAROLINA] },
  { colony: 'georgia', era: 1763, name: 'Province of Georgia', sovereign: 'britain', rings: [GEORGIA_1763] },
]

const STATE_NAME: Record<string, string> = {
  'new-hampshire': 'State of New Hampshire',
  'massachusetts-bay': 'Commonwealth of Massachusetts',
  'rhode-island': 'State of Rhode Island',
  connecticut: 'State of Connecticut',
  'new-york': 'State of New York',
  'new-jersey': 'State of New Jersey',
  pennsylvania: 'Commonwealth of Pennsylvania',
  delaware: 'Delaware State',
  maryland: 'State of Maryland',
  virginia: 'Commonwealth of Virginia',
  'north-carolina': 'State of North Carolina',
  'south-carolina': 'State of South Carolina',
  georgia: 'State of Georgia',
}

export const COLONIAL_NORTH_AMERICA: ColonialShape[] = [
  // 1715: before the Seven Years' War.
  ...THIRTEEN_1763.filter((s) => s.colony !== 'georgia' && s.colony !== 'south-carolina' && s.colony !== 'virginia' && s.colony !== 'new-hampshire').map((s) => ({ ...s, era: 1715 as const })),
  { colony: 'new-hampshire', era: 1715, name: 'Province of New Hampshire', sovereign: 'britain', rings: [NH_EAST] },
  { colony: 'virginia', era: 1715, name: 'Colony and Dominion of Virginia (with its western charter claims)', sovereign: 'britain', rings: [VIRGINIA_1715, VA_EASTERN_SHORE] },
  { colony: 'south-carolina', era: 1715, name: 'Province of South Carolina', sovereign: 'britain', rings: [SOUTH_CAROLINA_1715] },
  { colony: 'new-france', era: 1715, name: 'New France (Canada & Pays d’en Haut)', sovereign: 'france', fluid: true, rings: [NEW_FRANCE_1715] },
  { colony: 'louisiana', era: 1715, name: 'French Louisiana', sovereign: 'france', fluid: true, rings: [LOUISIANA_FRENCH] },
  { colony: 'ruperts-land', era: 1715, name: 'Rupert’s Land (Hudson’s Bay Company)', sovereign: 'britain', fluid: true, rings: [RUPERTS_LAND] },
  { colony: 'spanish-florida', era: 1715, name: 'Spanish Florida', sovereign: 'spain', rings: [SPANISH_FLORIDA_1715] },
  { colony: 'nova-scotia', era: 1715, name: 'Nova Scotia', sovereign: 'britain', rings: [NOVA_SCOTIA_1715] },
  { colony: 'new-spain', era: 1715, name: 'Viceroyalty of New Spain (northern frontier)', sovereign: 'spain', fluid: true, rings: [NEW_SPAIN_NORTH] },

  // 1763: after the Treaty of Paris and the Royal Proclamation.
  ...THIRTEEN_1763,
  { colony: 'quebec', era: 1763, name: 'Province of Quebec', sovereign: 'britain', rings: [QUEBEC_1763] },
  { colony: 'nova-scotia', era: 1763, name: 'Nova Scotia', sovereign: 'britain', rings: [NOVA_SCOTIA_1763] },
  { colony: 'indian-reserve', era: 1763, name: 'Indian Reserve (west of the 1763 Proclamation Line)', sovereign: 'britain', fluid: true, rings: [INDIAN_RESERVE] },
  { colony: 'east-florida', era: 1763, name: 'British East Florida', sovereign: 'britain', rings: [EAST_FLORIDA] },
  { colony: 'west-florida', era: 1763, name: 'British West Florida', sovereign: 'britain', rings: [WEST_FLORIDA] },
  { colony: 'louisiana', era: 1763, name: 'Spanish Louisiana', sovereign: 'spain', fluid: true, rings: [LOUISIANA_SPANISH] },
  { colony: 'ruperts-land', era: 1763, name: 'Rupert’s Land (Hudson’s Bay Company)', sovereign: 'britain', fluid: true, rings: [RUPERTS_LAND] },
  { colony: 'new-spain', era: 1763, name: 'Viceroyalty of New Spain (northern frontier)', sovereign: 'spain', fluid: true, rings: [NEW_SPAIN_NORTH] },

  // 1783: the Treaty of Paris and American independence.
  ...THIRTEEN_1763.map((s) => ({ ...s, era: 1783 as const, name: STATE_NAME[s.colony], sovereign: 'usa' as const, rings: s.colony === 'new-hampshire' ? [NH_EAST] : s.colony === 'georgia' ? [GEORGIA_1783] : s.rings })),
  { colony: 'vermont', era: 1783, name: 'Vermont Republic', sovereign: 'vermont', rings: [VERMONT] },
  { colony: 'trans-appalachian', era: 1783, name: 'Trans-Appalachian & Northwest Territory (United States)', sovereign: 'usa', fluid: true, rings: [TRANS_APPALACHIAN] },
  { colony: 'quebec', era: 1783, name: 'Province of Quebec (British North America)', sovereign: 'britain', rings: [QUEBEC_1783] },
  { colony: 'nova-scotia', era: 1783, name: 'Nova Scotia (British North America)', sovereign: 'britain', rings: [NOVA_SCOTIA_1763] },
  { colony: 'ruperts-land', era: 1783, name: 'Rupert’s Land (Hudson’s Bay Company)', sovereign: 'britain', fluid: true, rings: [RUPERTS_LAND] },
  { colony: 'east-florida', era: 1783, name: 'Spanish East Florida', sovereign: 'spain', rings: [EAST_FLORIDA] },
  { colony: 'west-florida', era: 1783, name: 'Spanish West Florida', sovereign: 'spain', rings: [WEST_FLORIDA] },
  { colony: 'louisiana', era: 1783, name: 'Spanish Louisiana', sovereign: 'spain', fluid: true, rings: [LOUISIANA_SPANISH] },
  { colony: 'new-spain', era: 1783, name: 'Viceroyalty of New Spain (northern frontier)', sovereign: 'spain', fluid: true, rings: [NEW_SPAIN_NORTH] },
]

/** The overlay era a border snapshot year takes, if any: colonial North America from 1700 to 1783. */
export function colonialEraFor(year: number): ColonialEra | null {
  if (year >= 1700 && year < 1740) return 1715
  if (year >= 1740 && year < 1775) return 1763
  if (year >= 1775 && year <= 1790) return 1783
  return null
}

export const colonialShapes = (era: ColonialEra) => COLONIAL_NORTH_AMERICA.filter((s) => s.era === era)

/** As GeoJSON, one feature per territory. */
export function colonialFeatures(era: ColonialEra): Feature<MultiPolygon, { colony: string; name: string; sovereign: ColonialSovereign; fluid: boolean }>[] {
  return colonialShapes(era).map((s) => ({
    type: 'Feature',
    properties: { colony: s.colony, name: s.name, sovereign: s.sovereign, fluid: !!s.fluid },
    geometry: { type: 'MultiPolygon', coordinates: s.rings.map((r) => [r]) },
  }))
}

function inRing(lon: number, lat: number, r: [number, number][]) {
  let inside = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i]
    const [xj, yj] = r[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** The colonial territories that held a point, era by era (generalised outlines, before coast clipping). */
export function colonialHistoryAt(lat: number, lon: number): ColonialShape[] {
  return COLONIAL_NORTH_AMERICA.filter((s) => s.rings.some((r) => inRing(lon, lat, r)))
}
