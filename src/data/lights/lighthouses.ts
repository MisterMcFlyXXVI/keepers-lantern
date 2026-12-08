import { LIGHTHOUSES_NORTH } from './lighthousesNorth'
import { LIGHTHOUSES_SOUTH } from './lighthousesSouth'
import type { Lighthouse } from '../types'

/**
 * Lights of the world. Characteristics follow chart notation:
 * Fl = flashing, Fl (n) = group flashing, Oc = occulting, F = fixed, W/R/G = colour,
 * and the trailing figure is the period in seconds. Where a dimension could not be
 * confirmed it is left out rather than guessed.
 */
/**
 * How a light is drawn when its flash pattern is not shown:
 * 'lit' has a charted characteristic; 'historical' is extinguished or retired
 * without one (a dimmed, steady pin and a "historical light" note);
 * 'unknown' is still in service but its pattern is not given here (a steady pin).
 */
export function lightState(l: Lighthouse): 'lit' | 'historical' | 'unknown' {
  if (l.extinguished || (!l.character && l.status)) return 'historical'
  return l.character ? 'lit' : 'unknown'
}

export const LIGHTHOUSES: Lighthouse[] = [
  {
    id: 'portland-head',
    name: 'Portland Head Light',
    place: 'Cape Elizabeth, Maine, USA',
    lat: 43.6231,
    lon: -70.2078,
    built: 1791,
    heightM: 24,
    focalPlaneM: 31,
    character: 'Fl W 4s',
    story:
      'First lit in January 1791 with sixteen whale-oil lamps, Portland Head is the oldest lighthouse in Maine and was completed under the new federal government that George Washington had only just formed. Its tower has been raised and lowered several times as keepers argued over whether it stood too short to clear the headland, and it became one of the most painted and photographed lights in America.',
    wreckLore:
      'On Christmas Eve 1886 the barque Annie C. Maguire drove onto the ledge directly beneath the station in a snow squall. Keeper Joshua Strout and his family rigged a ladder to the rocks and brought every soul ashore; the date of the wreck is still painted on the ledge.',
    originalIlluminant: 'Sixteen whale-oil lamps (1791)',
  },
  {
    id: 'cape-hatteras',
    name: 'Cape Hatteras Light',
    place: 'Outer Banks, North Carolina, USA',
    lat: 35.2506,
    lon: -75.5289,
    built: '16 Dec 1870',
    heightM: 60,
    focalPlaneM: 59,
    character: 'Fl W 7.5s',
    story:
      'The black-and-white barber-pole spiral guards Diamond Shoals, where the Gulf Stream meets the Labrador Current and sandbars reach fourteen miles out to sea. It is the tallest brick lighthouse in the United States. In 1999 the whole tower was rolled 2,900 feet inland on hydraulic rails to escape an eroding shoreline.',
    wreckLore:
      'These waters are called the Graveyard of the Atlantic, with well over a thousand recorded losses. The ironclad USS Monitor foundered under tow off the cape on the last night of 1862, and German U-boats sank so many tankers here in 1942 that locals called the stretch Torpedo Junction.',
    lensOrder: 'First-order Fresnel lens (1870)',
  },
  {
    id: 'la-jument',
    name: 'Phare de la Jument',
    place: 'Ushant (Ouessant), Brittany, France',
    lat: 48.4225,
    lon: -5.1336,
    built: 1911,
    heightM: 47,
    character: 'Fl (3) R 15s',
    story:
      'Built on a half-tide rock off Ushant, the most feared island in the approaches to the Channel, La Jument took seven years of work, possible only in brief windows of calm. It was paid for by a bequest from Charles-Eugène Potron, a traveller who had survived a near-wreck on these rocks. The tower is world-famous from Jean Guichard’s 1989 photograph of keeper Théodore Malgorn in the doorway as a wave swallowed the light.',
    wreckLore:
      'In June 1896 the liner Drummond Castle struck rocks in the Fromveur passage nearby and sank within minutes; only three of nearly 250 aboard survived. Ushant islanders buried the dead, and Queen Victoria sent thanks to the islands.',
  },
  {
    id: 'eddystone',
    primaryQuote: { text: 'I only wish to be there in the greatest storm that ever blew under the face of the heavens.', attribution: 'Henry Winstanley, builder of the first Eddystone Light, as his wish was reported after the Great Storm swept him and his tower away', year: '1703' },
    name: 'Eddystone Lighthouse',
    place: 'English Channel, off Plymouth, England',
    lat: 50.1803,
    lon: -4.265,
    built: '18 May 1882',
    heightM: 49,
    focalPlaneM: 41,
    character: 'Fl (2) W 10s',
    wreckLore:
      'Before any light stood here, the red rocks fourteen miles from Plymouth claimed ships so often that mariners hugged the French coast to avoid them. Winstanley himself had lost a vessel on the reef, and that loss led him to build the first tower.',
    originalIlluminant: 'Twenty-four tallow candles in Smeaton’s tower (1759)',
    notableKeeper: 'Henry Hall, 94, who swallowed molten lead fighting the fire that destroyed Rudyerd’s tower in 1755, and died days later',
    story: 'The Eddystone is a reef of red gneiss fourteen miles south-west of Plymouth, awash at high tide, and the present granite tower by James Douglass (1882) is the fourth light to stand on it. The first, built by Henry Winstanley from 1696, was an ornate timber tower hung with galleries, cranes and carved candlesticks. It was first lit in November 1698 and rebuilt taller a year later.\n\nIn November 1703 Winstanley went out to make repairs just as the Great Storm, the worst recorded in British history, swept across southern England. On the morning of 27 November nothing was left on the rock but a few iron stumps. Winstanley and everyone with him were gone. John Rudyerd’s tower of timber and stone followed in 1709 and stood for almost fifty years, until it burned down in 1755.\n\nJohn Smeaton then rethought the whole problem. Taking the oak tree as his model, he built a tower that widened at its base, of granite and Portland stone blocks dovetailed into each other and into the rock, and he developed a hydraulic lime that set under water: a forerunner of modern cement. Lit in 1759, his tower became the model for every rock lighthouse after it. When the rock beneath it began to crack, Douglass built the present tower beside it, and Smeaton’s upper part was taken down and rebuilt on Plymouth Hoe, where it still stands.',
    keepers: 'Keepers lived in three-man crews in rooms stacked one above another inside the tower, reached by ladders. In 1755 the oldest of them, Henry Hall, aged 94, fought the fire in Rudyerd’s lantern with buckets of water thrown upwards. Molten lead from the roof poured into his open mouth. He died twelve days later, and the lump of lead taken from his stomach is in the National Museum of Scotland. The light was automated in 1982, its tower now topped by a helicopter pad.',
  },
  {
    id: 'cape-horn',
    name: 'Cape Horn Light',
    place: 'Isla Hornos, Tierra del Fuego, Chile',
    lat: -55.9636,
    lon: -67.2161,
    built: 1991,
    character: 'Fl W 5s',
    story:
      'A small light station run by the Chilean Navy stands near the southern tip of Isla Hornos. A single family keeps watch for a year at a time beside a tiny chapel and the albatross monument that honours sailors lost rounding the Horn. Only a handful of lights in the world are as remote.',
    wreckLore:
      'For the square-riggers of the grain and nitrate trades, rounding the Horn westward against the westerlies could take weeks. Hundreds of ships and thousands of seamen were lost to its seas, its ice and its lee shores. Sailors who had rounded it earned the right to wear a gold earring.',
  },
  {
    id: 'split-rock',
    name: 'Split Rock Lighthouse',
    place: 'Lake Superior, Minnesota, USA',
    lat: 47.1999,
    lon: -91.3672,
    built: '31 Jul 1910',
    heightM: 16,
    focalPlaneM: 40,
    character: 'Fl W 10s',
    status: 'Retired 1969 — lit each 10 November',
    story:
      'The Mataafa Storm of November 1905 wrecked or damaged nearly thirty ships on Lake Superior. In its wake, Split Rock was built on a 130-foot cliff, with every brick and bag of cement hoisted up from the lake by derrick because no road reached the site. Its Fresnel lens floats on a bath of mercury.',
    wreckLore:
      'Every 10 November the beacon is relit at dusk and the bell is rung 29 times, once for each crewman of the Edmund Fitzgerald, which went down in a gale on the same date in 1975.',
    lensOrder: 'Third-order bivalve (“clamshell”) Fresnel lens',
    originalIlluminant: 'Incandescent oil-vapour (kerosene) lamp',
    triggeringWreck: 'The Mataafa Storm of November 1905, which wrecked or damaged some 29 ships on Lake Superior',
  },
  {
    id: 'peggys-cove',
    name: 'Peggy’s Point Lighthouse',
    place: 'Peggy’s Cove, Nova Scotia, Canada',
    lat: 44.4919,
    lon: -63.9183,
    built: 1915,
    heightM: 15,
    character: 'F G',
    story:
      'A white octagonal concrete tower on bare granite worn smooth by glaciers, Peggy’s Point marks the eastern entrance to St. Margaret’s Bay. It shows a steady green light and is among the most photographed lighthouses in Canada. For some years it even served as a small summer post office.',
    wreckLore:
      'Local tradition tells of a schooner lost on Halibut Rock, whose only survivor, a young woman named Margaret, came ashore and married into the village. Neighbours called her Peggy of the Cove. The story is folklore, but the rocks are real: visitors are still warned away from the black, wave-washed granite.',
  },
  {
    id: 'fastnet',
    name: 'Fastnet Rock Lighthouse',
    place: 'Off Cape Clear, County Cork, Ireland',
    lat: 51.3889,
    lon: -9.6031,
    built: '27 Jun 1904',
    heightM: 54,
    focalPlaneM: 49,
    character: 'Fl W 5s',
    story:
      'The present tower of interlocking Cornish granite replaced a cast-iron tower of 1854 that shook in storms. For emigrants sailing to America it was the last piece of Ireland they saw, and they called it Ireland’s Teardrop. It is the tallest lighthouse in Ireland.',
    wreckLore:
      'The rock gives its name to the Fastnet Race. In August 1979 a violent storm struck the racing fleet; 15 sailors died, and the largest peacetime rescue in Irish and British waters followed.',
    triggeringWreck: 'The American packet ship Stephen Whitney, wrecked near the Fastnet in fog in November 1847 with the loss of some 92 lives',
  },
  {
    id: 'cape-leeuwin',
    name: 'Cape Leeuwin Lighthouse',
    place: 'Augusta, Western Australia',
    lat: -34.3747,
    lon: 115.1361,
    built: 1896,
    heightM: 39,
    focalPlaneM: 56,
    character: 'Fl W 7.5s',
    story:
      'Cape Leeuwin stands where the Indian and Southern Oceans meet, at the most south-westerly point of mainland Australia. It is the tallest mainland lighthouse in the country. The cape is named after the Dutch ship Leeuwin, which charted this coast in 1622.',
    wreckLore:
      'In March 1910 the liner Pericles struck an uncharted rock just off the cape and sank within two hours. All passengers and crew reached shore in the boats; the only loss was the cargo of wool, lead and butter.',
  },
  {
    id: 'bell-rock',
    primaryQuote: { text: 'Far in the bosom of the deep, / O’er these wild shelves my watch I keep; / A ruddy gem of changeful light, / Bound on the dusky brow of night.', attribution: 'Sir Walter Scott, “Pharos Loquitur”, written in the Bell Rock visitors’ album on a voyage with the engineer Robert Stevenson', year: '1814' },
    name: 'Bell Rock Lighthouse',
    place: 'Inchcape Reef, North Sea, Scotland',
    lat: 56.4339,
    lon: -2.3872,
    built: '1 Feb 1811',
    heightM: 35,
    focalPlaneM: 28,
    character: 'Fl W 5s',
    wreckLore:
      'Legend says an abbot of Arbroath hung a warning bell on the reef and a pirate cut it down, only to wreck himself on the rock a year later; Southey retold the tale in The Inchcape Rock. The real push for a lighthouse came after the warship HMS York was lost with all hands in 1804, very likely on this reef.',
    originalIlluminant: 'Argand oil lamps with silvered parabolic reflectors, turning red and white (1811)',
    fogSignal: 'Fog bells rung by the light’s clockwork',
    triggeringWreck: 'The loss of HMS York with all hands in 1804, widely blamed on the Inchcape Rock',
    story: 'The Bell Rock, or Inchcape Rock, lies eleven miles off Arbroath on the main approach to the Firth of Forth and the Tay. It is covered by the sea for all but a few hours of each tide. Robert Stevenson, engineer to the Northern Lighthouse Board, proposed a stone tower like Smeaton’s, and many thought it impossible. Work began in August 1807.\n\nMasons could work only at the lowest tides, for a couple of hours at a time, often up to their waists in water. The first season was spent cutting the foundation pit into the rock by hand. To save the long row to and from the shore, Stevenson built a beacon house on timber legs, and the men slept in it above the waves. Each of the 2,835 granite and sandstone blocks was shaped ashore in Arbroath and dovetailed to its neighbours.\n\nThe light was first shown on 1 February 1811. More than two centuries later the masonry has never needed to be replaced, and Bell Rock is the oldest surviving sea-washed lighthouse in the world, one of the Seven Wonders of the Industrial World. Its signal tower in Arbroath is now a museum.',
    keepers: 'Three keepers lived on the rock at a time, with a fourth ashore. Signals between the tower and the shore station in Arbroath were sent by ball and flag. In 1955 an RAF helicopter on a supply run crashed into the tower, killing its crew and setting the lantern alight, and in 1987 another fire damaged the interior. The light was automated in 1988.',
  },
  {
    id: 'hook-head',
    name: 'Hook Lighthouse',
    place: 'Hook Peninsula, County Wexford, Ireland',
    lat: 52.124,
    lon: -6.9293,
    built: '13th century',
    heightM: 35,
    focalPlaneM: 46,
    character: 'Fl W 3s',
    story:
      'A medieval keep with walls up to four metres thick, Hook Tower is one of the oldest lighthouses in the world still working. Its light has guided ships into Waterford Harbour for some eight hundred years. Tradition says monks kept a beacon on the headland even before the tower was built.',
    wreckLore:
      'The saying “by Hook or by Crooke” is often linked to this headland and the village of Crooke across the harbour, where a ship could shelter depending on the wind. The rocky approaches to Waterford have wrecked ships from Norman cogs to Victorian steamers.',
    originalIlluminant: 'A beacon fire kept by monks, by tradition from the fifth century',
  },
  {
    id: 'tower-of-hercules',
    name: 'Tower of Hercules',
    place: 'A Coruña, Galicia, Spain',
    lat: 43.3858,
    lon: -8.4065,
    built: '1st–2nd century AD',
    heightM: 55,
    character: 'Fl (4) W 20s',
    wreckLore:
      'The Costa da Morte, the Coast of Death, runs west from here. In 1890 HMS Serpent was lost with all but three of her crew near Camariñas, and in 2002 the tanker Prestige broke apart off this coast, causing one of Spain’s worst oil spills.',
    story: 'The Tower of Hercules, Farum Brigantium to the Romans, stands on a headland above A Coruña in Galicia. It was raised in the late first or early second century AD, probably under Trajan. A dedication stone at its foot names the architect, Gaius Sevius Lupus of Aeminium (Coimbra, in Portugal). It is the oldest lighthouse in the world still in use.\n\nThe Roman tower was a square stone core about 34 m high, wrapped in an outer wall with a spiral ramp that let ox carts carry fuel to the fire on top. In the Middle Ages the outer shell was robbed for stone. In 1788–1791 the engineer Eustaquio Giannini restored it, encasing the Roman core in a new neoclassical shell and adding a lantern.\n\nIn legend, Hercules killed the three-bodied giant Geryon here after three days of battle and buried his head beneath the tower, and the medieval Irish Book of Invasions says Breogán built it and that his son saw Ireland from its top. The tower has been a UNESCO World Heritage Site since 2009.',
    keepers: 'Little is known of who kept the Roman fire, and for much of the Middle Ages the tower stood ruined. Since the 1790s restoration it has been tended as a modern lighthouse, burning oil and later electricity. Visitors can climb inside the eighteenth-century shell and see the Roman masonry of the core.',
  },
  {
    id: 'cape-agulhas',
    name: 'Cape Agulhas Lighthouse',
    place: 'Southernmost tip of Africa, South Africa',
    lat: -34.8297,
    lon: 20.0094,
    built: '1 Mar 1849',
    heightM: 27,
    focalPlaneM: 31,
    character: 'Fl W 5s',
    story:
      'Its design was inspired by descriptions of the Pharos of Alexandria. The second lighthouse built in South Africa stands at the true southern tip of the continent, where the Atlantic and Indian Oceans officially meet. Its name comes from the Portuguese for “needles”: early navigators found their compass needles pointed true north here.',
    wreckLore:
      'In May 1815 the East Indiaman Arniston, mistaking her position, was driven ashore near here with the loss of more than 350 lives; only six survived. The nearby village still bears her name.',
  },
  {
    id: 'cape-point',
    name: 'Cape Point Lighthouse',
    place: 'Cape Peninsula, South Africa',
    lat: -34.3567,
    lon: 18.4964,
    built: 1919,
    heightM: 9,
    focalPlaneM: 87,
    character: 'Fl (3) W 30s',
    story:
      'The original 1860 lighthouse stood so high on the peak that cloud and mist often hid it. Its replacement was built lower on the cliff, where it shines beneath the fog. It is one of the most powerful lights on the South African coast.',
    wreckLore:
      'In 1911 the Portuguese liner Lusitania struck Bellows Rock below the old light, which was hidden in fog; that loss sealed the decision to move the lighthouse. Cape Point is also where sailors most often claimed to see the Flying Dutchman, the phantom ship doomed never to round the Cape.',
  },
  {
    id: 'cape-byron',
    name: 'Cape Byron Lighthouse',
    place: 'Byron Bay, New South Wales, Australia',
    lat: -28.6386,
    lon: 153.6364,
    built: '1 Dec 1901',
    heightM: 22,
    focalPlaneM: 118,
    character: 'Fl W 15s',
    story:
      'On mainland Australia’s most easterly point, Cape Byron’s first-order lens is often described as the most powerful light in Australia. Captain Cook named the cape in 1770 after John Byron, the navigator and grandfather of the poet.',
    wreckLore:
      'The bay beneath has seen many losses. The coastal steamer Wollongbar was driven ashore in the bay by a gale in 1921, and her rusting boiler still breaks the surf at low tide.',
  },
  {
    id: 'cape-reinga',
    name: 'Cape Reinga Lighthouse',
    place: 'Te Rerenga Wairua, Northland, New Zealand',
    lat: -34.4286,
    lon: 172.6775,
    built: 1941,
    heightM: 10,
    focalPlaneM: 165,
    character: 'Fl W 12s',
    story:
      'The light looks out over the churning meeting of the Tasman Sea and the Pacific Ocean. In Māori tradition this is the place where the spirits of the dead leap from an ancient pōhutukawa tree to begin their journey home to Hawaiki.',
    wreckLore:
      'Strong currents, fog and the Columbia Bank have wrecked ships along these northern headlands since colonial times. The station replaced an earlier light on Motuopao Island, which keepers found too isolated and hard to supply.',
  },
  {
    id: 'boston-light',
    name: 'Boston Light',
    place: 'Little Brewster Island, Massachusetts, USA',
    lat: 42.3279,
    lon: -70.8902,
    built: 1783,
    heightM: 27,
    focalPlaneM: 31,
    character: 'Fl W 10s',
    story:
      'The first lighthouse in America was lit here in 1716. British troops blew it up as they left Boston in 1776, and the present tower was rebuilt in 1783. Boston Light was the last lighthouse in the United States to have an official keeper.',
    wreckLore:
      'George Worthylake, the first keeper, drowned with his wife and daughter in 1718 when their boat capsized near the island. Young Benjamin Franklin wrote a ballad about the tragedy, The Lighthouse Tragedy, and sold it on the streets of Boston.',
    notableKeeper: 'George Worthylake, the first keeper, drowned with his wife and daughter in 1718; the young Benjamin Franklin wrote a ballad about it',
    fogSignal: 'A cannon, installed in 1719: the first fog signal in America',
  },
  {
    id: 'heceta-head',
    name: 'Heceta Head Lighthouse',
    place: 'Oregon Coast, USA',
    lat: 44.1374,
    lon: -124.1281,
    built: 1894,
    heightM: 17,
    focalPlaneM: 62,
    character: 'Fl W 10s',
    story:
      'Set on a headland 205 feet above the Pacific, Heceta Head shows what is often called the strongest light on the Oregon coast. It still uses its original British-made first-order Fresnel lens. The headland is named after Bruno de Heceta, a Spanish explorer who sailed this coast in 1775.',
    wreckLore:
      'The keeper’s house is said to be haunted by “Rue”, a grey lady thought to be a keeper’s wife grieving for a lost child. The rocks offshore are home to sea lions and nesting seabirds.',
    lensOrder: 'First-order Fresnel lens (1894)',
  },
  {
    id: 'st-augustine',
    name: 'St. Augustine Lighthouse',
    place: 'Anastasia Island, Florida, USA',
    lat: 29.8853,
    lon: -81.2886,
    built: 1874,
    heightM: 50,
    focalPlaneM: 49,
    character: 'F W Fl 30s',
    story:
      'Painted in black-and-white spirals with a red lantern, the tower replaced a Spanish-era watchtower that was being undermined by the sea. Spanish watchmen kept a lookout over the oldest continuously occupied European port in the United States.',
    wreckLore:
      'In 2009 the lighthouse’s maritime archaeologists found the “Storm Wreck” offshore: a British vessel lost in 1782 carrying Loyalist families fleeing Charleston at the end of the American Revolution.',
    lensOrder: 'First-order Fresnel lens (1874)',
  },
  {
    id: 'cabo-sao-vicente',
    name: 'Cabo de São Vicente Lighthouse',
    place: 'Sagres, Algarve, Portugal',
    lat: 37.023,
    lon: -8.9967,
    built: 1846,
    heightM: 24,
    focalPlaneM: 86,
    character: 'Fl W 5s',
    story:
      'At the south-western tip of Europe, this cape was the end of the known world to the Romans and a sacred promontory long before them. One of Europe’s most powerful lights now stands within an old Franciscan convent and fort. Prince Henry the Navigator’s school is traditionally placed at nearby Sagres.',
    wreckLore:
      'Great sea battles were fought off this cape. Nelson won fame here in 1797 by breaking the line to board two Spanish ships, and the waters off the cape hold wrecks from two thousand years of shipping.',
  },
  {
    id: 'skerryvore',
    name: 'Skerryvore Lighthouse',
    place: 'Off Tiree, Inner Hebrides, Scotland',
    lat: 56.3236,
    lon: -7.1131,
    built: '1 Feb 1844',
    heightM: 48,
    focalPlaneM: 46,
    character: 'Fl W 10s',
    story:
      'Alan Stevenson, uncle of Robert Louis Stevenson, built Skerryvore on a wave-swept reef twelve miles out in the Atlantic. Its granite was brought from the Ross of Mull. Its graceful curving profile is often called the most beautiful of all rock lighthouses.',
    wreckLore:
      'Before it was lit, the Skerryvore reef was said to have claimed more than thirty ships in forty years. The work itself was perilous: a gale in the first season swept away the masons’ barracks before anyone had slept in it.',
    lensOrder: 'First-order dioptric (Fresnel) lens (1844)',
  },
  {
    id: 'cordouan',
    name: 'Phare de Cordouan',
    place: 'Gironde Estuary, France',
    lat: 45.5864,
    lon: -1.1739,
    built: 1611,
    heightM: 68,
    focalPlaneM: 60,
    character: 'Oc (2+1) WRG 12s',
    story:
      'Called the King of Lighthouses, Cordouan is a Renaissance monument at sea, with a royal apartment and a chapel inside the tower. It was begun under Henri III and finished under Henri IV. The tower was later raised, and it became a UNESCO World Heritage Site in 2021. It is the oldest lighthouse still working in France.',
    wreckLore:
      'The shifting sandbanks at the mouth of the Gironde, the gateway to Bordeaux and its wine trade, have wrecked ships for centuries. Coloured sectors of the light still guide ships through the passes.',
    lensOrder: 'The first Fresnel lens ever installed in a lighthouse (1823)',
  },
  {
    id: 'lizard',
    name: 'Lizard Lighthouse',
    place: 'Lizard Point, Cornwall, England',
    lat: 49.9597,
    lon: -5.2017,
    built: 1751,
    heightM: 19,
    focalPlaneM: 70,
    character: 'Fl W 3s',
    story:
      'On the most southerly point of mainland Britain, the Lizard is often the first light sighted by ships arriving from the Atlantic. It was first lit as a pair of coal-fired towers, and the eastern tower carries the light today.',
    wreckLore:
      'In 1907 the liner Suevic struck the Maenheere Reef nearby in fog. Lifeboat crews rescued all 456 people aboard, still one of the largest rescues in RNLI history. The stern was later cut free and given a new bow.',
  },
  {
    id: 'bishop-rock',
    name: 'Bishop Rock Lighthouse',
    place: 'Isles of Scilly, England',
    lat: 49.8728,
    lon: -6.445,
    built: '1 Sep 1858',
    heightM: 49,
    focalPlaneM: 44,
    character: 'Fl (2) W 15s',
    story:
      'Bishop Rock stands on a ledge so small that the lighthouse occupies almost all of it. A first iron tower was swept away by a storm before it could be lit. Its granite successor was later encased and raised, and a helideck was added on top. For transatlantic liners chasing the Blue Riband, the run ended here.',
    wreckLore:
      'In October 1707 Admiral Sir Cloudesley Shovell’s fleet, unsure of its longitude, ran onto the Western Rocks of Scilly. Four warships were lost along with some 1,400 men. The disaster led to the Longitude Act of 1714.',
    triggeringWreck: 'The Scilly naval disaster of 1707, when Sir Cloudesley Shovell’s fleet ran onto the western rocks with the loss of about 1,400 men',
  },
  {
    id: 'morro-havana',
    name: 'Morro Castle Lighthouse',
    place: 'Havana, Cuba',
    lat: 23.1504,
    lon: -82.3567,
    built: 1845,
    heightM: 30,
    character: 'Fl (2) W 15s',
    story:
      'The light rises from the Castillo de los Tres Reyes del Morro, the fortress built to guard the gathering place of Spain’s treasure fleets. The original watchtower was replaced in 1845 by a stone tower, which is still the emblem of the city.',
    wreckLore:
      'Every autumn the Flota de Indias gathered under these walls, laden with silver from Peru and Mexico, before running the Florida Straits for Spain. Hurricanes and corsairs made that passage the richest wreck ground in the Americas.',
  },
  {
    id: 'cape-palliser',
    name: 'Cape Palliser Light',
    place: 'Wairarapa coast, North Island, New Zealand',
    lat: -41.6136,
    lon: 175.2903,
    built: 1897,
    heightM: 18,
    character: 'Fl (2) W 20s',
    story:
      'Cape Palliser is the southernmost point of New Zealand’s North Island, where the Wairarapa coast turns west into Palliser Bay and the eastern approach to Cook Strait. Its red-and-white banded tower is a cast-iron structure, shipped out in prefabricated sections and bolted together on a ledge above the shore in 1897.\n\nVisitors reach it by a long flight of more than 250 wooden steps up the hillside. A breeding colony of New Zealand fur seals lives on the rocks below.',
    wreckLore:
      'Cook Strait’s narrow gap funnels the westerlies into some of the roughest water in the South Pacific. Before the light was built, a string of coastal traders and sailing ships came to grief on the reefs between Cape Palliser and Turakirae Head.',
  },
  {
    id: 'lindesnes',
    name: 'Lindesnes Lighthouse',
    place: 'Lindesnes, Agder, Norway',
    lat: 57.9825,
    lon: 7.0475,
    built: 1915,
    heightM: 16,
    character: 'Fl W 20s',
    focalPlaneM: 50,
    story:
      'Lindesnes is the southernmost point of mainland Norway and the site of the country’s first lighthouse. A light was first built here in 1655. That light was soon put out, and a coal fire burning in an open grate was lit again in 1725.\n\nThe present cast-iron tower dates from 1915. The old coal-fire beacon was rebuilt beside it, so the two ages of lighting stand together on the headland. The station is now a lighthouse museum.',
    wreckLore:
      'Here the Skagerrak meets the North Sea, and the meeting of currents and winds made this cape the turning point of every voyage along the Norwegian coast. Old sailors called the passage around it the hardest on the coast.',
    originalIlluminant: 'A coal fire in an open grate (1725)',
  },
  {
    id: 'skagen',
    name: 'Skagen Lighthouse (Grå Fyr)',
    place: 'Skagen Odde, Jutland, Denmark',
    lat: 57.7364,
    lon: 10.6306,
    built: 1858,
    character: 'Fl W 4s',
    heightM: 46,
    story:
      'At Grenen, the sandy point at the very top of Denmark, the Skagerrak and the Kattegat meet in a line of breaking water. Skagen has kept a light longer than almost anywhere in Scandinavia. In 1627, under Christian IV, a vippefyr was set up here: a fire basket swung up on a long lever. The whitewashed Hvide Fyr followed in 1747.\n\nThe present Grå Fyr (“Grey Light”), first lit in 1858, is one of the tallest lighthouses in Denmark. Its gallery looks over both seas at once.',
    wreckLore:
      'Skagens Rev, the shifting reef off the point, wrecked ships for centuries. The fishermen of Skagen manned the rescue boats, and the Skagen Painters of the 1880s, Michael Ancher above all, made those lifeboat crews the heroes of Danish art.',
  },
  {
    id: 'cabo-da-roca',
    name: 'Cabo da Roca Lighthouse',
    place: 'Sintra coast, Portugal',
    lat: 38.7806,
    lon: -9.4989,
    built: 1772,
    heightM: 22,
    character: 'Fl (4) W 18s',
    story:
      'Cabo da Roca is the westernmost point of mainland Europe. A monument on the cliff carries the line from Camões, Portugal’s national poet: “where the land ends and the sea begins.” The lighthouse was built in 1772 during the rebuilding of Portugal under the Marquis of Pombal, after the great Lisbon earthquake. It is one of the oldest lights on the Portuguese coast.\n\nIts lantern stands on cliffs more than a hundred metres above the Atlantic, at the northern gate to the Tagus and Lisbon.',
    wreckLore:
      'Ships bound for Lisbon closed this coast in the teeth of the Portuguese trades, and the cliffs between Roca and Cabo Raso claimed many of them. The light marks the turn into the Tagus.',
  },
  {
    id: 'sugarloaf-point',
    name: 'Sugarloaf Point Light',
    place: 'Seal Rocks, New South Wales, Australia',
    lat: -32.4408,
    lon: 152.5389,
    built: '1 Dec 1875',
    heightM: 15,
    character: 'Fl W 7.5s',
    story:
      'Sugarloaf Point Light was designed by James Barnet, the colonial architect who built many of the lights along the New South Wales coast. It was first lit in 1875 to guard the Seal Rocks, a scatter of reefs off the headland that lay across the coastal steamer route between Sydney and the northern rivers.\n\nThe keepers’ cottages still stand below the tower. The station looks over some of the finest surf beaches on the coast.',
    wreckLore:
      'In November 1895 the steamer Catterthun, bound for China with passengers and a cargo of gold sovereigns, struck the Seal Rocks reef at night and sank within minutes. Fifty-five people were lost. Divers recovered most of the gold in an early salvage effort.',
  },
  {
    id: 'point-reyes',
    name: 'Point Reyes Lighthouse',
    place: 'Point Reyes National Seashore, California, USA',
    lat: 37.9956,
    lon: -123.0233,
    built: 1870,
    character: 'Fl W 5s',
    heightM: 11,
    status: 'The Fresnel lens is kept as a museum piece; an automated light nearby carries the duty.',
    story:
      'Point Reyes thrusts ten miles out into the Pacific and is one of the foggiest and windiest places on the American west coast. The lighthouse was built low on the cliff face, so that its light would shine below the fog that often hangs over the top of the headland. Keepers and visitors reach it by a flight of more than 300 steps down the cliff.\n\nIts first-order Fresnel lens was made in Paris and still turns in the lantern on special occasions.',
    keepers:
      'Keepers’ logs here are full of complaints about the wind and endless fog. Weeks of grey and the long climbs up and down the cliff to wind the clockwork took a heavy toll. Some keepers resigned, and the Lighthouse Board treated Point Reyes as one of its hardest postings.',
    wreckLore:
      'The headland sits across the approaches to San Francisco, and a long list of ships piled onto its cliffs and beaches, from Spanish galleons onwards. The Manila galleon San Agustín was wrecked in Drakes Bay just to the east in 1595.',
    lensOrder: 'First-order Fresnel lens, made in Paris',
  },
  {
    id: 'pigeon-point',
    name: 'Pigeon Point Light Station',
    place: 'Pescadero, California, USA',
    lat: 37.1819,
    lon: -122.3939,
    built: '15 Nov 1872',
    character: 'Fl W 10s',
    heightM: 35,
    status: 'The tower is closed for restoration; an LED beacon on the fog-signal building keeps the light.',
    story:
      'At 35 metres, Pigeon Point is one of the tallest lighthouses on the west coast of the United States. It was first lit in 1872 with a first-order Fresnel lens of 1,008 prisms, a lens that had already served at Cape Hatteras.\n\nThe station is now a state historic park, and its old keepers’ houses are a hostel.',
    wreckLore:
      'The point takes its name from a wreck: the Boston clipper Carrier Pigeon struck the rocks here in 1853 on her maiden voyage to San Francisco. Several more ships were lost on the same stretch before the light was built.',
    lensOrder: 'First-order Fresnel lens of 1,008 prisms',
    triggeringWreck: 'The clipper Carrier Pigeon, wrecked here on her maiden voyage in 1853',
  },
  {
    id: 'cape-blanco',
    name: 'Cape Blanco Lighthouse',
    place: 'Port Orford, Oregon, USA',
    lat: 42.8372,
    lon: -124.5636,
    built: '20 Dec 1870',
    heightM: 18,
    character: 'Fl W 20s',
    story:
      'Cape Blanco is the westernmost point of Oregon, and its light, first lit in 1870, is the oldest standing lighthouse on the Oregon coast. The tower is built of bricks fired nearby. It still holds its first-order Fresnel lens, and stands more than 60 metres above the sea on a windswept bluff.',
    keepers:
      'In 1903 Mabel Bretherton was appointed assistant keeper here, the first woman to keep a light on the Oregon coast. Keeper James Langlois served at Cape Blanco for more than forty years.',
    wreckLore:
      'Offshore reefs and the rocks of Orford Reef lie across the coastal sailing route, and the cape’s winds are some of the strongest on the Pacific coast.',
    notableKeeper: 'Mabel Bretherton, appointed in 1903, the first woman keeper on the Oregon coast',
    lensOrder: 'First-order Fresnel lens',
  },
  {
    id: 'ponce-inlet',
    name: 'Ponce de Leon Inlet Light',
    place: 'Ponce Inlet, Florida, USA',
    lat: 29.0806,
    lon: -80.9281,
    built: 1887,
    character: 'Fl (6) W 30s',
    heightM: 53,
    story:
      'At 53 metres (175 feet), the Ponce de Leon Inlet Light is the tallest lighthouse in Florida and one of the tallest brick towers in the United States. An earlier tower here collapsed before it was ever lit, and the present light was first shown in 1887.\n\nThe station and its keepers’ houses are a museum, and the tower can still be climbed.',
    wreckLore:
      'On 2 January 1897 the steamer Commodore, carrying arms for the Cuban revolution, sank off this coast. Among those who escaped in a ten-foot dinghy was the writer Stephen Crane. For more than a day the men rowed and bailed in sight of this light before they ran the surf at Daytona; one of them drowned. Crane turned the ordeal into “The Open Boat”, one of the most famous American short stories.',
  },
  {
    id: 'montauk-point',
    name: 'Montauk Point Light',
    place: 'Montauk, Long Island, New York, USA',
    lat: 41.0708,
    lon: -71.8572,
    built: 1796,
    heightM: 34,
    character: 'Fl W 5s',
    story:
      'Montauk Point Light was authorised by the Second Congress under George Washington and completed in 1796, the first lighthouse in New York State. It stands at the eastern tip of Long Island, guarding the approach to Long Island Sound and Block Island Sound.\n\nWhen it was built, the tower stood about 90 metres from the bluff’s edge. Erosion has eaten most of that away. In the 1970s, Giorgina Reid began terracing the bluff with reed plantings by hand, a method now used on eroding shores elsewhere.',
    wreckLore:
      'The waters between Montauk and Block Island are a crossroads of shipping, fog and fierce tides, and wrecks lie scattered across the seabed. During the American Revolution, British warships anchored off the point to blockade Long Island Sound.',
  },
  {
    id: 'minots-ledge',
    name: 'Minot’s Ledge Light',
    place: 'Cohasset, Massachusetts, USA',
    lat: 42.2697,
    lon: -70.7592,
    built: '15 Nov 1860',
    heightM: 30,
    story:
      'Minot’s Ledge is a half-tide rock off Cohasset that wrecked dozens of ships on their way into Boston. The first lighthouse on it, finished in 1850, was an iron tower set on piles drilled into the rock. In the great gale of April 1851, the tower was torn from the ledge. Its two assistant keepers, Joseph Wilson and Joseph Antoine, were lost with it; they were heard ringing the fog bell until the end.\n\nThe present granite tower took five years to build because work could only be done at low water on calm days. Its interlocking granite blocks were cut ashore and fitted on the rock, and it was first lit in 1860.',
    wreckLore:
      'Since 1894 the light has flashed one, four and three in turn. Locals read the count as “I LOVE YOU”, and the light is known as the Lover’s Light.',
    notableKeeper: 'Assistant keepers Joseph Wilson and Joseph Antoine, who kept the light burning until the first iron-pile tower fell in the gale of April 1851',
    character: 'Fl (1-4-3) W 45s',
    keepers: 'The rock tower was one of the most dreaded postings in New England. Keepers lived in tiny round rooms stacked inside the granite, where storm waves broke over the lantern and made the whole tower tremble. Some resigned within weeks. The light was automated in 1947, and the tower was restored in 1987–89.',
  },
  {
    id: 'barnegat',
    name: 'Barnegat Lighthouse',
    place: 'Long Beach Island, New Jersey, USA',
    lat: 39.7642,
    lon: -74.1061,
    built: 1859,
    character: 'Fl W 10s',
    heightM: 52,
    status: 'Retired by the Coast Guard in 1944; now shown as a private aid to navigation.',
    story:
      '“Old Barney” was designed by George Gordon Meade, an Army engineer who later led the Union army at Gettysburg. It was first lit in 1859 and stands 52 metres tall at the north tip of Long Beach Island, marking the treacherous Barnegat Shoals.\n\nThe inlet’s currents ate away at the shore so steadily that the tower was nearly undermined. Jetties built in the 20th century finally held the beach.',
    wreckLore:
      'The shoals off Barnegat were among the worst on the New Jersey coast, which was itself one of the most dangerous stretches in the American Atlantic. Many sailing ships bound for New York were lost here.',
    lensOrder: 'First-order Fresnel lens (1859)',
  },
  {
    id: 'assateague',
    name: 'Assateague Lighthouse',
    place: 'Chincoteague, Virginia, USA',
    lat: 37.9111,
    lon: -75.3564,
    built: 1867,
    heightM: 43,
    character: 'Fl (2) W 5s',
    story:
      'The red-and-white striped Assateague Light was first lit in 1867 to fill the long dark gap in the coastal lights between Cape Henlopen and Cape Charles. The barrier island has grown southward since then, so the tower now stands well inland among the pines of the Chincoteague National Wildlife Refuge.\n\nThe wild ponies of Assateague graze in the marshes below.',
    wreckLore:
      'Shoals off the Virginia barrier islands reach far out to sea. Legend says the ponies are descended from horses that swam ashore from a wrecked Spanish galleon, though historians think they more likely came from colonial farm stock.',
  },
  {
    id: 'st-simons',
    name: 'St. Simons Lighthouse',
    place: 'St. Simons Island, Georgia, USA',
    lat: 31.1342,
    lon: -81.3933,
    built: 1872,
    character: 'Fl W 10s',
    heightM: 32,
    story:
      'The first lighthouse here was built in 1810 by James Gould, using tabby (a concrete of lime, sand and oyster shell) for its base. Retreating Confederate troops blew it up in 1862 so it could not guide Union ships.\n\nThe present tower was finished in 1872. Its architect, Charles Cluskey, died of malaria contracted in the marshes while it was being built. The light still guides ships into St. Simons Sound and the port of Brunswick.',
    keepers:
      'The station has a famous ghost story. In 1880 keeper Frederick Osborne was shot by his assistant after a quarrel. Later keepers swore they heard his footsteps on the iron stairs.',
    wreckLore:
      'The sound’s shifting bars made the passage to Brunswick difficult, and the light remains an active aid to navigation.',
  },
  {
    id: 'biloxi',
    name: 'Biloxi Lighthouse',
    place: 'Biloxi, Mississippi, USA',
    lat: 30.3944,
    lon: -88.9014,
    built: 1848,
    character: 'Fl W 6s',
    heightM: 19,
    story:
      'Biloxi’s white tower, first lit in 1848, was one of the first cast-iron lighthouses in the American South. It stands in the middle of the beach highway, a symbol of the Mississippi Gulf Coast.\n\nIt has survived many hurricanes. Hurricane Katrina in 2005 sent a storm surge high up the tower and damaged its brick lining. It was restored and reopened in 2010.',
    keepers:
      'Women kept this light for most of its working life. Mary Reynolds kept it through the Civil War. Maria Younghans took over in 1867 and kept it for more than fifty years, and her daughter Miranda followed her.',
    wreckLore:
      'The light guided schooners through the barrier islands into Biloxi Bay, home of a great oyster and shrimp fleet.',
  },
  {
    id: 'point-betsie',
    name: 'Point Betsie Lighthouse',
    place: 'Frankfort, Michigan, USA',
    lat: 44.6914,
    lon: -86.2553,
    built: 1858,
    heightM: 12,
    character: 'Fl W 10s',
    story:
      'Point Betsie marks the southern entrance to the Manitou Passage, the short cut that Lake Michigan ships took between the mainland and the Manitou Islands. The light was first shown in 1858.\n\nIts keepers waged a long battle against erosion, building breakwaters and concrete aprons to hold the shore beneath the tower. A Life-Saving Service station stood beside the light from the 1870s.',
    wreckLore:
      'The Manitou Passage saved ships miles on the run up the lake, but its shoals and sudden storms wrecked dozens of schooners and steamers. Its waters are now an underwater preserve.',
  },
  {
    id: 'whitefish-point',
    name: 'Whitefish Point Light',
    place: 'Whitefish Point, Michigan, USA',
    lat: 46.7711,
    lon: -84.9572,
    built: 1861,
    character: 'Fl W 10s',
    heightM: 23,
    story:
      'Whitefish Point is the turning point for every ship entering or leaving Lake Superior through Whitefish Bay and the Soo Locks. A light was first shown here in 1849. The present iron skeleton tower was built in 1861, and it is the oldest working light on Lake Superior.\n\nThe station is home to the Great Lakes Shipwreck Museum. Its centrepiece is the bronze bell of the Edmund Fitzgerald, raised from the wreck in 1995.',
    wreckLore:
      'The eighty miles of coast west of the point are called the Shipwreck Coast, where more ships have been lost than anywhere else on Lake Superior. The Edmund Fitzgerald was racing for shelter behind Whitefish Point when she sank in November 1975, only about 17 miles away.',
  },
  {
    id: 'crisp-point',
    name: 'Crisp Point Light',
    place: 'Luce County, Michigan, USA',
    lat: 46.7533,
    lon: -85.2569,
    built: 1904,
    character: 'Fl R 6s',
    heightM: 18,
    status: 'Restored by volunteers; shown as a private aid to navigation.',
    story:
      'Crisp Point was one of the loneliest stations on the Great Lakes, reached only by boat or a long sand track through the forest. It was built in 1904 beside a Life-Saving Service station on the Shipwreck Coast west of Whitefish Point.\n\nThe lake ate away the station’s outbuildings over the decades, until only the tower and part of the service room were left. Since the 1990s a historical society has saved it from collapse.',
    wreckLore:
      'Surfmen from the Crisp Point life-saving station rowed out into Lake Superior storms to wrecked schooners and steamers on the Shipwreck Coast.',
  },
  {
    id: 'sambro-island',
    name: 'Sambro Island Light',
    place: 'Approaches to Halifax, Nova Scotia, Canada',
    lat: 44.4367,
    lon: -63.5636,
    built: 1758,
    character: 'Fl W 5s',
    heightM: 24,
    story:
      'Sambro Island Light was built in 1758, and it is the oldest surviving lighthouse in the Americas. It stands on a bare granite islet at the mouth of Halifax Harbour. It was built by the colonial government of Nova Scotia to guide ships into the new naval base and town of Halifax.\n\nThe tower was raised in the 20th century and is still an active aid.',
    wreckLore:
      'The ledges around Sambro, often hidden in fog, have wrecked many ships bound for Halifax. Among them was HMS Tribune, which struck the Thrum Cap shoal near the harbour mouth in 1797; more than 200 of her crew died.',
  },
  {
    id: 'cape-race',
    name: 'Cape Race Lighthouse',
    place: 'Avalon Peninsula, Newfoundland, Canada',
    lat: 46.6589,
    lon: -53.0731,
    built: 1907,
    character: 'Fl W 7.5s',
    heightM: 29,
    story:
      'Cape Race is the southeastern tip of Newfoundland, the landfall for ships on the great circle between Europe and North America. A light was first shown here in 1856. The present concrete tower of 1907 carries a hyperradiant lens, one of the largest lighthouse lenses ever made.\n\nIn April 1912 the Marconi wireless station at Cape Race heard Titanic’s distress calls and relayed the news of her sinking to the world.',
    wreckLore:
      'Fog, currents and the rocky coast made Cape Race one of the most dreaded landfalls in the North Atlantic. In April 1863 the emigrant steamer Anglo Saxon ran onto the rocks near the cape in fog; more than 230 people died.',
    lensOrder: 'Hyperradiant Fresnel lens (1907), one of the largest optics ever built',
    triggeringWreck: 'The steamship Anglo Saxon, lost near the cape in fog in April 1863 with some 237 lives',
  },
  {
    id: 'tourlitis',
    name: 'Tourlitis Lighthouse',
    place: 'Chora, Andros, Greece',
    lat: 37.8403,
    lon: 24.9408,
    // The present tower is a 1994 replica; the original light was first lit in 1897.
    built: '1994 (replica of the 1897 light)',
    character: 'Fl W 5s',
    story:
      'Tourlitis stands on a sea-carved rock pillar just off the harbour of Chora on Andros, joined to the shore by an arched footbridge. The first lighthouse here was lit in 1897. It was destroyed during the Second World War, and the present tower is a replica, built in 1994 as a gift from a shipowning family of the island.\n\nIt is often said to be the only lighthouse in Greece built on a rock in the sea, and it is one of the most photographed lights in the Aegean.',
    wreckLore:
      'Andros is an island of shipowners and captains. Its maritime museum, near the lighthouse, tells the story of the island’s sailors.',
  },
  {
    id: 'eckmuhl',
    name: 'Phare d’Eckmühl',
    place: 'Penmarc’h, Brittany, France',
    lat: 47.7986,
    lon: -4.3728,
    built: '17 Oct 1897',
    heightM: 65,
    character: 'Fl W 5s',
    story:
      'This granite tower on the Penmarc’h peninsula was paid for by a bequest from Adélaïde-Louise d’Eckmühl, daughter of Napoleon’s Marshal Davout, Prince of Eckmühl. She wished it to save lives at sea and so atone for the lives lost in her father’s battles. It was lit in 1897.\n\nAt 65 metres it is one of the tallest lighthouses in France, and visitors climb more than 270 steps to the gallery. The stairwell is lined with opaline glass.',
    wreckLore:
      'The Penmarc’h rocks run far out into the Atlantic and were feared by every coaster rounding the corner of Brittany. They are scattered with wrecks, and the fishing port of Saint-Guénolé below the light is famous for its giant waves.',
  },
  {
    id: 'longstone',
    name: 'Longstone Lighthouse',
    place: 'Farne Islands, Northumberland, England',
    lat: 55.6436,
    lon: -1.6106,
    built: '15 Feb 1826',
    heightM: 26,
    character: 'Fl W 20s',
    story:
      'The red-and-white tower on Longstone Rock in the outer Farne Islands was first lit in 1826. Its keeper William Darling lived in it with his family, sleeping in the round rooms of the tower itself.',
    keepers:
      'Before dawn on 7 September 1838, the paddle steamer Forfarshire struck Big Harcar rock in a gale. Grace Darling, the keeper’s 22-year-old daughter, saw survivors clinging to the rock, and she and her father rowed a coble almost a mile through the storm to reach them. They brought five people back to the lighthouse; William and two of the rescued crewmen then returned for four more.\n\nGrace became a national heroine overnight. She died of tuberculosis only four years later and is buried at Bamburgh, near the RNLI museum that bears her name.',
    wreckLore:
      'The Farnes are a maze of reefs and tide races. The Forfarshire’s boiler had failed, and she drifted helplessly onto Big Harcar; more than forty people died.',
    notableKeeper: 'William Darling and his daughter Grace, who rowed out in a storm in September 1838',
    triggeringWreck: 'Remembered for the paddle steamer Forfarshire, wrecked on Big Harcar in 1838',
  },
  {
    id: 'flannan-isles',
    name: 'Flannan Isles Lighthouse',
    place: 'Eilean Mòr, Outer Hebrides, Scotland',
    lat: 58.2886,
    lon: -7.5892,
    built: '7 Dec 1899',
    heightM: 23,
    character: 'Fl (2) W 30s',
    story:
      'The lighthouse on Eilean Mòr, the largest of the Flannan Isles, was designed by David Alan Stevenson and first lit in December 1899. The cliff-girt islands lie about twenty miles west of Lewis and could only be reached by landing stages cut into the rock.',
    keepers:
      'On 15 December 1900 a passing steamer noticed the light was dark. Storms delayed the relief boat Hesperus until 26 December. When it arrived, the three keepers, James Ducat, Thomas Marshall and Donald MacArthur, were gone. The station was in order and the clock had stopped.\n\nThe investigation found storm damage at the west landing and concluded that the men had probably been swept away by a huge wave while securing equipment. Wilfrid Gibson’s 1912 poem “Flannan Isle” made the mystery famous.',
    wreckLore:
      'The Flannans were known to Hebridean islanders as a holy and haunted place, the “Seven Hunters”, where a chapel to St Flannan stood long before the light.',
    notableKeeper: 'James Ducat, Thomas Marshall and Donald MacArthur, who vanished from the station in December 1900',
  },
  {
    id: 'muckle-flugga',
    name: 'Muckle Flugga Lighthouse',
    place: 'Off Unst, Shetland, Scotland',
    lat: 60.8556,
    lon: -0.8856,
    built: 1858,
    heightM: 20,
    character: 'Fl (2) W 20s',
    story:
      'Muckle Flugga is the most northerly lighthouse in the British Isles, built on a rock stack off the north tip of Unst. It was first established in haste in 1854 to guard the Royal Navy’s route to the Baltic during the Crimean War.\n\nThe brick tower was designed by Thomas and David Stevenson and completed in 1858. Winter seas broke right over the rock. Robert Louis Stevenson, Thomas’s son, visited in 1869 as a young engineering apprentice.',
    keepers:
      'The keepers lived on a stack barely bigger than the lighthouse, relieved by boat whenever the swell allowed. The light was automated in 1995.',
    wreckLore:
      'The waters north of Unst are open to the full sweep of the Norwegian Sea, and the island of Unst is said to have inspired the map of Treasure Island.',
  },
  {
    id: 'south-stack',
    name: 'South Stack Lighthouse',
    place: 'Holy Island, Anglesey, Wales',
    lat: 53.3069,
    lon: -4.6994,
    built: 1809,
    heightM: 28,
    character: 'Fl W 10s',
    story:
      'South Stack lighthouse sits on a small island off Holy Island, Anglesey, reached by 400 steps down the cliff and a footbridge over a narrow chasm. It was designed by Daniel Alexander and first lit in 1809 to guide ships along the busy route between Dublin and Holyhead and Liverpool.',
    keepers:
      'In the Royal Charter Storm of October 1859, assistant keeper Jack Jones was struck by falling rocks while crossing to the light. He crawled on to the station and died of his injuries some weeks later.',
    wreckLore:
      'The same storm wrecked the steam clipper Royal Charter on the east coast of Anglesey, homeward bound from Australia with gold; around 450 people died. The disaster led directly to the first public gale warnings.',
  },
  {
    id: 'beachy-head',
    name: 'Beachy Head Lighthouse',
    place: 'Eastbourne, East Sussex, England',
    lat: 50.7339,
    lon: 0.2414,
    built: '2 Oct 1902',
    heightM: 43,
    character: 'Fl (2) W 20s',
    story:
      'The red-and-white tower stands on the shore below the chalk cliffs of Beachy Head. It was built offshore from granite blocks lifted from the cliff top by an aerial ropeway, and first lit in 1902.\n\nIt replaced the old Belle Tout light on the cliff above, which was often hidden by mist hanging on the high ground. In 1999 Belle Tout itself was moved 17 metres back from the eroding cliff edge on hydraulic jacks.',
    wreckLore:
      'The Channel off Beachy Head is one of the busiest seaways on Earth. A Dutch East Indiaman, the Amsterdam, was driven ashore near Hastings in 1749, and her hull still lies in the sand on the foreshore.',
  },
  {
    id: 'creach',
    name: 'Phare du Créac’h',
    place: 'Ushant (Ouessant), Brittany, France',
    lat: 48.4594,
    lon: -5.1294,
    built: 1863,
    heightM: 55,
    character: 'Fl (2) W 10s',
    story:
      'The black-and-white banded Créac’h tower on the western tip of Ushant is one of the most powerful lighthouses in Europe. It guards the entrance to the English Channel, where the shipping lanes curve around the island. It was first lit in 1863.\n\nThe station’s old generator hall now houses the Musée des Phares et Balises, France’s lighthouse museum.',
    wreckLore:
      'The proverb runs: “He who sees Ushant sees his blood.” In 1978 the supertanker Amoco Cadiz lost her steering off Ushant and ran onto the Breton coast, spilling her oil. The disaster led to the separation scheme that now keeps big ships well off the island.',
  },
  {
    id: 'lanterna-genova',
    name: 'Lanterna di Genova',
    place: 'Genoa, Liguria, Italy',
    lat: 44.4042,
    lon: 8.905,
    built: 1543,
    character: 'Fl (2) W 20s',
    heightM: 77,
    story:
      'The Lanterna has been the symbol of Genoa for centuries. A tower has stood on this rock at the harbour entrance since the 12th century. The present tower was rebuilt in 1543, after the old one was damaged in fighting with the French. At 77 metres it is one of the tallest and oldest working lighthouses in the world.',
    keepers:
      'In 1449 the keeper of the Lanterna was Antonio Colombo, uncle of Christopher Columbus, who grew up in the city below.',
    wreckLore:
      'For centuries the light guided the galleys and carracks of the Republic of Genoa, one of the great maritime powers of the Mediterranean.',
  },
  {
    id: 'roter-sand',
    name: 'Roter Sand Lighthouse',
    place: 'Weser estuary, North Sea, Germany',
    lat: 53.8544,
    lon: 8.0817,
    built: 1885,
    status: 'Decommissioned in 1964; preserved as a monument.',
    story:
      'Roter Sand was the first lighthouse built on a caisson sunk into the open sea floor, a technique later used around the world. The first attempt failed in 1881, when the caisson was damaged in a storm. A second, larger caisson was sunk in 1883, and the light was first lit in 1885.\n\nIts red, white and black tower with three little turrets became an emblem of the German North Sea coast.',
    wreckLore:
      'The Weser’s shifting sands guarded the approach to Bremen and Bremerhaven, and the lighthouse marked the way for emigrant ships bound for America.',
    extinguished: true,
  },
  {
    id: 'cape-spear',
    name: 'Cape Spear Lighthouse',
    place: 'Near St. John’s, Newfoundland, Canada',
    lat: 47.5236,
    lon: -52.6194,
    built: 1836,
    character: 'Fl (3) W 15s',
    story:
      'Cape Spear is the easternmost point of North America. Its first lighthouse, a square wooden tower rising through the keeper’s house, was lit in 1836. It is the oldest surviving lighthouse in Newfoundland and Labrador and has been restored to its 1839 appearance.\n\nThe light was moved to a concrete tower beside it in 1955.',
    keepers:
      'Members of the Cantwell family kept the light for about 150 years, father to son.',
    wreckLore:
      'During the Second World War, gun batteries on the cape guarded the entrance to St. John’s, a base for the escorts of the Atlantic convoys.',
  },
  {
    id: 'cape-disappointment',
    name: 'Cape Disappointment Lighthouse',
    place: 'Ilwaco, Washington, USA',
    lat: 46.2758,
    lon: -124.0519,
    built: '15 Oct 1856',
    character: 'Alt Fl W R 15s',
    heightM: 16,
    story:
      'Cape Disappointment was named in 1788 by the fur trader John Meares, who failed to find the river behind it. Robert Gray crossed the bar four years later and named it the Columbia. Lewis and Clark reached the cape in 1805 at the end of their journey west.\n\nThe lighthouse, first lit in 1856, is the oldest working lighthouse in the Pacific Northwest.',
    wreckLore:
      'The Columbia River Bar, where the river meets Pacific swells, is called the Graveyard of the Pacific; well over a thousand vessels have been wrecked there. The Coast Guard’s National Motor Lifeboat School trains its crews in the surf beneath the light.',
    lensOrder: 'First-order Fresnel lens (1856), moved to North Head in 1898',
    fogSignal: 'A fog bell (1856), soon found to be lost in the roar of the surf',
  },
  {
    id: 'kilauea-point',
    name: 'Kīlauea Point Lighthouse',
    place: 'Kauaʻi, Hawaiʻi, USA',
    lat: 22.2317,
    lon: -159.4017,
    built: 1913,
    heightM: 16,
    status: 'Retired as an aid to navigation in 1976; its lens is kept and relit on special occasions.',
    story:
      'The light on Kīlauea Point, the northernmost tip of the main Hawaiian Islands, was first lit in 1913. It was the landfall light for ships arriving from Asia. Its second-order Fresnel “clamshell” lens is one of only a handful of its kind.\n\nIn 1927 the Army aviators Lester Maitland and Albert Hegenberger made the first flight from California to Hawaiʻi. Lost over the Pacific in their Fokker, the Bird of Paradise, they picked up the beam of Kīlauea Point and followed it to land.',
    wreckLore:
      'The point is now a national wildlife refuge, home to red-footed boobies, Laysan albatross and nēnē geese.',
    lensOrder: 'Second-order clamshell Fresnel lens',
    extinguished: true,
  },
  {
    id: 'inubosaki',
    name: 'Inubōsaki Lighthouse',
    place: 'Chōshi, Chiba, Japan',
    lat: 35.7075,
    lon: 140.8686,
    built: '15 Nov 1874',
    character: 'Fl W 15s',
    heightM: 31,
    story:
      'Inubōsaki was designed by the Scottish engineer Richard Henry Brunton, who built some thirty lighthouses for Meiji Japan and is remembered as the father of Japanese lighthouses. It was first lit in 1874.\n\nThe brick tower was built of Japanese-made bricks. It stands at the eastern tip of the Kantō plain, where the warm Kuroshio current meets the cold Oyashio, and it is one of the few Japanese lights whose gallery is open to visitors.',
    wreckLore:
      'The meeting of the two currents off the cape makes for rich fishing grounds and rough, foggy seas. Shipping bound for Tokyo Bay passes close by.',
    lensOrder: 'First-order Fresnel lens, the first in Japan',
  },
  {
    id: 'cape-bruny',
    name: 'Cape Bruny Lighthouse',
    place: 'South Bruny Island, Tasmania, Australia',
    lat: -43.49,
    lon: 147.145,
    built: 1838,
    heightM: 13,
    status: 'Decommissioned in 1996.',
    story:
      'Cape Bruny lighthouse was built by convict labour and first lit in 1838 to guard the approach to the D’Entrecasteaux Channel and Hobart. It was one of the earliest lights in Australia and served for more than 150 years before an automated light on a nearby headland took over.\n\nThe station is now part of South Bruny National Park, and its tower is open for tours.',
    wreckLore:
      'Ships bound for Hobart had to find the channel past this rugged coast, often after months at sea and in Southern Ocean gales. Wrecks such as the convict ship George III, lost in the channel in 1835, led to the light being built.',
    extinguished: true,
  },
  {
    id: 'makapuu',
    name: 'Makapuʻu Point Lighthouse',
    place: 'Oʻahu, Hawaiʻi, USA',
    lat: 21.3097,
    lon: -157.6497,
    built: 1909,
    character: 'Oc W 7.5s',
    heightM: 14,
    story:
      'Makapuʻu Point marks the eastern tip of Oʻahu, the landfall for ships from the American west coast bound for Honolulu. Its small tower, first lit in 1909, holds a hyperradiant Fresnel lens about 12 feet tall, the largest lighthouse lens in the United States.\n\nA paved trail leads up to an overlook above the light, popular for watching humpback whales in winter.',
    wreckLore:
      'Before the light was built, ships making for Honolulu came on Oʻahu’s rocky east coast in the dark. The great lens made the light visible far out to sea.',
    lensOrder: 'Hyperradiant Fresnel lens, the largest lighthouse lens in the United States',
  },
  // The southern and northern additions, kept in their own files.
  ...LIGHTHOUSES_SOUTH,
  ...LIGHTHOUSES_NORTH,
]
