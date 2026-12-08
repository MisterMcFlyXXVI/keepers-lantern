import type { Feature, FeatureCollection, MultiPolygon, Point } from 'geojson'

/**
 * Indigenous Nations & Ancestral Territories: the curated, bundled core of the
 * layer. Every entry draws at once, with no network, and opens a full profile in
 * the Reading Room. Native Land Digital's live map (utils/indigenousNations)
 * adds the thousands of territories, treaties and languages it maps on top.
 *
 * The outlines are generalised by hand from published homeland, reservation and
 * treaty maps, at the scale of a river valley or a coast. Homelands overlapped and
 * moved; they had no surveyed borders. They are drawn as soft, dotted, overlapping
 * shapes for that reason, and the reading says so. They are not legal boundaries.
 *
 * Tidewater Virginia and the Chesapeake are drawn nation by nation, with the
 * Powhatan paramount chiefdom (Tsenacommacah) laid over the river nations on
 * purpose, to show the layered political geography of 1607.
 */

/** How wide a nation's homeland reaches: a local nation is listed before the confederacy around it. */
export type NationScope = 'local' | 'nation' | 'confederacy'

export type NationRegion = 'chesapeake' | 'north-america' | 'global'

export interface NationTreaty {
  /** The year, or a span ("1725–1779"). */
  year: string
  name: string
  note: string
}

export interface NationRecognition {
  year: string
  status: string
}

export interface IndigenousNation {
  id: string
  name: string
  /** Endonyms and other names, searched too. */
  altNames?: string[]
  scope: NationScope
  region: NationRegion
  /** Language family, and the language where it is known. */
  languageFamily: string
  language?: string
  /** Where the homeland lies, in words. */
  homeland: string
  /** One-paragraph introduction. */
  lede: string
  governance: string
  lifeways: string
  treaties: NationTreaty[]
  recognition: NationRecognition[]
  /** Where the label and the search fly to: [lon, lat]. */
  center: [number, number]
  zoom: number
  /** Generalised outline: one or more outer rings, [lon, lat]. */
  rings: [number, number][][]
  /** English Wikipedia article for further reading. */
  wiki?: string
}

/** Warm, earthen washes: terracotta, ochre, sage and their neighbours. */
export const NATION_TINTS = ['#C4693D', '#C9962E', '#8A9A6B', '#B5714F', '#A88B3D', '#6F8A6A', '#C27C5A', '#9C7A3C'] as const

export const NATION_SCOPE_LABEL: Record<NationScope, string> = {
  local: 'Tribal nation',
  nation: 'Nation',
  confederacy: 'Confederacy & paramount chiefdom',
}

// --- Tidewater Virginia & the Chesapeake ------------------------------------------------

const CHESAPEAKE: IndigenousNation[] = [
  {
    id: 'chickahominy',
    name: 'Chickahominy',
    altNames: ['Chickahominy Indian Tribe', 'Chickahominy People', 'Coarse-pounded corn people'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The Chickahominy River, between the James and the Pamunkey: Charles City and New Kent Counties, upriver toward Henrico and Hanover.',
    lede: 'An independent Algonquian-speaking river nation that kept itself outside Wahunsunacock’s paramount chiefdom. Their name is usually given as “coarse-pounded corn people”, for the corn they grew along the river and traded to the English at Jamestown.',
    governance: 'Governed not by a single werowance under Powhatan but by a council of elders and leading men, recorded by the English as the “great men” of the nation. They paid no tribute to Wahunsunacock, and dealt with Jamestown as a separate power.',
    lifeways: 'Riverine towns along the Chickahominy, with fields of corn, beans and squash on the floodplain, fish weirs in the river, and hunting in the upland forests between the rivers.',
    treaties: [
      { year: '1614', name: 'Treaty of alliance with Sir Thomas Dale', note: 'The Chickahominy agreed an alliance and trade with the Virginia colony under Deputy Governor Sir Thomas Dale: warriors and corn for the English, in return for keeping their own government.' },
      { year: '1646', name: 'Treaty of 1646', note: 'After the third Anglo-Powhatan war, the treaty set lands north of the York for the Native nations. The Chickahominy were forced off their river and onto Pamunkey Neck.' },
      { year: '1677', name: 'Treaty of Middle Plantation', note: 'The treaty that followed Bacon’s Rebellion confirmed tributary nations’ lands, though Chickahominy lands on Pamunkey Neck were lost by the early 1700s.' },
    ],
    recognition: [
      { year: 'early 1700s', status: 'Return from Pamunkey Neck toward the Chickahominy River; the community re-forms on Chickahominy Ridge in Charles City County.' },
      { year: '1983', status: 'Recognized by the Commonwealth of Virginia.' },
      { year: '2018', status: 'Federally recognized by the Thomasina E. Jordan Indian Tribes of Virginia Federal Recognition Act.' },
    ],
    center: [-77.03, 37.38],
    zoom: 9,
    rings: [[
      [-77.5, 37.66], [-77.3, 37.62], [-77.1, 37.5], [-76.92, 37.4], [-76.78, 37.3], [-76.82, 37.22],
      [-76.98, 37.26], [-77.12, 37.34], [-77.28, 37.46], [-77.45, 37.56], [-77.55, 37.62], [-77.5, 37.66],
    ]],
    wiki: 'Chickahominy people',
  },
  {
    id: 'chickahominy-eastern',
    name: 'Chickahominy Indian Tribe – Eastern Division',
    altNames: ['Chickahominy Eastern Division', 'Eastern Chickahominy'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The lower Chickahominy watershed in New Kent County, around Boulevard and Windsor Shades.',
    lede: 'A Chickahominy community that organised separately in New Kent County in the early twentieth century, keeping its own church, school and tribal government along the lower river.',
    governance: 'An elected chief and tribal council, organised as a separate tribe in 1925.',
    lifeways: 'Farming and timber on the lower Chickahominy, with the tribal church and school at the centre of community life through the segregation era.',
    treaties: [
      { year: '1614', name: 'Treaty of alliance with Sir Thomas Dale', note: 'Shared Chickahominy history: the alliance and trade agreement with the Virginia colony.' },
      { year: '1646', name: 'Treaty of 1646', note: 'Shared Chickahominy history: removal from the river to Pamunkey Neck.' },
    ],
    recognition: [
      { year: '1925', status: 'Organised as a separate tribe in New Kent County.' },
      { year: '1983', status: 'Recognized by the Commonwealth of Virginia.' },
      { year: '2018', status: 'Federally recognized by the Thomasina E. Jordan Indian Tribes of Virginia Federal Recognition Act.' },
    ],
    center: [-76.98, 37.43],
    zoom: 10,
    rings: [[
      [-77.12, 37.5], [-76.95, 37.5], [-76.83, 37.4], [-76.85, 37.33], [-76.98, 37.36], [-77.1, 37.42], [-77.12, 37.5],
    ]],
    wiki: 'Chickahominy Indian Tribe–Eastern Division',
  },
  {
    id: 'pamunkey',
    name: 'Pamunkey',
    altNames: ['Pamunkey Indian Tribe'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The Pamunkey River in King William County, with the reservation on a bend of the river at Pamunkey Neck.',
    lede: 'The core nation of the Powhatan paramount chiefdom: Wahunsunacock, Opechancanough and Cockacoeske were Pamunkey. The tribe still holds a reservation landbase on the Pamunkey River confirmed by seventeenth-century treaties.',
    governance: 'A chief and council govern the tribe; the reservation’s 1677 treaty relationship with the Crown is still marked by the annual tribute presented to the Governor of Virginia.',
    lifeways: 'River fishing, especially the spring shad run, farming and hunting; the tribe’s pottery tradition and its shad hatchery continue on the reservation.',
    treaties: [
      { year: '1646', name: 'Treaty of 1646', note: 'Ended the third Anglo-Powhatan war; Necotowance became a tributary of the Crown and lands north of the York were reserved.' },
      { year: '1677', name: 'Treaty of Middle Plantation', note: 'Signed by Cockacoeske, “Queen of Pamunkey”: confirmed reservation lands and the annual tribute.' },
    ],
    recognition: [
      { year: '1658', status: 'Reservation landbase set aside by the colony (confirmed again in 1677).' },
      { year: '1983', status: 'Recognized by the Commonwealth of Virginia (reaffirming its long-standing treaty status).' },
      { year: '2015–2016', status: 'Federal acknowledgment issued in July 2015, effective in January 2016: the first Virginia tribe federally recognized.' },
    ],
    center: [-76.97, 37.57],
    zoom: 9.5,
    rings: [[
      [-77.35, 37.78], [-77.1, 37.72], [-76.85, 37.6], [-76.76, 37.52], [-76.85, 37.48], [-77.05, 37.55], [-77.25, 37.64], [-77.4, 37.72], [-77.35, 37.78],
    ]],
    wiki: 'Pamunkey',
  },
  {
    id: 'mattaponi',
    name: 'Mattaponi & Upper Mattaponi',
    altNames: ['Mattaponi', 'Upper Mattaponi', 'Mattaponi Indian Tribe'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The Mattaponi River valley, King William and King and Queen Counties, from West Point upriver toward Caroline County.',
    lede: 'River nations of the Mattaponi valley. The Mattaponi hold one of the oldest reservations in the United States on the river’s banks; the Upper Mattaponi community lies upriver around Adamstown.',
    governance: 'The Mattaponi reservation has its own chief and council; the Upper Mattaponi Indian Tribe has an elected chief and council.',
    lifeways: 'Fishing for shad and herring, with a fish hatchery on the reservation; farming, hunting and pottery along the river.',
    treaties: [
      { year: '1646', name: 'Treaty of 1646', note: 'Lands north of the York reserved for the Native nations.' },
      { year: '1677', name: 'Treaty of Middle Plantation', note: 'The source of the Mattaponi reservation’s treaty heritage and the annual tribute to the Governor.' },
    ],
    recognition: [
      { year: '1983', status: 'Mattaponi and Upper Mattaponi recognized by the Commonwealth of Virginia.' },
      { year: '2018', status: 'Upper Mattaponi federally recognized by the Thomasina E. Jordan Act.' },
    ],
    center: [-76.93, 37.66],
    zoom: 9.5,
    rings: [[
      [-77.4, 38.05], [-77.15, 37.92], [-76.95, 37.75], [-76.8, 37.58], [-76.74, 37.54], [-76.85, 37.55], [-77.0, 37.66], [-77.22, 37.82], [-77.45, 37.98], [-77.4, 38.05],
    ]],
    wiki: 'Mattaponi',
  },
  {
    id: 'nansemond',
    name: 'Nansemond',
    altNames: ['Nansemond Indian Nation'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The Nansemond River and the lower James at the mouth of the Chesapeake: today’s Suffolk and Chesapeake.',
    lede: 'The southern river nation of the Powhatan world, at the meeting of the James and Hampton Roads. The English first came up the Nansemond in 1608; a year later a Jamestown party seized one of its islands and burned its towns.',
    governance: 'In 1607 the Nansemond had their own werowances within the paramount chiefdom; today an elected chief and tribal council govern the nation.',
    lifeways: 'Oysters, fish and waterfowl of the estuary, with farms on the necks of land between the creeks.',
    treaties: [
      { year: '1608–1609', name: 'First English encounters', note: 'John Smith on the Nansemond (1608), and the conflict of 1609 when the English attacked the Nansemond towns.' },
      { year: '1646', name: 'Treaty of 1646', note: 'Ended the third Anglo-Powhatan war.' },
      { year: '1677', name: 'Treaty of Middle Plantation', note: 'The Nansemond were among the tributary nations named in the treaty.' },
    ],
    recognition: [
      { year: '1985', status: 'Recognized by the Commonwealth of Virginia.' },
      { year: '2018', status: 'Federally recognized by the Thomasina E. Jordan Act.' },
    ],
    center: [-76.55, 36.79],
    zoom: 9.5,
    rings: [[
      [-76.75, 36.6], [-76.45, 36.62], [-76.3, 36.8], [-76.35, 36.95], [-76.55, 36.98], [-76.72, 36.85], [-76.75, 36.6],
    ]],
    wiki: 'Nansemond',
  },
  {
    id: 'rappahannock',
    name: 'Rappahannock',
    altNames: ['Rappahannock Tribe'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The Rappahannock River valley, across the Northern Neck and the Middle Peninsula, from the falls at Fredericksburg to the Bay.',
    lede: 'The river nation that met John Smith in 1608 when he explored the Rappahannock. Driven back from the river’s north bank by colonial settlement, the tribe regathered at Indian Neck in King and Queen County.',
    governance: 'A chief and tribal council; in 1998 Anne Richardson became the first woman to lead a Virginia tribe since the 1700s.',
    lifeways: 'River towns on both banks, fishing and farming; the tribe has restored its river heritage with a return to the Rappahannock’s cliffs at Fones Cliffs.',
    treaties: [
      { year: '1608', name: 'Encounter with John Smith', note: 'Smith’s exploration of the Rappahannock in 1608, with skirmishes and exchanges along the river.' },
      { year: '1677', name: 'Treaty of Middle Plantation', note: 'The tribe traces its treaty relationship with the Crown to the Treaty of Middle Plantation.' },
    ],
    recognition: [
      { year: '1983', status: 'Recognized by the Commonwealth of Virginia.' },
      { year: '2018', status: 'Federally recognized by the Thomasina E. Jordan Act.' },
    ],
    center: [-76.92, 37.95],
    zoom: 8.5,
    rings: [[
      [-77.5, 38.32], [-77.2, 38.25], [-76.9, 38.05], [-76.55, 37.8], [-76.35, 37.62], [-76.3, 37.55], [-76.5, 37.6],
      [-76.8, 37.78], [-77.05, 37.98], [-77.35, 38.15], [-77.52, 38.25], [-77.5, 38.32],
    ]],
    wiki: 'Rappahannock people',
  },
  {
    id: 'patawomeck',
    name: 'Patawomeck',
    altNames: ['Potomac', 'Patawomeck Indian Tribe of Virginia'],
    scope: 'local',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The south bank of the Potomac estuary, in Stafford and King George Counties.',
    lede: 'The northern trading power of the Chesapeake, on the edge of the Powhatan world and often acting apart from it. In 1613 the Patawomeck werowance’s brother Japazaws helped Samuel Argall take Pocahontas captive at Passapatanzy.',
    governance: 'Werowances at Patawomeck town in 1607; today a chief and tribal council.',
    lifeways: 'Trade up and down the Potomac (corn, furs and the red pigment from Potomac sources), fishing and farming on the estuary.',
    treaties: [{ year: '1613', name: 'Argall’s capture of Pocahontas', note: 'Taken at Passapatanzy in Patawomeck country; the episode led to the peace of 1614.' }],
    recognition: [{ year: '2010', status: 'Recognized by the Commonwealth of Virginia.' }],
    center: [-77.33, 38.4],
    zoom: 9.5,
    rings: [[
      [-77.55, 38.55], [-77.3, 38.58], [-77.05, 38.42], [-76.95, 38.28], [-77.1, 38.22], [-77.35, 38.3], [-77.55, 38.4], [-77.55, 38.55],
    ]],
    wiki: 'Patawomeck',
  },
  {
    id: 'powhatan-tsenacommacah',
    name: 'Powhatan (Tsenacommacah)',
    altNames: ['Powhatan Confederacy', 'Tsenacommacah', 'Tsenacomoco', 'Powhatan paramount chiefdom'],
    scope: 'confederacy',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Virginia Algonquian (Powhatan)',
    homeland: 'The Tidewater coastal plain from the fall line to the Bay, across the James, York, Rappahannock and the south bank of the Potomac.',
    lede: 'The paramount chiefdom of Wahunsunacock, called Powhatan: around thirty tributary nations of the Virginia coastal plain in 1607. It lies over the river nations on this map on purpose. A Chickahominy or Pamunkey town stood within Tsenacommacah and within its own nation at the same time.',
    governance: 'Wahunsunacock ruled as mamanatowick (paramount chief) over district werowances who paid tribute in corn, deerskins and copper. After him came Opitchapam and Opechancanough, then Necotowance and Cockacoeske as tributaries of the Crown.',
    lifeways: 'Palisaded and open towns along the rivers, with fields of corn, beans and squash, fish weirs, oyster banks and great communal deer hunts.',
    treaties: [
      { year: '1614', name: 'Peace of Pocahontas', note: 'The peace that followed Pocahontas’s marriage to John Rolfe.' },
      { year: '1622 · 1644', name: 'Anglo-Powhatan wars', note: 'Opechancanough’s great attacks on the colony, and the long wars that followed.' },
      { year: '1646', name: 'Treaty of 1646', note: 'Necotowance became a tributary of the Crown; lands north of the York were reserved and an annual tribute fixed.' },
      { year: '1677', name: 'Treaty of Middle Plantation', note: 'After Bacon’s Rebellion: reservation lands confirmed and the tributary nations placed under Cockacoeske.' },
    ],
    recognition: [{ year: 'today', status: 'The chiefdom’s descendant nations include the Pamunkey, Mattaponi, Upper Mattaponi, Chickahominy, Rappahannock and Nansemond, among others.' }],
    center: [-76.85, 37.45],
    zoom: 7.2,
    rings: [[
      [-77.55, 37.1], [-77.45, 37.55], [-77.5, 37.95], [-77.4, 38.35], [-77.2, 38.55], [-76.95, 38.3], [-76.55, 38.15], [-76.25, 37.9],
      [-76.25, 37.55], [-76.3, 37.1], [-76.0, 36.92], [-76.3, 36.75], [-76.85, 36.7], [-77.3, 36.85], [-77.55, 37.1],
    ]],
    wiki: 'Powhatan Confederacy',
  },
  {
    id: 'monacan',
    name: 'Monacan Indian Nation',
    altNames: ['Monacan', 'Manakin'],
    scope: 'nation',
    region: 'chesapeake',
    languageFamily: 'Siouan (Eastern Siouan)',
    homeland: 'The Piedmont and Blue Ridge along the upper James and Rivanna Rivers, west of the fall line; today centred on Bear Mountain, Amherst County.',
    lede: 'A Siouan-speaking nation of the Piedmont, beyond the falls of the James, and the Powhatan nations’ western neighbours and rivals. Their towns included Rassawek, where the Rivanna meets the James.',
    governance: 'A confederacy of Piedmont towns in 1607; today a chief and tribal council, with the tribal centre at Bear Mountain.',
    lifeways: 'Towns on the river floodplains, farming, and earth burial mounds such as the Rapidan and Rivanna mounds; the St. Paul’s mission school at Bear Mountain was the centre of the community through the twentieth century.',
    treaties: [{ year: '1677 · 1680', name: 'Treaty of Middle Plantation', note: 'The Monacan (Manakin) were added to the treaty in its 1680 extension.' }],
    recognition: [
      { year: '1989', status: 'Recognized by the Commonwealth of Virginia.' },
      { year: '2018', status: 'Federally recognized by the Thomasina E. Jordan Act.' },
    ],
    center: [-78.8, 37.68],
    zoom: 8,
    rings: [[
      [-79.6, 37.4], [-79.4, 37.9], [-78.8, 38.3], [-78.3, 38.2], [-77.7, 37.7], [-77.65, 37.45], [-78.2, 37.3], [-78.9, 37.25], [-79.6, 37.4],
    ]],
    wiki: 'Monacan Indian Nation',
  },
  {
    id: 'nanticoke-piscataway',
    name: 'Nanticoke & Piscataway',
    altNames: ['Nanticoke', 'Piscataway', 'Conoy', 'Piscataway Conoy'],
    scope: 'nation',
    region: 'chesapeake',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Nanticoke; Piscataway (Conoy)',
    homeland: 'The Nanticoke River on the Eastern Shore of Maryland and Delaware, and the northern Potomac and Patuxent shores of southern Maryland.',
    lede: 'The Algonquian nations of the upper Chesapeake: the Nanticoke on the Eastern Shore, and the Piscataway, whose tayac (paramount chief) led a chiefdom on the Maryland side of the Potomac when the Ark and the Dove arrived in 1634.',
    governance: 'The Piscataway tayac ruled over allied towns; the Nanticoke had their own paramount chief. Both nations today have elected chiefs and councils.',
    lifeways: 'Fishing and oystering on the Bay and its rivers, farming, and wampum and shell trade across the Chesapeake.',
    treaties: [
      { year: '1634', name: 'Maryland colonists at St. Mary’s', note: 'The Piscataway tayac Kittamaquund allied with the new colony of Maryland.' },
      { year: '1740s', name: 'Nanticoke move north', note: 'Many Nanticoke later left Maryland for Pennsylvania and New York, under the protection of the Haudenosaunee.' },
    ],
    recognition: [
      { year: '1881', status: 'The Nanticoke Indian Association’s community in Sussex County, Delaware, was recognised by the State of Delaware.' },
      { year: '2012', status: 'The Piscataway Indian Nation and the Piscataway Conoy Tribe recognized by the State of Maryland.' },
    ],
    center: [-76.45, 38.5],
    zoom: 7.8,
    rings: [
      [[-75.95, 38.75], [-75.55, 38.75], [-75.55, 38.35], [-75.85, 38.15], [-76.05, 38.25], [-76.0, 38.5], [-75.95, 38.75]],
      [[-77.1, 38.85], [-76.7, 38.85], [-76.55, 38.55], [-76.45, 38.3], [-76.75, 38.25], [-77.05, 38.45], [-77.15, 38.65], [-77.1, 38.85]],
    ],
    wiki: 'Nanticoke people',
  },
]

// --- North America ------------------------------------------------------------------------

const NORTH_AMERICA: IndigenousNation[] = [
  {
    id: 'haudenosaunee',
    name: 'Haudenosaunee (Iroquois Confederacy)',
    altNames: ['Haudenosaunee', 'Iroquois', 'Six Nations', 'Mohawk', 'Oneida', 'Onondaga', 'Cayuga', 'Seneca', 'Tuscarora'],
    scope: 'confederacy',
    region: 'north-america',
    languageFamily: 'Iroquoian',
    homeland: 'From the Hudson to the Niagara across today’s upstate New York, the “Longhouse” of the Five (later Six) Nations.',
    lede: 'The People of the Longhouse: the Mohawk, Oneida, Onondaga, Cayuga and Seneca, joined by the Tuscarora in the 1720s, bound by the Great Law of Peace.',
    governance: 'The Grand Council of fifty hereditary chiefs (hoyane) meets at Onondaga; clan mothers choose and can remove the chiefs.',
    lifeways: 'Longhouse towns with fields of the Three Sisters (corn, beans, squash), fishing on the lakes, and a vast diplomatic and trade network.',
    treaties: [
      { year: '1613', name: 'Two Row Wampum (Kaswentha)', note: 'Remembered as the agreement with the Dutch: two vessels travelling side by side, neither steering the other.' },
      { year: '1794', name: 'Treaty of Canandaigua', note: 'Peace and friendship between the United States and the Six Nations; the US still sends its annual cloth.' },
    ],
    recognition: [{ year: 'today', status: 'Several federally recognized nations in New York, Wisconsin and Oklahoma, and the Six Nations of the Grand River and Akwesasne in Canada.' }],
    center: [-76.15, 43.0],
    zoom: 6,
    rings: [[[-79.8, 42.0], [-79.8, 43.2], [-77.0, 43.35], [-76.2, 43.55], [-75.8, 44.4], [-74.4, 45.0], [-73.6, 44.6], [-73.9, 43.2], [-74.6, 42.5], [-76.0, 42.0], [-79.8, 42.0]]],
    wiki: 'Iroquois',
  },
  {
    id: 'lenape',
    name: 'Lenape (Lenni-Lenape)',
    altNames: ['Lenape', 'Lenni-Lenape', 'Delaware', 'Munsee', 'Unami', 'Lenapehoking'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Munsee and Unami',
    homeland: 'Lenapehoking: the Delaware River valley, New Jersey, eastern Pennsylvania, Manhattan and the lower Hudson.',
    lede: 'The people of Lenapehoking, whose homeland included the island of Manhattan and the Delaware valley. Pushed west in stages, their descendants now live in Oklahoma, Wisconsin and Ontario.',
    governance: 'Autonomous towns led by sachems, organised by matrilineal clans (Turtle, Turkey and Wolf).',
    lifeways: 'Seasonal towns on the rivers and coasts, farming, fishing and shellfish gathering.',
    treaties: [
      { year: '1682', name: 'Treaty of Shackamaxon', note: 'William Penn’s remembered treaty of friendship with Tamanend, under the elm at Shackamaxon.' },
      { year: '1737', name: 'Walking Purchase', note: 'A fraudulent land deal that took about 1,200,000 acres of the Lenape homeland.' },
      { year: '1778', name: 'Treaty of Fort Pitt', note: 'The first written treaty between the United States and a Native nation.' },
    ],
    recognition: [{ year: 'today', status: 'The Delaware Nation and the Delaware Tribe of Indians (Oklahoma), the Stockbridge-Munsee Community (Wisconsin), and Munsee and Moravian Delaware First Nations in Ontario.' }],
    center: [-75.0, 40.3],
    zoom: 6.5,
    rings: [[[-75.9, 39.3], [-75.5, 40.0], [-75.6, 40.8], [-75.0, 41.6], [-74.0, 41.6], [-73.8, 40.9], [-74.0, 40.4], [-74.0, 39.7], [-74.9, 38.95], [-75.4, 39.2], [-75.9, 39.3]]],
    wiki: 'Lenape',
  },
  {
    id: 'wampanoag',
    name: 'Wampanoag',
    altNames: ['Wôpanâak', 'Mashpee Wampanoag', 'Aquinnah Wampanoag', 'People of the First Light'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Wôpanâak (Massachusett)',
    homeland: 'Southeastern Massachusetts, Cape Cod, Martha’s Vineyard (Noepe) and Nantucket.',
    lede: 'The People of the First Light, who met the Mayflower in 1620. The sachem Ousamequin (Massasoit) made the alliance with Plymouth; his son Metacom (King Philip) led the war of 1675–76.',
    governance: 'Sachems over allied communities under a great sachem; today tribal councils of the Mashpee and Aquinnah Wampanoag.',
    lifeways: 'Coastal farming, fishing, shellfish and whaling; the Wôpanâak language, unspoken for a century, is being reclaimed.',
    treaties: [
      { year: '1621', name: 'Alliance with Plymouth', note: 'Ousamequin’s mutual-defence pact with the Plymouth colonists.' },
      { year: '1675–1676', name: 'King Philip’s War', note: 'Metacom’s war against the New England colonies, one of the deadliest in American history.' },
    ],
    recognition: [
      { year: '1987', status: 'Wampanoag Tribe of Gay Head (Aquinnah) federally recognized.' },
      { year: '2007', status: 'Mashpee Wampanoag Tribe federally recognized.' },
    ],
    center: [-70.65, 41.75],
    zoom: 7.5,
    rings: [[[-71.4, 41.95], [-71.1, 42.15], [-70.7, 42.05], [-70.0, 41.95], [-69.95, 41.6], [-70.0, 41.25], [-70.85, 41.3], [-71.2, 41.6], [-71.4, 41.95]]],
    wiki: 'Wampanoag',
  },
  {
    id: 'narragansett',
    name: 'Narragansett',
    altNames: ['Narragansett Indian Tribe'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Narragansett',
    homeland: 'The west shore of Narragansett Bay, in today’s Rhode Island.',
    lede: 'The strongest nation of southern New England in the early 1600s. Roger Williams lived among them and wrote “A Key into the Language of America” (1643) from their language.',
    governance: 'Paired sachems, such as Canonicus and his nephew Miantonomi; today an elected chief sachem and tribal council.',
    lifeways: 'Farming, fishing, and the making of wampum from quahog and whelk shell.',
    treaties: [
      { year: '1675', name: 'Great Swamp Fight', note: 'Colonial forces attacked the Narragansett winter fort in December 1675, during King Philip’s War.' },
      { year: '1978', name: 'Rhode Island Indian Claims Settlement', note: 'Settled the tribe’s land claim and returned about 1,800 acres.' },
    ],
    recognition: [{ year: '1983', status: 'Narragansett Indian Tribe federally recognized.' }],
    center: [-71.6, 41.6],
    zoom: 8.5,
    rings: [[[-71.85, 41.35], [-71.4, 41.45], [-71.45, 41.85], [-71.75, 41.95], [-71.8, 41.6], [-71.85, 41.35]]],
    wiki: 'Narragansett people',
  },
  {
    id: 'pequot',
    name: 'Pequot',
    altNames: ['Mashantucket Pequot', 'Eastern Pequot'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Mohegan-Pequot',
    homeland: 'The Thames and Mystic Rivers of southeastern Connecticut.',
    lede: 'A powerful trading nation of the Connecticut coast, nearly destroyed in the Pequot War. The Mashantucket Pequot rebuilt their nation on a reservation set aside in 1666.',
    governance: 'Sachems such as Sassacus in the 1630s; today an elected tribal council.',
    lifeways: 'Coastal farming and fishing, and wampum trade with the Dutch on Long Island Sound.',
    treaties: [
      { year: '1636–1638', name: 'Pequot War', note: 'Including the Mystic massacre of 1637.' },
      { year: '1638', name: 'Treaty of Hartford', note: 'Declared the Pequot nation dissolved and forbade the use of its name.' },
    ],
    recognition: [
      { year: '1983', status: 'Mashantucket Pequot Tribal Nation federally recognized by Act of Congress.' },
      { year: 'today', status: 'The Eastern Pequot Tribal Nation is recognized by the State of Connecticut.' },
    ],
    center: [-72.0, 41.45],
    zoom: 9,
    rings: [[[-72.3, 41.3], [-71.85, 41.32], [-71.8, 41.6], [-72.05, 41.7], [-72.3, 41.55], [-72.3, 41.3]]],
    wiki: 'Pequots',
  },
  {
    id: 'mikmaq',
    name: 'Mi’kmaq',
    altNames: ['Mi\'kmaq', 'Mikmaq', 'Micmac', 'Mi’kma’ki', 'Lnu'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Algonquian (Eastern Algonquian)',
    language: 'Mi’kmawi’simk',
    homeland: 'Mi’kma’ki: Nova Scotia, Prince Edward Island, eastern New Brunswick and the Gaspé.',
    lede: 'The people of Mi’kma’ki, among the first in North America to meet Europeans, and a maritime nation of canoes that crossed the Gulf of St Lawrence.',
    governance: 'Seven districts under the Grand Council (Sante’ Mawio’mi), with a Grand Chief (Kji-Saqamaw); today band councils as well.',
    lifeways: 'Fishing, eeling, moose hunting and seasonal movement between coast and interior.',
    treaties: [
      { year: '1725–1779', name: 'Peace and Friendship Treaties', note: 'Treaties with the British Crown that ceded no land; upheld by the Supreme Court of Canada in R v Marshall (1999).' },
    ],
    recognition: [{ year: '1999', status: 'R v Marshall affirmed Mi’kmaq treaty rights to fish and trade.' }],
    center: [-63.5, 45.6],
    zoom: 6,
    rings: [[[-66.9, 44.6], [-64.0, 45.2], [-64.8, 46.5], [-65.0, 47.9], [-64.4, 49.1], [-61.5, 47.6], [-60.0, 46.9], [-59.8, 45.8], [-61.0, 45.2], [-63.5, 44.4], [-65.8, 43.4], [-66.9, 44.6]]],
    wiki: 'Mi\'kmaq',
  },
  {
    id: 'cherokee',
    name: 'Cherokee (Aniyunwiya)',
    altNames: ['Cherokee', 'Aniyunwiya', 'Tsalagi', 'Eastern Band of Cherokee', 'Cherokee Nation', 'United Keetoowah Band'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Iroquoian',
    language: 'Cherokee (Tsalagi)',
    homeland: 'The southern Appalachians: western North and South Carolina, north Georgia, east Tennessee.',
    lede: 'The Principal People of the southern mountains. Sequoyah’s syllabary (1821) made them a literate nation within a few years, with their own newspaper, the Cherokee Phoenix.',
    governance: 'Town councils, then a constitutional republic from 1827 with a principal chief and legislature.',
    lifeways: 'Mountain towns on the rivers, farming, hunting and river cane basketry.',
    treaties: [
      { year: '1785', name: 'Treaty of Hopewell', note: 'The first treaty between the Cherokee and the United States.' },
      { year: '1832', name: 'Worcester v. Georgia', note: 'The Supreme Court upheld Cherokee sovereignty; it was not enforced.' },
      { year: '1835', name: 'Treaty of New Echota', note: 'Signed by a minority faction; used to force removal on the Trail of Tears (1838–39).' },
    ],
    recognition: [{ year: 'today', status: 'Three federally recognized tribes: the Cherokee Nation, the Eastern Band of Cherokee Indians and the United Keetoowah Band.' }],
    center: [-83.5, 35.3],
    zoom: 6.5,
    rings: [[[-85.8, 34.0], [-85.5, 35.4], [-84.0, 36.6], [-81.8, 36.6], [-81.5, 35.4], [-82.8, 34.4], [-84.0, 33.8], [-85.8, 34.0]]],
    wiki: 'Cherokee',
  },
  {
    id: 'muscogee',
    name: 'Muscogee (Creek)',
    altNames: ['Muscogee', 'Mvskoke', 'Creek', 'Creek Confederacy'],
    scope: 'confederacy',
    region: 'north-america',
    languageFamily: 'Muskogean',
    language: 'Mvskoke',
    homeland: 'The river valleys of Georgia and Alabama: the Chattahoochee, Flint, Coosa and Tallapoosa.',
    lede: 'A confederacy of Upper and Lower towns along the rivers of the Southeast, heirs of the Mississippian mound-building chiefdoms.',
    governance: 'Self-governing towns (talwa) with their own mekko, gathered in a national council.',
    lifeways: 'Towns around a square ground, farming the river bottoms, and the Green Corn ceremony (Posketv).',
    treaties: [
      { year: '1790', name: 'Treaty of New York', note: 'Alexander McGillivray’s treaty with the Washington administration.' },
      { year: '1814', name: 'Treaty of Fort Jackson', note: 'After the Creek War: about 23 million acres taken.' },
      { year: '2020', name: 'McGirt v. Oklahoma', note: 'The Supreme Court held that the Muscogee reservation was never disestablished.' },
    ],
    recognition: [{ year: 'today', status: 'The Muscogee (Creek) Nation in Oklahoma and the Poarch Band of Creek Indians in Alabama.' }],
    center: [-85.3, 32.4],
    zoom: 6.5,
    rings: [[[-87.6, 31.0], [-87.2, 33.6], [-85.6, 34.0], [-83.5, 33.4], [-82.4, 32.0], [-84.0, 31.0], [-85.6, 30.8], [-87.6, 31.0]]],
    wiki: 'Muscogee',
  },
  {
    id: 'seminole',
    name: 'Seminole',
    altNames: ['Seminole Tribe of Florida', 'Miccosukee', 'Seminole Nation of Oklahoma'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Muskogean',
    language: 'Mikasuki and Muscogee',
    homeland: 'The Florida peninsula, from the northern hammocks to the Everglades.',
    lede: 'Formed in eighteenth-century Florida from Muscogee and other peoples, with Black Seminole allies. They fought three wars against the United States and were never defeated.',
    governance: 'Bands under chiefs such as Osceola and Micanopy; today elected tribal councils.',
    lifeways: 'Chickee camps in the Everglades, hunting, fishing, and the patchwork clothing of the Seminole.',
    treaties: [
      { year: '1823', name: 'Treaty of Moultrie Creek', note: 'Confined the Seminole to a reservation in central Florida.' },
      { year: '1817–1858', name: 'Seminole Wars', note: 'Three wars; the second (1835–42) was the costliest Indian war the United States fought.' },
    ],
    recognition: [
      { year: '1957', status: 'Seminole Tribe of Florida federally recognized.' },
      { year: '1962', status: 'Miccosukee Tribe of Indians of Florida federally recognized.' },
    ],
    center: [-81.4, 27.5],
    zoom: 6.5,
    rings: [[[-83.5, 30.6], [-81.5, 30.6], [-80.6, 28.5], [-80.3, 26.0], [-81.2, 25.2], [-81.8, 26.4], [-82.7, 28.0], [-82.9, 29.3], [-83.5, 30.6]]],
    wiki: 'Seminole',
  },
  {
    id: 'chickasaw',
    name: 'Chickasaw',
    altNames: ['Chikasha'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Muskogean',
    language: 'Chickasaw',
    homeland: 'Northern Mississippi, west Tennessee and northwest Alabama.',
    lede: 'A nation renowned as warriors and traders of the Mid-South. Their homeland was taken by the Treaty of Pontotoc Creek, and they were removed west to Indian Territory from 1837.',
    governance: 'A paramount minko with town chiefs; today a governor and legislature of the Chickasaw Nation.',
    lifeways: 'Farming towns on the uplands, hunting, and a long alliance with the British against the French.',
    treaties: [
      { year: '1832', name: 'Treaty of Pontotoc Creek', note: 'Ceded the Chickasaw homeland east of the Mississippi.' },
      { year: '1837', name: 'Treaty of Doaksville', note: 'Settled the Chickasaw among the Choctaw in Indian Territory.' },
    ],
    recognition: [{ year: 'today', status: 'The Chickasaw Nation, Oklahoma.' }],
    center: [-88.9, 34.6],
    zoom: 6.5,
    rings: [[[-90.3, 34.0], [-90.0, 35.8], [-88.0, 36.4], [-87.8, 35.0], [-88.2, 33.6], [-89.6, 33.4], [-90.3, 34.0]]],
    wiki: 'Chickasaw',
  },
  {
    id: 'choctaw',
    name: 'Choctaw',
    altNames: ['Chahta', 'Choctaw Nation of Oklahoma', 'Mississippi Band of Choctaw'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Muskogean',
    language: 'Choctaw (Chahta)',
    homeland: 'Central and southern Mississippi and western Alabama, around the mother mound of Nanih Waiya.',
    lede: 'The first nation removed under the Indian Removal Act. In 1847, barely fifteen years after their own Trail of Tears, the Choctaw sent money to relieve the Irish famine.',
    governance: 'Three districts under their chiefs; today a chief and tribal council.',
    lifeways: 'Farming, stickball (the “little brother of war”) and river-cane crafts.',
    treaties: [
      { year: '1830', name: 'Treaty of Dancing Rabbit Creek', note: 'Ceded the remaining Choctaw homeland in Mississippi; removal began in 1831.' },
    ],
    recognition: [
      { year: '1945', status: 'Mississippi Band of Choctaw Indians federally recognized.' },
      { year: 'today', status: 'The Choctaw Nation of Oklahoma and the Jena Band of Choctaw in Louisiana.' },
    ],
    center: [-89.5, 32.4],
    zoom: 6.5,
    rings: [[[-91.2, 31.0], [-90.8, 33.3], [-89.0, 33.6], [-88.2, 32.8], [-88.4, 31.0], [-89.6, 30.6], [-91.2, 31.0]]],
    wiki: 'Choctaw',
  },
  {
    id: 'ojibwe',
    name: 'Ojibwe (Anishinaabe)',
    altNames: ['Ojibwe', 'Ojibwa', 'Chippewa', 'Anishinaabe', 'Anishinaabeg', 'Saulteaux', 'Three Fires Confederacy'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Algonquian (Central Algonquian)',
    language: 'Anishinaabemowin',
    homeland: 'Around the upper Great Lakes: Lake Superior and Lake Huron, from Michigan and Ontario to Minnesota and Manitoba.',
    lede: 'One of the largest Indigenous nations in North America. With the Odawa and Potawatomi they formed the Council of Three Fires; their migration story follows the sacred megis shell west to the lands where food grows on water: wild rice.',
    governance: 'Bands led by ogimaag, organised by doodem (clan); today many First Nations and federally recognized tribes.',
    lifeways: 'Wild rice (manoomin), maple sugar, fishing, birchbark canoes and the Midewiwin society.',
    treaties: [
      { year: '1836 · 1837 · 1842 · 1854', name: 'Great Lakes ceded-territory treaties', note: 'Lands ceded to the United States with hunting, fishing and gathering rights reserved, upheld by the courts since the 1970s.' },
      { year: '1873', name: 'Treaty 3', note: 'The North-West Angle Treaty with Canada.' },
    ],
    recognition: [{ year: 'today', status: 'Over 150 bands and First Nations in Canada and 20-plus federally recognized tribes in the United States.' }],
    center: [-90.0, 47.8],
    zoom: 5,
    rings: [[[-96.5, 46.5], [-95.5, 49.0], [-92.5, 50.5], [-88.0, 50.0], [-84.0, 48.0], [-82.0, 46.0], [-84.5, 45.5], [-86.0, 46.0], [-90.0, 46.3], [-92.5, 45.3], [-95.0, 45.5], [-96.5, 46.5]]],
    wiki: 'Ojibwe',
  },
  {
    id: 'lakota',
    name: 'Lakota / Oceti Sakowin',
    altNames: ['Lakota', 'Dakota', 'Nakota', 'Oceti Sakowin', 'Seven Council Fires', 'Sioux'],
    scope: 'confederacy',
    region: 'north-america',
    languageFamily: 'Siouan',
    language: 'Lakota, Dakota and Nakota',
    homeland: 'The northern Great Plains, with He Sápa, the Black Hills, at its heart.',
    lede: 'The Seven Council Fires of the Dakota, Nakota and Lakota peoples. The Lakota held the northern Plains against the United States in the 1860s and 1870s, through Red Cloud’s War and the Little Bighorn.',
    governance: 'Seven council fires, each of self-governing bands (tiyospaye); today tribal governments such as those of Pine Ridge, Rosebud and Standing Rock.',
    lifeways: 'Buffalo hunting on horseback, tipi camps, and ceremonies such as the Sun Dance.',
    treaties: [
      { year: '1851', name: 'Treaty of Fort Laramie (1851)', note: 'Set out the territories of the northern Plains nations.' },
      { year: '1868', name: 'Treaty of Fort Laramie (1868)', note: 'Created the Great Sioux Reservation and guaranteed the Black Hills.' },
      { year: '1980', name: 'United States v. Sioux Nation of Indians', note: 'The Supreme Court ruled the Black Hills were taken illegally; the Lakota have refused the money.' },
    ],
    recognition: [{ year: 'today', status: 'Many federally recognized Dakota, Nakota and Lakota tribes in the United States, and First Nations in Canada.' }],
    center: [-101.0, 44.0],
    zoom: 5.5,
    rings: [[[-104.5, 42.0], [-104.5, 46.0], [-102.0, 46.6], [-98.5, 46.0], [-96.6, 45.0], [-96.6, 43.0], [-98.5, 42.0], [-101.5, 41.5], [-104.5, 42.0]]],
    wiki: 'Sioux',
  },
  {
    id: 'dine',
    name: 'Diné (Navajo)',
    altNames: ['Diné', 'Navajo', 'Navajo Nation', 'Dinétah', 'Diné Bikéyah'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Athabaskan (Na-Dené)',
    language: 'Diné bizaad',
    homeland: 'Diné Bikéyah, between the four sacred mountains of the Four Corners.',
    lede: 'The largest reservation nation in the United States. The Diné were forced on the Long Walk to Bosque Redondo in 1864 and returned home under the treaty of 1868. In the Second World War, Navajo Code Talkers carried the Marines’ messages in their language.',
    governance: 'Clan-based communities and headmen; the Navajo Nation Council since 1923, with a three-branch government since 1989.',
    lifeways: 'Sheep herding, weaving, the hogan, and the Blessingway ceremonies.',
    treaties: [{ year: '1868', name: 'Treaty of Bosque Redondo', note: 'Signed on 1 June 1868; it ended the Bosque Redondo internment and returned the Diné to their homeland.' }],
    recognition: [{ year: 'today', status: 'The Navajo Nation, the largest reservation in the United States.' }],
    center: [-109.6, 36.1],
    zoom: 6.5,
    rings: [[[-111.8, 35.0], [-111.6, 37.0], [-109.0, 37.4], [-107.4, 36.9], [-107.2, 35.5], [-108.5, 34.8], [-110.5, 34.6], [-111.8, 35.0]]],
    wiki: 'Navajo',
  },
  {
    id: 'hopi',
    name: 'Hopi',
    altNames: ['Hopituh Shi-nu-mu', 'Hopi Tribe'],
    scope: 'local',
    region: 'north-america',
    languageFamily: 'Uto-Aztecan',
    language: 'Hopi',
    homeland: 'The three mesas of northeastern Arizona, surrounded by the Navajo Nation.',
    lede: 'Ancestral Puebloan farmers whose village of Oraibi, on Third Mesa, is among the oldest continuously inhabited settlements in North America.',
    governance: 'Self-governing villages led by kikmongwi; the Hopi Tribal Council since 1936.',
    lifeways: 'Dry farming of blue corn, the katsina ceremonies, and pottery, basketry and carving.',
    treaties: [{ year: '1882', name: 'Hopi Reservation', note: 'Set aside by executive order.' }],
    recognition: [{ year: '1936', status: 'Hopi constitution and tribal council.' }],
    center: [-110.45, 35.85],
    zoom: 8.5,
    rings: [[[-111.0, 35.6], [-110.9, 36.3], [-110.2, 36.3], [-109.95, 35.75], [-110.3, 35.5], [-111.0, 35.6]]],
    wiki: 'Hopi',
  },
  {
    id: 'nez-perce',
    name: 'Nez Perce (Nimiipuu)',
    altNames: ['Nimiipuu', 'Nez Perce', 'Niimíipuu'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Sahaptian',
    language: 'Nez Perce (Niimiipuutímt)',
    homeland: 'The Clearwater, Salmon, Snake and Wallowa country of Idaho, Oregon and Washington.',
    lede: 'The people who guided and fed the Lewis and Clark expedition in 1805, and whose bands under Chief Joseph made the fighting retreat of 1877 toward Canada.',
    governance: 'Independent bands with headmen; today the Nez Perce Tribal Executive Committee.',
    lifeways: 'Salmon fishing, camas digging, and the breeding of the Appaloosa horse.',
    treaties: [
      { year: '1855', name: 'Treaty of Walla Walla', note: 'Set a large reservation.' },
      { year: '1863', name: '“Steal Treaty”', note: 'Cut the reservation by about 90 percent; the non-treaty bands refused it.' },
      { year: '1877', name: 'Nez Perce War', note: '“From where the sun now stands, I will fight no more forever.”' },
    ],
    recognition: [{ year: 'today', status: 'Nez Perce Tribe (Idaho) and the Colville Confederated Tribes (Washington).' }],
    center: [-116.4, 45.8],
    zoom: 6.5,
    rings: [[[-118.0, 45.0], [-118.2, 46.6], [-116.5, 47.0], [-114.8, 46.6], [-114.6, 45.5], [-116.2, 44.6], [-118.0, 45.0]]],
    wiki: 'Nez Perce',
  },
  {
    id: 'coast-salish',
    name: 'Coast Salish',
    altNames: ['Salish', 'Duwamish', 'Suquamish', 'Lummi', 'Musqueam', 'Squamish', 'Tsleil-Waututh', 'Puyallup', 'Nisqually'],
    scope: 'confederacy',
    region: 'north-america',
    languageFamily: 'Salishan',
    language: 'Lushootseed, Halkomelem, Straits Salish and others',
    homeland: 'The Salish Sea: Puget Sound, the Strait of Georgia and the lower Fraser River.',
    lede: 'Many nations of the Salish Sea, from the Squamish and Musqueam at Vancouver to the Duwamish and Suquamish of Chief Seattle at Puget Sound.',
    governance: 'Autonomous villages linked by kinship and potlatch; today many tribes and First Nations.',
    lifeways: 'Cedar plankhouses, salmon and shellfish, cedar canoes and the Canoe Journeys.',
    treaties: [
      { year: '1854–1855', name: 'Treaties of Medicine Creek and Point Elliott', note: 'Reserved the right of taking fish at usual and accustomed grounds.' },
      { year: '1974', name: 'Boldt decision', note: 'United States v. Washington upheld the treaty tribes’ right to half the harvestable salmon.' },
    ],
    recognition: [{ year: 'today', status: 'Dozens of federally recognized tribes in Washington and First Nations in British Columbia.' }],
    center: [-122.8, 48.6],
    zoom: 6.5,
    rings: [[[-123.5, 47.0], [-124.6, 48.2], [-123.8, 49.3], [-124.2, 50.0], [-122.6, 49.9], [-121.6, 49.3], [-121.8, 47.8], [-122.3, 47.0], [-123.5, 47.0]]],
    wiki: 'Coast Salish',
  },
  {
    id: 'tlingit',
    name: 'Tlingit',
    altNames: ['Lingít', 'Tlingit & Haida'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Na-Dené',
    language: 'Lingít',
    homeland: 'The islands and fjords of Southeast Alaska, Lingít Aaní.',
    lede: 'Sea-going clans of the Alaska panhandle, who fought the Russian-American Company at Sitka in 1802 and 1804.',
    governance: 'Matrilineal clans of the Raven and Eagle/Wolf moieties; today the Central Council of the Tlingit & Haida Indian Tribes of Alaska.',
    lifeways: 'Clan houses, totem poles, Chilkat weaving, salmon and the trade over the mountain passes.',
    treaties: [
      { year: '1804', name: 'Battle of Sitka', note: 'The Tlingit held their fort against the Russians before withdrawing.' },
      { year: '1971', name: 'Alaska Native Claims Settlement Act', note: 'Created Sealaska and village corporations in place of reservations.' },
    ],
    recognition: [{ year: 'today', status: 'Central Council of the Tlingit & Haida Indian Tribes of Alaska and other tribes.' }],
    center: [-134.6, 57.9],
    zoom: 6,
    rings: [[[-137.8, 58.3], [-136.6, 59.4], [-135.0, 59.6], [-133.2, 58.4], [-131.6, 56.4], [-130.4, 55.0], [-132.2, 55.4], [-134.0, 56.6], [-136.0, 57.6], [-137.8, 58.3]]],
    wiki: 'Tlingit',
  },
  {
    id: 'haida',
    name: 'Haida',
    altNames: ['Xaayda', 'Haida Gwaii', 'Kaigani'],
    scope: 'nation',
    region: 'north-america',
    languageFamily: 'Language isolate',
    language: 'Xaad Kíl / Xaaydaa Kil',
    homeland: 'Haida Gwaii, and the south of Prince of Wales Island in Alaska.',
    lede: 'Master carvers and canoe-builders of the islands off northern British Columbia, whose village of SG̱ang Gwaay is a World Heritage Site.',
    governance: 'Raven and Eagle clans; today the Council of the Haida Nation.',
    lifeways: 'Great cedar canoes, monumental poles, salmon and halibut.',
    treaties: [
      { year: '1993', name: 'Gwaii Haanas Agreement', note: 'Co-management of Gwaii Haanas with Canada.' },
      { year: '2024', name: 'Rights and Title Agreement', note: 'British Columbia recognised Haida Aboriginal title throughout Haida Gwaii.' },
    ],
    recognition: [{ year: '2010', status: 'Haida Gwaii Reconciliation Act; the islands’ name restored in place of the Queen Charlotte Islands.' }],
    center: [-132.2, 53.4],
    zoom: 7,
    rings: [
      [[-133.2, 53.0], [-132.9, 54.2], [-131.6, 54.0], [-131.0, 52.2], [-131.5, 52.0], [-132.6, 52.8], [-133.2, 53.0]],
      [[-133.1, 55.2], [-132.2, 55.4], [-131.9, 54.9], [-132.7, 54.7], [-133.1, 55.2]],
    ],
    wiki: 'Haida people',
  },
  {
    id: 'inuit',
    name: 'Inuit / Kalaallit',
    altNames: ['Inuit', 'Kalaallit', 'Inuit Nunangat', 'Nunavut', 'Greenlanders'],
    scope: 'nation',
    region: 'global',
    languageFamily: 'Eskimo-Aleut',
    language: 'Inuktitut, Inuinnaqtun, Kalaallisut',
    homeland: 'Inuit Nunangat and Kalaallit Nunaat: the Canadian Arctic and Greenland.',
    lede: 'The peoples of the Arctic coasts, from Alaska across Canada to Greenland, descended from the Thule who spread east about a thousand years ago.',
    governance: 'Extended family camps; today the government of Nunavut and Greenland’s self-government, Naalakkersuisut.',
    lifeways: 'Sea-ice hunting of seal, walrus and whale, the qajaq and umiaq, and the igluvigaq.',
    treaties: [
      { year: '1993', name: 'Nunavut Land Claims Agreement', note: 'The largest Indigenous land claim settlement in Canada; Nunavut became a territory in 1999.' },
      { year: '2009', name: 'Greenland Self-Government Act', note: 'Greenland took over most areas of government from Denmark; Kalaallisut became the official language.' },
    ],
    recognition: [{ year: '1979', status: 'Greenland Home Rule.' }],
    center: [-75.0, 68.0],
    zoom: 3.5,
    rings: [
      [[-141, 69.6], [-128, 70.5], [-115, 73.5], [-95, 77], [-80, 74], [-62, 66.5], [-60, 59.5], [-64, 55.5], [-77, 59], [-78, 62.5], [-88, 64], [-94, 60], [-96, 64.8], [-110, 67.8], [-125, 68.5], [-141, 69.6]],
      [[-55, 60], [-43, 59.8], [-37, 65.5], [-22, 70], [-20, 78], [-30, 83.5], [-60, 82], [-73, 78], [-68, 76], [-58, 75], [-55, 70], [-53, 66], [-55, 60]],
    ],
    wiki: 'Inuit',
  },
]

// --- Global ---------------------------------------------------------------------------------

const GLOBAL: IndigenousNation[] = [
  {
    id: 'maori',
    name: 'Māori (Aotearoa)',
    altNames: ['Maori', 'Māori', 'Aotearoa', 'Tangata whenua', 'Iwi'],
    scope: 'nation',
    region: 'global',
    languageFamily: 'Austronesian (Polynesian)',
    language: 'Te reo Māori',
    homeland: 'Aotearoa, New Zealand: Te Ika-a-Māui (North Island) and Te Waipounamu (South Island).',
    lede: 'Polynesian voyagers who reached Aotearoa by waka hourua (voyaging canoe) around the thirteenth century, and whose iwi are the tangata whenua, the people of the land.',
    governance: 'Iwi (tribes) and hapū (sub-tribes) led by rangatira; today iwi authorities and Māori seats in Parliament.',
    lifeways: 'Kūmara gardens, fishing, the marae and wharenui, carving (whakairo) and tā moko.',
    treaties: [
      { year: '1835', name: 'He Whakaputanga (Declaration of Independence)', note: 'Northern rangatira declared the sovereign independence of New Zealand.' },
      { year: '1840', name: 'Te Tiriti o Waitangi (Treaty of Waitangi)', note: 'Signed with the British Crown from 6 February 1840; its English and Māori texts differ on sovereignty.' },
    ],
    recognition: [{ year: '1975', status: 'The Waitangi Tribunal set up to hear claims of breaches of the Treaty.' }],
    center: [175.6, -38.6],
    zoom: 5,
    rings: [
      [[172.6, -34.4], [174.6, -35.8], [175.9, -37.0], [178.6, -37.6], [177.9, -39.2], [176.0, -41.6], [174.8, -41.4], [174.5, -39.8], [173.8, -39.2], [174.7, -37.5], [173.0, -35.2], [172.6, -34.4]],
      [[172.7, -40.5], [174.3, -41.2], [173.9, -42.4], [172.8, -43.7], [171.2, -44.6], [169.8, -46.4], [168.4, -46.6], [166.5, -45.8], [168.2, -44.0], [171.0, -42.5], [172.1, -40.9], [172.7, -40.5]],
    ],
    wiki: 'Māori people',
  },
  {
    id: 'sami',
    name: 'Sámi (Sápmi)',
    altNames: ['Sami', 'Saami', 'Sápmi', 'Lapland'],
    scope: 'nation',
    region: 'global',
    languageFamily: 'Uralic',
    language: 'Sámi languages (North, Lule, South, Inari, Skolt and others)',
    homeland: 'Sápmi: the north of Norway, Sweden and Finland and the Kola Peninsula of Russia.',
    lede: 'The Indigenous people of the far north of Europe, across four countries, known for reindeer herding and the joik.',
    governance: 'Siida (herding and hunting communities); today Sámi Parliaments in Norway, Sweden and Finland, and the Sámi Council.',
    lifeways: 'Reindeer herding, fishing on the coasts and fjords, duodji (handicraft) and the joik.',
    treaties: [
      { year: '1751', name: 'Lapp Codicil', note: 'Added to the border treaty between Denmark-Norway and Sweden; it kept the Sámi right to cross the new border with their herds.' },
    ],
    recognition: [
      { year: '1989', status: 'Sámi Parliament of Norway opened.' },
      { year: '1993 · 1996', status: 'Sámi Parliaments of Sweden (1993) and Finland (1996).' },
    ],
    center: [22.0, 68.3],
    zoom: 4.5,
    rings: [[[5.5, 62.5], [12.0, 64.5], [14.5, 67.5], [18.0, 69.8], [25.0, 71.1], [31.0, 70.3], [41.0, 67.8], [33.5, 66.4], [29.5, 66.9], [26.0, 66.0], [21.0, 65.0], [15.5, 62.5], [11.5, 61.8], [5.5, 62.5]]],
    wiki: 'Sámi',
  },
  {
    id: 'yolngu',
    name: 'Yolŋu',
    altNames: ['Yolngu', 'Yolŋu', 'Arnhem Land', 'Yirrkala'],
    scope: 'nation',
    region: 'global',
    languageFamily: 'Pama-Nyungan',
    language: 'Yolŋu Matha',
    homeland: 'North-east Arnhem Land, Northern Territory, Australia.',
    lede: 'The people of north-east Arnhem Land, who traded with Makassan trepang fishermen for centuries. In 1963 their Yirrkala bark petitions, the first traditional documents recognised by the Australian Parliament, opened the national land rights struggle.',
    governance: 'Clans of the Dhuwa and Yirritja moieties, with law held by senior men and women.',
    lifeways: 'Saltwater country, bark painting, the yidaki (didgeridoo) and the Garma ceremonies.',
    treaties: [
      { year: '1963', name: 'Yirrkala bark petitions', note: 'Presented to the Australian Parliament against bauxite mining on their land.' },
      { year: '1971', name: 'Milirrpum v Nabalco', note: 'The first native title case in Australia; it was lost, and led to land rights law.' },
    ],
    recognition: [{ year: '1976', status: 'Aboriginal Land Rights (Northern Territory) Act.' }],
    center: [135.9, -12.8],
    zoom: 7,
    rings: [[[134.8, -12.0], [136.0, -11.9], [137.0, -12.3], [136.6, -13.4], [135.8, -14.0], [134.9, -13.2], [134.8, -12.0]]],
    wiki: 'Yolngu',
  },
  {
    id: 'eora',
    name: 'Eora',
    altNames: ['Eora Nation', 'Gadigal', 'Cadigal', 'Sydney'],
    scope: 'local',
    region: 'global',
    languageFamily: 'Pama-Nyungan',
    language: 'Sydney language (Dharug coastal)',
    homeland: 'The coast of today’s Sydney, around Port Jackson (Warrane) and Botany Bay.',
    lede: 'The saltwater clans of Sydney Harbour, such as the Gadigal, on whose land the First Fleet landed in 1788. Bennelong and Barangaroo, and the warrior Pemulwuy, are remembered from the first years of the colony.',
    governance: 'Clans holding their own country, bound by kinship and law.',
    lifeways: 'Fishing from bark canoes with shell hooks, shellfish middens and rock engravings around the harbour.',
    treaties: [
      { year: '1788', name: 'Arrival of the First Fleet', note: 'No treaty was made; the land was claimed under terra nullius.' },
      { year: '1992', name: 'Mabo v Queensland (No 2)', note: 'The High Court of Australia rejected terra nullius and recognised native title.' },
    ],
    recognition: [{ year: 'today', status: 'The Metropolitan Local Aboriginal Land Council, and Acknowledgement of Country across Sydney.' }],
    center: [151.2, -33.86],
    zoom: 9,
    rings: [[[151.0, -33.6], [151.35, -33.6], [151.3, -34.05], [151.1, -34.1], [150.95, -33.85], [151.0, -33.6]]],
    wiki: 'Eora',
  },
]

export const INDIGENOUS_NATIONS: IndigenousNation[] = [...CHESAPEAKE, ...NORTH_AMERICA, ...GLOBAL]

const BY_ID = new Map(INDIGENOUS_NATIONS.map((n) => [n.id, n]))

export function findNation(id: string): IndigenousNation | undefined {
  return BY_ID.get(id)
}

export type NationProps = {
  id: string
  name: string
  scope: NationScope
  tint: string
  /** 0 local, 1 nation, 2 confederacy: smaller drawn last, on top. */
  rank: number
}

const SCOPE_RANK: Record<NationScope, number> = { local: 0, nation: 1, confederacy: 2 }

export const nationTint = (n: IndigenousNation) => NATION_TINTS[INDIGENOUS_NATIONS.indexOf(n) % NATION_TINTS.length]

/** Every curated homeland as GeoJSON, confederacies first so local nations draw over them. */
export function nationPolygons(): FeatureCollection<MultiPolygon, NationProps> {
  const features = [...INDIGENOUS_NATIONS]
    .sort((a, b) => SCOPE_RANK[b.scope] - SCOPE_RANK[a.scope])
    .map(
      (n): Feature<MultiPolygon, NationProps> => ({
        type: 'Feature',
        id: n.id,
        properties: { id: n.id, name: n.name, scope: n.scope, tint: nationTint(n), rank: SCOPE_RANK[n.scope] },
        geometry: { type: 'MultiPolygon', coordinates: n.rings.map((r) => [r]) },
      }),
    )
  return { type: 'FeatureCollection', features }
}

/** One label point per nation, at its centre. */
export function nationLabels(): FeatureCollection<Point, NationProps> {
  return {
    type: 'FeatureCollection',
    features: INDIGENOUS_NATIONS.map((n) => ({
      type: 'Feature',
      properties: { id: n.id, name: n.name, scope: n.scope, tint: nationTint(n), rank: SCOPE_RANK[n.scope] },
      geometry: { type: 'Point', coordinates: n.center },
    })),
  }
}

export const scopeRank = (n: IndigenousNation) => SCOPE_RANK[n.scope]
