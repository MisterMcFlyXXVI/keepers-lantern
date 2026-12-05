import type { Lighthouse } from './types'

/**
 * Twenty-five lights of the world. Characteristics follow chart notation:
 * Fl = flashing, Fl (n) = group flashing, Oc = occulting, F = fixed, W/R/G = colour,
 * and the trailing figure is the period in seconds. Where a dimension could not be
 * confirmed it is left out rather than guessed.
 */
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
  },
  {
    id: 'cape-hatteras',
    name: 'Cape Hatteras Light',
    place: 'Outer Banks, North Carolina, USA',
    lat: 35.2506,
    lon: -75.5289,
    built: 1870,
    heightM: 60,
    focalPlaneM: 59,
    character: 'Fl W 7.5s',
    story:
      'The black-and-white barber-pole spiral guards Diamond Shoals, where the Gulf Stream meets the Labrador Current and sandbars reach fourteen miles out to sea. It is the tallest brick lighthouse in the United States. In 1999 the whole tower was rolled 2,900 feet inland on hydraulic rails to escape an eroding shoreline.',
    wreckLore:
      'These waters are called the Graveyard of the Atlantic, with well over a thousand recorded losses. The ironclad USS Monitor foundered under tow off the cape on the last night of 1862, and German U-boats sank so many tankers here in 1942 that locals called the stretch Torpedo Junction.',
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
    name: 'Eddystone Lighthouse',
    place: 'English Channel, off Plymouth, England',
    lat: 50.1803,
    lon: -4.265,
    built: 1882,
    heightM: 49,
    focalPlaneM: 41,
    character: 'Fl (2) W 10s',
    story:
      'The present granite tower by James Douglass is the fourth light on the Eddystone reef. Henry Winstanley’s ornate wooden tower of 1698 was swept away in the Great Storm of 1703 with Winstanley inside it. John Smeaton’s 1759 tower, with dovetailed granite and hydraulic lime, became the model for every rock lighthouse after it. Its upper part was rebuilt on Plymouth Hoe, where it still stands.',
    wreckLore:
      'Before any light stood here, the red rocks fourteen miles from Plymouth claimed ships so often that mariners hugged the French coast to avoid them. Winstanley himself had lost a vessel on the reef, and that loss led him to build the first tower.',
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
    built: 1910,
    heightM: 16,
    focalPlaneM: 40,
    character: 'Fl W 10s',
    status: 'Retired 1969 — lit each 10 November',
    story:
      'The Mataafa Storm of November 1905 wrecked or damaged nearly thirty ships on Lake Superior. In its wake, Split Rock was built on a 130-foot cliff, with every brick and bag of cement hoisted up from the lake by derrick because no road reached the site. Its Fresnel lens floats on a bath of mercury.',
    wreckLore:
      'Every 10 November the beacon is relit at dusk and the bell is rung 29 times, once for each crewman of the Edmund Fitzgerald, which went down in a gale on the same date in 1975.',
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
    built: 1904,
    heightM: 54,
    focalPlaneM: 49,
    character: 'Fl W 5s',
    story:
      'The present tower of interlocking Cornish granite replaced a cast-iron tower of 1854 that shook in storms. For emigrants sailing to America it was the last piece of Ireland they saw, and they called it Ireland’s Teardrop. It is the tallest lighthouse in Ireland.',
    wreckLore:
      'The rock gives its name to the Fastnet Race. In August 1979 a violent storm struck the racing fleet; 15 sailors died, and the largest peacetime rescue in Irish and British waters followed.',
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
    name: 'Bell Rock Lighthouse',
    place: 'Inchcape Reef, North Sea, Scotland',
    lat: 56.4339,
    lon: -2.3872,
    built: 1810,
    heightM: 35,
    focalPlaneM: 28,
    character: 'Fl W 5s',
    story:
      'Built by Robert Stevenson on a reef covered by the sea at every high tide, Bell Rock is the oldest surviving sea-washed lighthouse in the world. Masons could only work for a few hours at each low water, sleeping between shifts on a barracks raised on stilts above the reef.',
    wreckLore:
      'Legend says an abbot of Arbroath hung a warning bell on the reef and a pirate cut it down, only to wreck himself on the rock a year later; Southey retold the tale in The Inchcape Rock. The real push for a lighthouse came after the warship HMS York was lost with all hands in 1804, very likely on this reef.',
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
    story:
      'The only Roman lighthouse still in use, Farum Brigantium was raised in the second century AD and wrapped in a neoclassical stone shell in the 1790s. In legend Hercules buried the giant Geryon here. It is a UNESCO World Heritage Site.',
    wreckLore:
      'The Costa da Morte, the Coast of Death, runs west from here. In 1890 HMS Serpent was lost with all but three of her crew near Camariñas, and in 2002 the tanker Prestige broke apart off this coast, causing one of Spain’s worst oil spills.',
  },
  {
    id: 'cape-agulhas',
    name: 'Cape Agulhas Lighthouse',
    place: 'Southernmost tip of Africa, South Africa',
    lat: -34.8297,
    lon: 20.0094,
    built: 1849,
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
    built: 1901,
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
    built: 1844,
    heightM: 48,
    focalPlaneM: 46,
    character: 'Fl W 10s',
    story:
      'Alan Stevenson, uncle of Robert Louis Stevenson, built Skerryvore on a wave-swept reef twelve miles out in the Atlantic. Its granite was brought from the Ross of Mull. Its graceful curving profile is often called the most beautiful of all rock lighthouses.',
    wreckLore:
      'Before it was lit, the Skerryvore reef was said to have claimed more than thirty ships in forty years. The work itself was perilous: a gale in the first season swept away the masons’ barracks before anyone had slept in it.',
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
    built: 1858,
    heightM: 49,
    focalPlaneM: 44,
    character: 'Fl (2) W 15s',
    story:
      'Bishop Rock stands on a ledge so small that the lighthouse occupies almost all of it. A first iron tower was swept away by a storm before it could be lit. Its granite successor was later encased and raised, and a helideck was added on top. For transatlantic liners chasing the Blue Riband, the run ended here.',
    wreckLore:
      'In October 1707 Admiral Sir Cloudesley Shovell’s fleet, unsure of its longitude, ran onto the Western Rocks of Scilly. Four warships were lost along with some 1,400 men. The disaster led to the Longitude Act of 1714.',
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
]
