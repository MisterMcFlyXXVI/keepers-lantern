import type { Voyage } from '../types'

/**
 * Four great overland expeditions and surveys. They are tagged
 * `routeType: 'overland'`, so the sea-route rule (every sea course kept off
 * land) does not apply to their land legs: these lines cross continents on
 * purpose, following rivers, passes and railways by unnumbered course points.
 * Where an expedition took ship (Marco Polo to Acre, Humboldt along the
 * Caribbean and Pacific coasts) the course points keep that leg at sea.
 * Stops carry the date the party reached them, as the journals record it;
 * positions of camps and passes are approximate.
 */
export const OVERLAND_VOYAGES: Voyage[] = [
  {
    id: 'lewis-clark-1804',
    primaryQuote: { text: 'Ocian in view! O! the joy.', attribution: 'William Clark, field notes, on reaching the Columbia estuary (as written; the Corps stood on the Pacific shore days later)', year: '1805' },
    routeType: 'overland',
    name: 'Lewis & Clark: the Corps of Discovery (1804–1806)',
    ship: 'A 55-foot keelboat, two pirogues and dugout canoes; on foot and horseback over the Rockies',
    years: '1804–1806',
    commander: 'Capt. Meriwether Lewis and 2nd Lt. William Clark, with Sacagawea, York and about 30 others',
    color: '#E9A23B',
    summary:
      'President Jefferson sent the Corps of Discovery up the Missouri River to find a water route to the Pacific, map the lands of the Louisiana Purchase and meet the nations who lived there. They crossed the Continental Divide with horses bought from Sacagawea’s Shoshone people, canoed down the Columbia to the ocean and came home to St. Louis in September 1806, having lost only one man.',
    route: [
      { name: 'Camp Dubois (St. Louis)', lat: 38.83, lon: -90.11, date: '14 May 1804', log: 'The Corps leaves its winter camp at the mouth of the Missouri, opposite St. Louis, and starts up the river “under a gentle brease”. Lewis joins at St. Charles a week later.', prevailingWindOrCurrent: 'Against the Missouri’s strong, muddy current, full of snags and sandbars', navigationMethod: 'Compass traverses and celestial sights for latitude and longitude, worked by Lewis' },
      [-90.48, 38.78], [-92.17, 38.58], [-94.6, 39.11], [-94.85, 39.77],
      { name: 'Council Bluff, Missouri River', lat: 41.45, lon: -96.02, date: '3 Aug 1804', log: 'The captains hold their first council with Oto and Missouria leaders, handing out peace medals and announcing that the land now belongs to the United States. On 20 August Sergeant Charles Floyd dies near present Sioux City, the only death of the expedition.', prevailingWindOrCurrent: 'The Missouri current; summer heat and mosquitoes', navigationMethod: 'Compass traverses of each bend of the river; Clark’s field maps' },
      [-96.4, 42.48], [-97.4, 42.87], [-99.33, 43.8], [-100.35, 44.37], [-100.43, 45.54], [-100.83, 46.81],
      { name: 'Fort Mandan', lat: 47.3, lon: -101.07, date: 'Nov 1804', log: 'The Corps builds a log fort near the Mandan and Hidatsa villages and winters there. They hire the trader Toussaint Charbonneau, whose young Shoshone wife Sacagawea gives birth to a son in February.', prevailingWindOrCurrent: 'A Northern Plains winter, down to about −40 °', navigationMethod: 'Winter at the fort; Clark draws a map of the West from what the Mandan and Hidatsa tell him' },
      [-103.98, 47.98], [-106.4, 48.0], [-108.7, 47.7], [-110.67, 47.82],
      { name: 'Great Falls of the Missouri', lat: 47.57, lon: -111.12, date: '13 Jun 1805', log: 'Lewis, walking ahead, hears the roar and sees spray rising: five great falls. The portage around them takes almost a month, dragging the canoes on wheels cut from a cottonwood tree.', prevailingWindOrCurrent: 'Hailstorms, prickly pear and grizzly bears on the portage', navigationMethod: 'Sextant sights and dead reckoning on foot' },
      [-111.9, 46.9], [-111.5, 45.93], [-112.6, 45.2],
      { name: 'Lemhi Pass, Continental Divide', lat: 44.97, lon: -113.44, date: '12 Aug 1805', log: 'Lewis drinks from a spring he takes for the source of the Missouri and crosses the Continental Divide. Instead of a single portage to the Columbia he sees range after range of mountains. Sacagawea finds her brother Cameahwait is chief of the Shoshone, who sell them horses.', prevailingWindOrCurrent: 'Cold nights and early snow in the Bitterroot Range', navigationMethod: 'On foot and horseback with Shoshone guides' },
      [-113.94, 45.69], [-114.08, 46.75], [-115.0, 46.6], [-115.94, 46.37],
      { name: 'Canoe Camp, Clearwater River', lat: 46.5, lon: -116.33, date: 'Oct 1805', log: 'Half-starved after the Lolo Trail, the Corps is fed by the Nez Perce, who keep their horses for them. They burn out new dugout canoes and set off down the Clearwater.', prevailingWindOrCurrent: 'Fast water and rapids, running with the current at last', navigationMethod: 'Dugout canoes; compass traverses of the rivers' },
      [-117.02, 46.42], [-118.2, 46.6],
      { name: 'Snake–Columbia confluence', lat: 46.23, lon: -119.03, date: 'Oct 1805', log: 'The Corps reaches the Columbia, the great river of the West, and camps among Wanapam and Yakama fishing villages drying salmon.', prevailingWindOrCurrent: 'The Columbia current and autumn winds up the gorge', navigationMethod: 'Canoes; latitude by sextant' },
      [-120.97, 45.65], [-121.9, 45.6], [-123.3, 46.15],
      { name: 'Cape Disappointment', lat: 46.28, lon: -124.05, date: 'Nov 1805', log: 'Clark writes “Ocian in view! O! the joy”, though they are still in the estuary; a few days later they stand on the shore of the Pacific itself. The whole party, including York and Sacagawea, votes on where to winter.', prevailingWindOrCurrent: 'Pacific gales and rain, day after day', navigationMethod: 'On foot along the shore' },
      { name: 'Fort Clatsop', lat: 46.134, lon: -123.88, date: 'Dec 1805', log: 'The Corps winters in a small fort near the Clatsop people, in rain on all but a dozen days. They leave on 23 March 1806 and reach St. Louis on 23 September 1806.', prevailingWindOrCurrent: 'Pacific winter rain', navigationMethod: 'Winter quarters; Clark finishes his map of the route' },
    ],
  },
  {
    id: 'marco-polo-1271',
    primaryQuote: { text: 'I have not told half of what I saw.', attribution: 'Marco Polo on his deathbed, as recorded by the friar Jacopo d’Acqui (attributed)', year: '1324' },
    routeType: 'overland',
    name: 'Marco Polo’s Overland Journey to Cathay (1271–1275)',
    ship: 'On horseback and with camel caravans; by galley from Venice to Acre',
    years: '1271–1295',
    commander: 'Niccolò and Maffeo Polo, with Niccolò’s son Marco',
    color: '#C77DFF',
    summary:
      'The Venetian merchants Niccolò and Maffeo Polo had already met Kublai Khan. In 1271 they set out again with 17-year-old Marco, carrying oil from the lamp of the Holy Sepulchre for the Khan. They crossed Persia, the Pamirs and the deserts of the Tarim Basin and reached his summer palace about 1275. Marco served the Khan for some 17 years and came home by sea in 1295; his book, written with Rustichello of Pisa, gave Europe its picture of Asia. Dates on the way are approximate.',
    route: [
      { name: 'Venice', lat: 45.4375, lon: 12.3358, date: '1271', log: 'The three Polos leave Venice for the Holy Land, where they will pick up letters from the new Pope, Gregory X, for the Khan.', prevailingWindOrCurrent: 'Summer northerlies down the Adriatic', navigationMethod: 'Galley along the coasts, with compass and portolan chart' },
      [12.9, 45.0], [15.5, 43.0], [17.8, 41.5], [19.0, 40.0], [19.3, 39.8], [20.5, 37.5], [22.5, 36.2], [27.5, 34.9], [30.0, 35.0], [33.0, 34.3],
      { name: 'Acre', lat: 32.9236, lon: 35.0687, date: '1271', log: 'The last crusader stronghold in the Holy Land. The Polos collect the Pope’s letters and two Dominican friars, who soon turn back in fear of war.', prevailingWindOrCurrent: 'Etesian winds of the eastern Mediterranean', navigationMethod: 'Coastal galley' },
      [35.3, 33.9], [35.6, 35.2], [35.6, 36.3], [35.79, 36.77], [41.27, 39.9], [46.29, 38.08], [54.37, 31.9], [57.08, 30.28],
      { name: 'Hormuz', lat: 27.1, lon: 56.45, date: 'c. 1272', log: 'The Polos reach the great market port at the mouth of the Gulf, meaning to sail for China. They distrust the local ships, whose planks are sewn together with coconut-fibre cord instead of nails, and turn back north to go overland.', prevailingWindOrCurrent: 'Fierce summer heat and hot winds off the desert', navigationMethod: 'With caravans, by known roads and guides' },
      [57.08, 30.28], [59.6, 33.5], [66.9, 36.76],
      { name: 'Badakhshan', lat: 37.12, lon: 70.58, date: 'c. 1273', log: 'Marco falls ill and recovers in the cool mountain air, staying perhaps a year. He describes the ruby mines and lapis lazuli of the mountains and horses said to descend from Alexander’s Bucephalus.', prevailingWindOrCurrent: 'Mountain climate of the Hindu Kush', navigationMethod: 'Mountain trails with local guides' },
      [72.5, 36.9],
      { name: 'Pamir Plateau', lat: 37.3, lon: 74.0, date: 'c. 1273', log: 'Twelve days across a high plateau Marco calls the “roof of the world”, so high and cold that no birds fly and fire burns weakly. He describes the great wild sheep later named Ovis ammon polii after him.', prevailingWindOrCurrent: 'Thin air and bitter wind at over 4,000 m', navigationMethod: 'Caravan route over the high passes' },
      { name: 'Kashgar', lat: 39.4721, lon: 75.9876, date: 'c. 1273', log: 'Down from the mountains into the oasis at the western edge of the Tarim Basin. Marco notes its gardens, vineyards and cotton, and its merchants who travel the whole world.', prevailingWindOrCurrent: 'Dry oasis climate', navigationMethod: 'Caravan roads' },
      [77.24, 38.42], [79.93, 37.11], [88.17, 39.02],
      { name: 'Dunhuang (Sachiu)', lat: 40.14, lon: 94.66, date: 'c. 1274', log: 'After the 30-day crossing of the Lop desert, haunted, Marco was told, by spirit voices that lure travellers away, the caravan reaches Sachiu at the start of the Gansu Corridor, where he describes Buddhist temples and their idols.', prevailingWindOrCurrent: 'Desert sandstorms and extreme cold at night', navigationMethod: 'Desert caravan, travelling between wells' },
      [100.45, 38.93], [106.3, 38.5], [111.7, 40.8],
      { name: 'Xanadu (Shangdu)', lat: 42.36, lon: 116.18, date: '1275', log: 'The Polos are received by Kublai Khan at his summer capital, with its marble palace and park full of game. Marco describes a movable palace of gilded cane held up by silk cords.', prevailingWindOrCurrent: 'Cool steppe summer', navigationMethod: 'Escorted by the Khan’s riders along the post roads' },
      { name: 'Cambaluc (Khanbaliq, Beijing)', lat: 39.9, lon: 116.4, date: '1275', log: 'The Khan’s winter capital, newly built. Marco is astonished by its size, its post-horse network and its paper money. He serves the Khan for some 17 years before the Polos sail home in 1292 with a princess bound for Persia.', prevailingWindOrCurrent: 'Continental winter', navigationMethod: 'Imperial roads' },
    ],
  },
  {
    id: 'humboldt-1799',
    routeType: 'overland',
    name: 'Alexander von Humboldt’s American Scientific Expedition (1799–1804)',
    ship: 'Canoes on the Orinoco, mules over the Andes, and coastal ships',
    years: '1799–1804',
    commander: 'Alexander von Humboldt, with the botanist Aimé Bonpland',
    color: '#52B788',
    summary:
      'With a Spanish royal passport and 42 instruments, Humboldt and Bonpland spent five years measuring everything: altitude, temperature, air pressure, magnetism and the plants at each height. They proved the Casiquiare canal links the Orinoco and Amazon, climbed higher on Chimborazo than anyone had, and laid the groundwork for climate science and ecology.',
    route: [
      { name: 'Cumaná', lat: 10.46, lon: -64.18, date: '16 Jul 1799', log: 'After 41 days from Spain, the Pizarro lands Humboldt and Bonpland on the Venezuelan coast. Humboldt watches the great Leonid meteor shower here on the night of 11–12 November 1799.', prevailingWindOrCurrent: 'North-east trade winds', navigationMethod: 'Chronometer and sextant for longitude and latitude, at every stop' },
      [-66.92, 10.5], [-67.43, 8.94],
      { name: 'San Fernando de Apure', lat: 7.89, lon: -67.47, date: 'Mar 1800', log: 'Across the burning llanos, where they study electric eels by driving horses into a pool, the travellers reach the Apure and go down it by canoe to the Orinoco.', prevailingWindOrCurrent: 'Dry season heat on the llanos', navigationMethod: 'Canoe; positions by sextant and artificial horizon' },
      [-66.8, 7.6], [-67.6, 5.6], [-67.6, 3.9], [-67.05, 1.92],
      { name: 'Casiquiare Canal', lat: 3.17, lon: -65.55, date: 'May 1800', log: 'From the Rio Negro they paddle up the Casiquiare, a natural channel joining the Amazon and Orinoco basins, through clouds of mosquitoes, and reach the Orinoco at Esmeralda. Humboldt fixes its course by the stars.', prevailingWindOrCurrent: 'Rainforest rains and torrents', navigationMethod: 'Canoe; latitude by star sights' },
      [-66.6, 4.2], [-67.5, 6.1], [-65.5, 7.7],
      { name: 'Angostura', lat: 8.12, lon: -63.55, date: 'Jun 1800', log: 'Back down the Orinoco to Angostura (now Ciudad Bolívar). Both men fall ill with fever. They return overland to the coast and in November sail for Cuba, landing again at Cartagena in March 1801.', prevailingWindOrCurrent: 'Orinoco floods of the rainy season', navigationMethod: 'Canoe; then by land to the coast' },
      [-64.69, 10.13], [-65.0, 10.6], [-66.5, 12.8], [-69.5, 12.9], [-71.5, 12.8], [-74.5, 11.6], [-75.6, 11.0],
      { name: 'Cartagena', lat: 10.4, lon: -75.55, date: 'Mar 1801', log: 'From Cuba to Cartagena, then weeks up the Magdalena River and on mule-back to Bogotá to meet the botanist José Celestino Mutis.', prevailingWindOrCurrent: 'Trade winds of the Caribbean', navigationMethod: 'By ship, then river boats' },
      [-74.8, 8.9], [-74.08, 4.6], [-76.6, 2.44],
      { name: 'Quito', lat: -0.22, lon: -78.51, date: 'Jan 1802', log: 'Humboldt spends months in Quito and climbs the volcanoes around it, among them Pichincha, measuring their heights and the plants and animals that live at each level.', prevailingWindOrCurrent: 'Thin, cool air at 2,850 m', navigationMethod: 'Barometer for altitude; sextant for position' },
      { name: 'Mount Chimborazo', lat: -1.469, lon: -78.817, date: '23 Jun 1802', log: 'With Bonpland and Carlos Montúfar, Humboldt climbs to about 5,878 m on Chimborazo (summit 6,263 m), higher than anyone was known to have climbed, until a crevasse stops them. His sketch of the mountain’s plant zones by height, the Naturgemälde, becomes a founding image of ecology. Measuring the strength of the Earth’s magnetism across the Andes, he finds it grows weaker toward the magnetic equator, which he crosses in northern Peru.', prevailingWindOrCurrent: 'Icy wind and altitude sickness above 5,000 m', navigationMethod: 'Barometer for height; dip needle and oscillating magnet for geomagnetic intensity' },
      [-79.0, -2.9], [-78.5, -7.16], [-79.03, -8.11],
      { name: 'Callao (Lima)', lat: -12.05, lon: -77.15, date: '9 Nov 1802', log: 'Humboldt observes the transit of Mercury across the Sun from Callao, fixing Lima’s longitude. He measures the cold coastal current that later takes his name, and studies guano as fertiliser.', prevailingWindOrCurrent: 'The cold Humboldt (Peru) Current and coastal fog', navigationMethod: 'Telescope timing of the transit for longitude' },
      [-77.6, -12.1], [-82.5, -6.0], [-82.0, 0.0], [-90.0, 8.0], [-95.5, 13.0], [-99.0, 16.0],
      { name: 'Acapulco', lat: 16.85, lon: -99.88, date: 'Mar 1803', log: 'By ship up the Pacific coast, with a stop at Guayaquil, to New Spain. From Acapulco they ride up into the highlands.', prevailingWindOrCurrent: 'North-west winds along the Mexican coast', navigationMethod: 'Coastal ship; then on mule-back' },
      [-99.6, 18.56],
      { name: 'Mexico City', lat: 19.43, lon: -99.13, date: 'Apr 1803', log: 'A year in New Spain studying its mines, people and statistics. Humboldt then sails to Cuba and the United States, meeting Thomas Jefferson, before returning to Europe in August 1804.', prevailingWindOrCurrent: 'Highland climate at 2,240 m', navigationMethod: 'Barometric levelling of the road from the coast' },
    ],
  },
  {
    id: 'trans-siberian-1916',
    routeType: 'overland',
    name: 'Trans-Siberian Railway Historic Corridor (1891–1916)',
    ship: 'Steam trains, with a train-ferry across Lake Baikal until the Circum-Baikal line opened',
    // Starts at 1885 so the Ural line it joined at Yekaterinburg falls inside the corridor's years.
    years: '1885–1916',
    commander: 'Built for the Russian Empire under Sergei Witte; begun by Tsarevich Nicholas at Vladivostok',
    color: '#9D8189',
    summary:
      'The longest railway in the world, about 9,300 km from Moscow to the Pacific across seven time zones. It was built from both ends at once, through taiga, swamp and permafrost, with bridges over the great Siberian rivers. Through trains ran from 1904 by way of Manchuria; the all-Russian route was complete when the Amur bridge at Khabarovsk opened in 1916. Stop dates are when the line reached each city; at Yekaterinburg it joined the Ural line, already open to Tyumen by 1885.',
    route: [
      { name: 'Moscow (Yaroslavsky station)', lat: 55.7766, lon: 37.6573, date: 'Oct 1916', log: 'With the Amur bridge finished, a passenger can ride from Moscow to Vladivostok entirely on Russian soil. Today trains for Vladivostok still leave from the Yaroslavsky station.', prevailingWindOrCurrent: 'Continental climate', navigationMethod: 'By rail' },
      [39.87, 57.63], [49.65, 58.6], [56.25, 58.01],
      { name: 'Yekaterinburg (Urals)', lat: 56.84, lon: 60.61, date: '1885', log: 'The gateway through the Ural Mountains from Europe into Asia. The Ural line linked it to Perm in 1878 and to Tyumen in 1885.', prevailingWindOrCurrent: 'Ural winters', navigationMethod: 'By rail' },
      [65.53, 57.15], [73.37, 54.99], [82.92, 55.03], [92.87, 56.01],
      { name: 'Irkutsk & Lake Baikal', lat: 52.29, lon: 104.28, date: 'Aug 1898', log: 'The railway reaches Irkutsk. Lake Baikal, the deepest lake on Earth, blocks the way; from 1900 the icebreaker train-ferry Baikal carries whole trains across, and in winter rails are even laid over the ice. The Circum-Baikal line around the southern shore, with 39 tunnels, opens in 1904–05.', prevailingWindOrCurrent: 'Lake ice up to a metre thick in winter', navigationMethod: 'By rail and train-ferry' },
      [103.71, 51.66], [104.8, 51.53], [105.5, 51.6], [106.1, 51.75], [107.58, 51.83],
      { name: 'Chita', lat: 52.03, lon: 113.5, date: '1900', log: 'Beyond Baikal the Trans-Baikal line reaches Chita. From here the first through trains ran south-east across Manchuria on the Chinese Eastern Railway. After the war with Japan in 1904–05, Russia built the longer Amur line on its own soil.', prevailingWindOrCurrent: 'Dry, bitter cold in winter', navigationMethod: 'By rail' },
      [123.94, 53.98], [128.47, 50.92],
      { name: 'Khabarovsk', lat: 48.48, lon: 135.07, date: 'Oct 1916', log: 'The Amur bridge, about 2.6 km long, opens at Khabarovsk and completes the all-Russian route. The Ussuri line south to Vladivostok had reached the city in 1897.', prevailingWindOrCurrent: 'The Amur freezes for five months a year', navigationMethod: 'By rail' },
      [133.0, 46.0],
      { name: 'Vladivostok', lat: 43.12, lon: 131.89, date: '31 May 1891', log: 'The Tsarevich Nicholas, the future Nicholas II, wheels the first barrow of earth and lays the first stone of the Ussuri line, beginning the Trans-Siberian at its Pacific end (19 May in the Russian calendar of the time). Kilometre post 9,288 stands on the platform.', prevailingWindOrCurrent: 'Pacific monsoon summers and frozen winters', navigationMethod: 'By rail' },
    ],
  },
]
