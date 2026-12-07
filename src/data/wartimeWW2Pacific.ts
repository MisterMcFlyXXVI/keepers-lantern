import { arrow, battle, fc, front, ring, zone, type Campaign, type LonLat } from './wartimeGeo'

/**
 * World War II in the Pacific, December 1941 – August 1945, in six phases.
 * Zones are schematic (after the West Point Atlas and the US Army's "Reports of
 * General MacArthur"); islands are picked out by clipping to the coast.
 */

const JAPAN: LonLat[] = [[129.0, 30.0], [131.5, 31.0], [140.5, 34.5], [142.5, 38.0], [142.0, 42.5], [145.8, 43.4], [145.5, 45.6], [141.5, 45.6], [139.5, 42.0], [139.0, 38.5], [136.0, 36.5], [132.0, 35.5], [129.5, 34.0], [128.8, 32.5]]
const RYUKYU: LonLat[] = [[126.5, 24.0], [131.5, 24.0], [131.5, 28.8], [126.5, 28.8]]
const KARAFUTO: LonLat[] = [[141.5, 45.8], [144.8, 45.8], [144.8, 50.0], [141.5, 50.0]]
const KURILS: LonLat[] = [[145.5, 43.3], [147.0, 43.3], [156.8, 50.0], [156.8, 51.0], [155.5, 51.0], [145.5, 44.5]]
const TAIWAN: LonLat[] = [[119.5, 21.8], [122.2, 21.8], [122.2, 25.4], [119.5, 25.4]]
const KOREA: LonLat[] = [[124.2, 37.5], [126.5, 34.2], [129.6, 35.0], [129.6, 37.0], [130.7, 42.3], [129.8, 42.9], [128.0, 41.6], [126.0, 41.0], [124.3, 40.0]]
const MANCHUKUO: LonLat[] = [[124.3, 40.0], [121.5, 39.0], [119.5, 39.8], [117.5, 40.5], [116.0, 42.0], [119.0, 46.5], [116.0, 47.0], [117.8, 49.5], [119.5, 50.0], [120.5, 53.3], [125.5, 53.0], [127.5, 49.6], [130.5, 48.9], [135.0, 48.4], [133.5, 45.0], [131.0, 45.0], [131.3, 43.0], [130.7, 42.5], [129.8, 42.9], [128.0, 41.6], [126.0, 41.0]]
/** The long Sino-Japanese front, north to south. */
const CHINA_FRONT: LonLat[] = [[111.0, 41.8], [110.5, 40.0], [111.0, 37.5], [112.0, 35.0], [114.5, 34.5], [113.0, 32.0], [111.5, 30.6], [113.0, 29.0], [114.5, 28.6], [116.0, 29.5], [118.0, 29.5], [120.5, 29.6], [121.5, 29.4]]
const CHINA_OCCUPIED: LonLat[] = ring(CHINA_FRONT, [[122.5, 31.0], [122.6, 37.4], [121.5, 39.0], [119.5, 39.8], [117.5, 40.5], [116.0, 42.0]])
const FREE_CHINA: LonLat[] = ring(CHINA_FRONT, [[120.5, 27.0], [119.5, 25.5], [117.0, 23.5], [114.6, 22.6], [114.0, 22.4], [112.5, 22.0], [110.0, 21.4], [108.0, 21.6], [106.0, 22.8], [101.0, 21.5], [98.5, 24.0], [97.5, 28.0], [99.0, 30.0], [98.0, 34.0], [100.0, 37.0], [103.0, 37.5], [106.0, 39.0], [110.0, 41.0]])
const CANTON: LonLat[] = [[112.5, 22.3], [114.0, 22.6], [114.0, 23.6], [112.5, 23.6]]
const HAINAN: LonLat[] = [[108.5, 18.0], [111.2, 18.0], [111.2, 20.2], [108.5, 20.2]]
const HONG_KONG: LonLat[] = [[113.85, 22.15], [114.45, 22.15], [114.45, 22.55], [113.85, 22.55]]
const INDOCHINA: LonLat[] = [[102.1, 22.4], [106.0, 22.8], [108.0, 21.6], [106.5, 19.0], [109.5, 12.0], [106.5, 8.5], [104.5, 10.5], [102.5, 12.0], [105.5, 14.5], [104.8, 16.5], [102.0, 18.0], [101.2, 19.5], [101.0, 21.5]]
const THAILAND: LonLat[] = [[98.5, 16.0], [99.5, 18.0], [100.2, 21.5], [101.2, 19.5], [102.0, 18.0], [104.8, 16.5], [105.5, 14.5], [102.5, 12.0], [100.0, 13.2], [99.3, 10.0], [101.0, 6.8], [100.1, 6.5], [98.3, 7.9], [98.6, 10.0], [99.2, 13.5]]
const MALAYA: LonLat[] = [[100.1, 6.5], [102.1, 6.2], [104.4, 1.2], [103.5, 1.1], [100.3, 3.0]]
const BURMA: LonLat[] = [[92.2, 21.0], [93.5, 24.5], [95.0, 26.6], [97.5, 28.4], [98.7, 25.0], [97.7, 24.0], [98.2, 22.0], [100.2, 21.5], [99.5, 18.0], [98.5, 16.0], [99.2, 13.5], [98.6, 10.0], [97.5, 16.5], [94.5, 16.0]]
const INDIA: LonLat[] = [[68.0, 23.5], [72.5, 21.0], [77.0, 8.0], [80.3, 13.0], [87.0, 21.5], [92.2, 21.0], [94.5, 24.5], [97.0, 27.6], [92.0, 28.0], [88.0, 27.5], [80.0, 30.0], [74.0, 35.0], [71.0, 34.0], [67.0, 25.0]]
const DUTCH_INDIES: LonLat[] = [[94.8, 6.0], [98.0, 4.0], [104.0, 1.0], [109.0, 2.0], [109.6, 1.5], [114.5, 1.5], [115.5, 4.2], [117.5, 4.3], [119.0, 5.0], [127.5, 2.5], [131.0, -0.5], [141.0, -2.6], [141.0, -9.2], [125.0, -10.5], [114.0, -9.0], [105.0, -7.0], [101.0, -3.5], [95.0, 2.5]]
const BRITISH_BORNEO: LonLat[] = [[109.6, 1.5], [114.5, 1.5], [115.5, 4.2], [117.5, 4.3], [119.5, 5.5], [117.0, 7.2], [115.5, 5.5], [111.0, 2.5]]
const PHILIPPINES: LonLat[] = [[116.5, 5.0], [127.0, 5.5], [126.5, 10.0], [125.0, 13.0], [124.5, 14.0], [122.5, 18.5], [120.5, 19.0], [119.5, 15.0], [119.5, 10.0]]
const AUSTRALIA: LonLat[] = [[113.0, -22.0], [114.0, -34.5], [129.0, -32.0], [136.0, -35.5], [140.0, -38.5], [146.5, -39.2], [150.0, -37.5], [153.7, -28.0], [153.0, -24.5], [146.0, -18.5], [145.4, -14.8], [142.5, -10.6], [141.5, -12.5], [136.5, -11.8], [131.0, -11.0], [129.0, -15.0], [122.0, -17.5]]
const TASMANIA: LonLat[] = [[144.5, -40.5], [148.5, -40.5], [148.5, -43.7], [144.5, -43.7]]
const NEW_GUINEA_EAST: LonLat[] = [[141.0, -2.6], [147.0, -1.8], [153.0, -3.0], [155.8, -5.6], [155.5, -6.9], [151.0, -11.0], [147.0, -10.5], [141.0, -9.2]]
/** The north coast of New Guinea, New Britain & New Ireland, taken by Japan in early 1942. */
const NEW_GUINEA_NORTH: LonLat[] = [[141.0, -2.6], [147.0, -1.8], [153.0, -3.0], [152.0, -5.0], [148.0, -6.5], [147.0, -7.0], [145.0, -5.5], [141.0, -3.5]]
const PAPUA: LonLat[] = [[141.0, -3.5], [145.0, -5.5], [147.0, -7.0], [148.0, -6.5], [150.5, -9.5], [151.0, -11.0], [147.0, -10.5], [141.0, -9.2]]
const SOLOMONS: LonLat[] = [[155.6, -6.6], [157.5, -6.6], [162.6, -10.0], [162.4, -11.0], [159.3, -10.0], [156.0, -8.3]]
const GUADALCANAL: LonLat[] = [[159.5, -9.0], [161.0, -9.0], [161.0, -10.0], [159.5, -10.0]]
const NORTH_SOLOMONS: LonLat[] = [[154.5, -5.0], [158.5, -7.5], [158.5, -8.8], [155.0, -7.0]]
const MANDATE: LonLat[] = [[130.5, 2.5], [130.5, 9.0], [142.0, 16.0], [144.0, 20.6], [146.5, 20.6], [146.5, 14.5], [145.2, 13.9], [144.4, 13.0], [150.0, 10.0], [160.0, 11.0], [172.5, 15.0], [172.5, 4.5], [160.0, 4.5], [150.0, 3.5]]
const CAROLINES: LonLat[] = [[130.5, 2.5], [130.5, 9.0], [142.0, 12.0], [150.0, 10.0], [160.0, 11.0], [160.0, 4.5], [150.0, 3.5]]
const MARSHALLS: LonLat[] = [[160.0, 4.5], [172.5, 4.5], [172.5, 15.0], [160.0, 11.0]]
const MARIANAS: LonLat[] = [[144.4, 13.0], [146.5, 14.5], [146.5, 20.6], [144.0, 20.6]]
const GILBERTS: LonLat[] = [[172.0, -3.0], [177.0, -3.0], [177.0, 3.5], [172.0, 3.5]]
const GUAM: LonLat[] = [[144.5, 13.2], [145.0, 13.2], [145.0, 13.7], [144.5, 13.7]]
const WAKE: LonLat[] = [[166.4, 19.1], [166.8, 19.1], [166.8, 19.45], [166.4, 19.45]]
const HAWAII: LonLat[] = [[-160.5, 18.8], [-154.7, 18.8], [-154.7, 22.4], [-160.5, 22.4]]
const MIDWAY: LonLat[] = [[-177.6, 28.1], [-177.2, 28.1], [-177.2, 28.3], [-177.6, 28.3]]
const ALEUTIANS_WEST: LonLat[] = [[172.5, 52.5], [178.0, 51.5], [178.0, 53.0], [172.5, 53.0]]
const IWO_JIMA: LonLat[] = [[141.2, 24.7], [141.4, 24.7], [141.4, 24.85], [141.2, 24.85]]
const OKINAWA: LonLat[] = [[127.6, 26.0], [128.4, 26.0], [128.4, 26.95], [127.6, 26.95]]

/** Japan's defensive perimeter at its widest. */
const PERIMETER_1942: LonLat[] = [[92.0, 21.0], [93.0, 12.0], [95.0, 4.0], [100.0, -6.0], [110.0, -9.5], [125.0, -10.5], [131.0, -9.0], [141.0, -9.5], [147.0, -8.5], [152.0, -9.0], [158.0, -9.0], [163.0, -6.0], [173.0, 1.5], [167.0, 19.3], [170.0, 30.0], [178.0, 45.0]]
const BURMA_FRONT_1942: LonLat[] = [[92.5, 21.5], [94.0, 23.5], [94.8, 25.0], [96.5, 26.5], [97.5, 27.5]]

const japanCore = (withOkinawa = true) => zone('axis', 'core', 'Empire of Japan, with Korea, Taiwan & Karafuto', JAPAN, KOREA, TAIWAN, KARAFUTO, KURILS, ...(withOkinawa ? [RYUKYU] : []))
const chinaFronts = () => [
  zone('axis', 'occupied', 'Japanese-occupied China', CHINA_OCCUPIED, CANTON, HAINAN),
  zone('allied', 'core', 'Unoccupied China (Nationalist & Communist)', FREE_CHINA),
]
const alliedRear = () => [
  zone('allied', 'core', 'British India', INDIA),
  zone('allied', 'core', 'Australia', AUSTRALIA, TASMANIA),
  zone('allied', 'core', 'Hawaii & Midway', HAWAII, MIDWAY),
]

export const WW2_PACIFIC: Campaign = {
  id: 'ww2-pacific',
  title: 'World War II — Pacific Theater',
  short: 'WWII Pacific',
  span: '1941–1945',
  sides: [
    { faction: 'allied', label: 'Allies' },
    { faction: 'axis', label: 'Japan' },
  ],
  palette: { allied: '#2B5B84', axis: '#8B2635', neutral: '#8E8A7E', contested: '#C9A13B' },
  labels: { neutral: 'Neutral', contested: 'Contested' },
  sources: 'Schematic zones after the West Point Atlas of the Second World War and the Reports of General MacArthur; coasts from Natural Earth.',
  phases: [
    {
      phaseId: 'dec-1941',
      dateLabel: 'Dec 1941',
      isoDate: '1941-12-07',
      title: 'Pearl Harbor, Malaya & the Philippines Invasion',
      badge: 'Pearl Harbor',
      strategicSummary:
        'Japan, at war in China since 1937 and already in Indochina, strikes across half the world in a single day. Carrier aircraft wreck the US Pacific Fleet’s battleships at Pearl Harbor on the morning of 7 December 1941; within hours Japanese troops land in Malaya and Thailand and bombers hit the Philippines, Guam, Wake and Hong Kong. On 10 December the Prince of Wales and Repulse are sunk off Malaya. Hong Kong falls on Christmas Day.',
      commanders: [
        { faction: 'allied', names: ['Husband Kimmel', 'Douglas MacArthur', 'Arthur Percival', 'Tom Phillips'] },
        { faction: 'axis', names: ['Isoroku Yamamoto', 'Chūichi Nagumo', 'Tomoyuki Yamashita', 'Masaharu Homma'] },
      ],
      turningPointBattle: 'Attack on Pearl Harbor',
      focus: { center: [150.0, 15.0], zoom: 1.9 },
      zones: fc([
        japanCore(),
        zone('axis', 'core', 'Japanese South Seas Mandate', MANDATE),
        zone('axis', 'occupied', 'Manchukuo (Japanese puppet state)', MANCHUKUO),
        zone('axis', 'occupied', 'French Indochina (Japanese-occupied)', INDOCHINA),
        zone('axis', 'core', 'Thailand (allied with Japan from 21 Dec)', THAILAND),
        ...chinaFronts(),
        zone('contested', 'contested', 'Malaya: Japanese landings, 8 Dec', MALAYA),
        zone('contested', 'contested', 'Philippines: invaded from 8 Dec', PHILIPPINES),
        zone('contested', 'contested', 'Hong Kong (falls 25 Dec)', HONG_KONG),
        zone('axis', 'occupied', 'Guam & Wake (taken 10 & 23 Dec)', GUAM, WAKE),
        zone('allied', 'core', 'Netherlands East Indies', DUTCH_INDIES),
        zone('allied', 'core', 'British Burma & Borneo', BURMA, BRITISH_BORNEO),
        zone('allied', 'core', 'Australian New Guinea & the Solomons', NEW_GUINEA_EAST, SOLOMONS),
        ...alliedRear(),
      ]),
      frontlines: fc([
        front('Sino-Japanese front', CHINA_FRONT),
        front('Malayan front, mid-December', [[100.4, 5.3], [101.5, 5.3], [102.3, 5.5]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Kidō Butai: Hitokappu Bay to Pearl Harbor', [[147.5, 44.8], [175.0, 41.0], [-165.0, 32.0], [-158.0, 26.0], [-157.95, 21.4]]),
        arrow('amphibious', 'axis', 'Twenty-Fifth Army lands at Kota Bharu & Singora', [[106.5, 10.5], [103.5, 7.8], [102.25, 6.15]]),
        arrow('amphibious', 'axis', 'Fourteenth Army from Formosa to Lingayen Gulf', [[120.5, 22.5], [119.8, 19.0], [120.3, 16.3]]),
        arrow('offensive', 'axis', 'Thirty-Eighth Division into Hong Kong', [[114.0, 22.9], [114.15, 22.45]]),
      ]),
      keyBattles: [
        battle('Attack on Pearl Harbor', -157.95, 21.36, '7 Dec 1941', '1941-12-07', 'At 7:55 a.m. the first of 353 Japanese aircraft from six carriers dive on Battleship Row. Arizona explodes and Oklahoma capsizes; 2,403 Americans are killed. The US carriers are at sea and escape.'),
        battle('Landing at Kota Bharu', 102.25, 6.13, '8 Dec 1941', '1941-12-08', 'Japanese troops wade ashore in northern Malaya about an hour before the bombs fall on Pearl Harbor: the true opening shots of the Pacific War.'),
        battle('Sinking of Prince of Wales & Repulse', 104.47, 3.55, '10 Dec 1941', '1941-12-10', 'Without air cover, Force Z is caught off Kuantan by land-based torpedo bombers from Saigon. Both capital ships are sunk in under two hours; Admiral Phillips goes down with his flagship.'),
        battle('Fall of Hong Kong', 114.17, 22.28, '25 Dec 1941', '1941-12-25', 'After eighteen days of fighting, the British, Canadian and Indian garrison surrenders on “Black Christmas”.'),
      ],
    },
    {
      phaseId: 'may-1942',
      dateLabel: 'May 1942',
      isoDate: '1942-05-08',
      title: 'Maximum Japanese Perimeter: Burma, the Dutch East Indies & New Guinea',
      badge: 'Maximum perimeter',
      strategicSummary:
        'In five months Japan conquers an empire. Singapore surrenders on 15 February, the Allied fleet is destroyed in the Java Sea, the Dutch East Indies fall in March, Rangoon in March and Mandalay in May, and Corregidor on 6 May. Japan’s perimeter now runs from Burma to the Gilbert Islands. In the Coral Sea, the first battle fought entirely by carrier aircraft turns back the invasion fleet bound for Port Moresby.',
      commanders: [
        { faction: 'allied', names: ['Frank Jack Fletcher', 'Douglas MacArthur', 'Jonathan Wainwright', 'Chester Nimitz', 'Harold Alexander'] },
        { faction: 'axis', names: ['Shigeyoshi Inoue', 'Takeo Takagi', 'Tomoyuki Yamashita', 'Shōjirō Iida'] },
      ],
      turningPointBattle: 'Battle of the Coral Sea',
      focus: { center: [128.0, 0.0], zoom: 2.2 },
      zones: fc([
        japanCore(),
        zone('axis', 'core', 'Japanese South Seas Mandate', MANDATE),
        zone('axis', 'occupied', 'Manchukuo', MANCHUKUO),
        zone('axis', 'core', 'Thailand (allied with Japan)', THAILAND),
        ...chinaFronts(),
        zone('axis', 'occupied', 'Occupied Southeast Asia: Indochina, Malaya, Burma & Hong Kong', INDOCHINA, MALAYA, BURMA, HONG_KONG),
        zone('axis', 'occupied', 'Occupied Philippines (Corregidor falls 6 May)', PHILIPPINES),
        zone('axis', 'occupied', 'Occupied Dutch East Indies & Borneo', DUTCH_INDIES, BRITISH_BORNEO),
        zone('axis', 'occupied', 'North coast of New Guinea, New Britain & Guam', NEW_GUINEA_NORTH, GUAM, WAKE, GILBERTS),
        zone('contested', 'contested', 'Solomon Islands (Tulagi taken 3 May)', SOLOMONS),
        zone('allied', 'core', 'Papua (Port Moresby held)', PAPUA),
        ...alliedRear(),
      ]),
      frontlines: fc([
        front('Japan’s defensive perimeter, May 1942', PERIMETER_1942),
        front('Burma–India frontier', BURMA_FRONT_1942),
        front('Sino-Japanese front', CHINA_FRONT),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'axis', 'Operation Mo: invasion force for Port Moresby (turned back)', [[152.2, -4.2], [153.5, -8.0], [151.0, -10.8], [147.6, -9.8]]),
        arrow('offensive', 'axis', 'Fifteenth Army through Burma', [[96.2, 16.8], [95.9, 19.8], [96.1, 21.97], [97.4, 25.4]]),
        arrow('retreat', 'allied', 'Burma Corps’ retreat to India', [[96.1, 21.97], [94.5, 23.4], [93.94, 24.8]]),
        arrow('offensive', 'allied', 'Doolittle Raid, 18 April', [[153.4, 35.7], [139.7, 35.7], [119.0, 29.5]]),
      ]),
      keyBattles: [
        battle('Battle of the Coral Sea', 155.0, -15.0, '4–8 May 1942', '1942-05-08', 'For the first time two fleets fight without ever sighting each other. Lexington is lost and Shōhō sunk, but the Port Moresby invasion is called off, and Shōkaku and Zuikaku miss Midway a month later.'),
        battle('Fall of Corregidor', 120.57, 14.38, '6 May 1942', '1942-05-06', 'After months on Bataan and weeks of shelling in the Malinta Tunnel, General Wainwright surrenders the fortress island in Manila Bay.'),
        battle('Fall of Singapore', 103.82, 1.35, '15 Feb 1942', '1942-02-15', 'Yamashita’s 30,000 men bluff a garrison of some 85,000 into surrender: the largest capitulation in British history.'),
        battle('Battle of the Java Sea', 112.5, -6.0, '27 Feb 1942', '1942-02-27', 'Karel Doorman’s scratch Allied squadron is shattered by Japanese cruisers and long-range torpedoes. Java falls in early March.'),
      ],
    },
    {
      phaseId: 'jun-1942',
      dateLabel: 'Jun 1942',
      isoDate: '1942-06-04',
      title: 'The Battle of Midway Turning Point',
      badge: 'Midway',
      strategicSummary:
        'Yamamoto aims to draw the last American carriers to their destruction by seizing Midway atoll. Forewarned by codebreakers at Pearl Harbor, Nimitz lays an ambush north-east of the atoll. On the morning of 4 June dive bombers from Enterprise and Yorktown catch the Japanese carriers re-arming: in five minutes Akagi, Kaga and Sōryū are ablaze, and Hiryū follows that afternoon. Japan never again takes the offensive in the central Pacific.',
      commanders: [
        { faction: 'allied', names: ['Chester Nimitz', 'Raymond Spruance', 'Frank Jack Fletcher', 'Joseph Rochefort'] },
        { faction: 'axis', names: ['Isoroku Yamamoto', 'Chūichi Nagumo', 'Tamon Yamaguchi'] },
      ],
      turningPointBattle: 'Battle of Midway',
      focus: { center: [-172.0, 30.0], zoom: 2.6 },
      zones: fc([
        japanCore(),
        zone('axis', 'core', 'Japanese South Seas Mandate', MANDATE),
        zone('axis', 'occupied', 'Manchukuo', MANCHUKUO),
        ...chinaFronts(),
        zone('axis', 'occupied', 'Occupied Southeast Asia, Philippines & East Indies', INDOCHINA, MALAYA, BURMA, HONG_KONG, PHILIPPINES, DUTCH_INDIES, BRITISH_BORNEO),
        zone('axis', 'occupied', 'Occupied Pacific islands', NEW_GUINEA_NORTH, GUAM, WAKE, GILBERTS),
        zone('axis', 'occupied', 'Attu & Kiska (occupied 6–7 June)', ALEUTIANS_WEST),
        zone('contested', 'contested', 'Solomon Islands', SOLOMONS),
        zone('allied', 'core', 'Papua', PAPUA),
        ...alliedRear(),
      ]),
      frontlines: fc([front('Japan’s defensive perimeter', PERIMETER_1942)]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Kidō Butai toward Midway', [[135.5, 33.5], [160.0, 31.5], [-178.0, 30.6], [-178.6, 30.2]]),
        arrow('offensive', 'allied', 'Task Forces 16 & 17 from “Point Luck”', [[-173.0, 32.0], [-175.5, 31.0], [-177.0, 30.6]]),
        arrow('amphibious', 'axis', 'Northern Force to the Aleutians', [[156.0, 50.5], [166.0, 52.5], [173.2, 52.9]]),
        arrow('retreat', 'axis', 'The Combined Fleet turns for home', [[-179.0, 30.5], [170.0, 32.0], [150.0, 33.5]]),
      ]),
      keyBattles: [
        battle('Battle of Midway', -177.37, 28.21, '4–7 Jun 1942', '1942-06-04', 'At 10:22 a.m. Dauntless dive bombers led by Wade McClusky and Max Leslie hit Kaga, Akagi and Sōryū with their decks crowded with armed and fuelled aircraft. Four Japanese fleet carriers are lost; Yorktown is the American price.'),
        battle('Dutch Harbor', -166.54, 53.89, '3–4 Jun 1942', '1942-06-03', 'Carrier aircraft from Ryūjō and Jun’yō strike the US base in the Aleutians, the northern half of Yamamoto’s plan.'),
        battle('Occupation of Attu', 173.2, 52.9, '7 Jun 1942', '1942-06-07', 'Japanese troops land on Attu and Kiska, the only American soil occupied in the war. They are not driven out until 1943.'),
      ],
    },
    {
      phaseId: 'feb-1943',
      dateLabel: 'Feb 1943',
      isoDate: '1943-02-09',
      title: 'Guadalcanal & the Solomons Counteroffensive',
      badge: 'Guadalcanal',
      strategicSummary:
        'On 7 August 1942 US Marines land on Guadalcanal and seize the airfield Japan is building there. For six months land, sea and air battles rage around Henderson Field and the waters of “Ironbottom Sound”, while the “Tokyo Express” runs reinforcements down the Slot at night. In New Guinea Australians halt the Japanese on the Kokoda Track and retake Buna and Gona. In early February 1943 Japan evacuates Guadalcanal; the Allied counteroffensive has begun.',
      commanders: [
        { faction: 'allied', names: ['Alexander Vandegrift', 'Alexander Patch', 'William Halsey', 'Douglas MacArthur', 'Robert Eichelberger'] },
        { faction: 'axis', names: ['Harukichi Hyakutake', 'Hitoshi Imamura', 'Gunichi Mikawa', 'Raizō Tanaka'] },
      ],
      turningPointBattle: 'Guadalcanal campaign',
      focus: { center: [155.0, -8.0], zoom: 4.0 },
      zones: fc([
        japanCore(),
        zone('axis', 'core', 'Japanese South Seas Mandate', MANDATE),
        zone('axis', 'occupied', 'Manchukuo', MANCHUKUO),
        ...chinaFronts(),
        zone('axis', 'occupied', 'Occupied Southeast Asia, Philippines & East Indies', INDOCHINA, MALAYA, BURMA, HONG_KONG, PHILIPPINES, DUTCH_INDIES, BRITISH_BORNEO),
        zone('axis', 'occupied', 'Japanese-held New Guinea coast, Rabaul & the northern Solomons', NEW_GUINEA_NORTH, NORTH_SOLOMONS, GUAM, WAKE, GILBERTS, ALEUTIANS_WEST),
        zone('allied', 'occupied', 'Guadalcanal & Tulagi (secured 9 Feb)', GUADALCANAL),
        zone('allied', 'core', 'Papua (Buna & Gona retaken)', PAPUA),
        ...alliedRear(),
      ]),
      frontlines: fc([
        front('Wau–Mubo front, New Guinea', [[146.5, -7.0], [146.75, -7.35], [147.0, -7.4], [147.5, -7.9]]),
        front('The Slot: Japanese outposts to Guadalcanal', [[156.5, -7.6], [158.0, -8.4], [159.3, -9.0]]),
        front('Burma–India frontier', BURMA_FRONT_1942),
        front('Sino-Japanese front', CHINA_FRONT),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'allied', 'Operation Watchtower: 1st Marine Division to Guadalcanal, 7 Aug 1942', [[166.45, -22.27], [163.5, -14.0], [160.05, -9.4]]),
        arrow('naval-blockade', 'axis', 'The “Tokyo Express” down the Slot', [[155.8, -6.8], [157.5, -8.0], [159.8, -9.2]]),
        arrow('retreat', 'axis', 'Operation Ke: 10,652 men evacuated, 1–7 Feb', [[159.8, -9.25], [157.4, -7.9], [155.7, -6.8]]),
        arrow('offensive', 'allied', 'Kokoda Track counteroffensive to Buna', [[147.2, -9.45], [147.73, -8.88], [148.4, -8.67]]),
      ]),
      keyBattles: [
        battle('Henderson Field, Guadalcanal', 160.05, -9.43, 'Aug 1942 – Feb 1943', '1943-02-09', 'The airfield the Marines finished and named for a Midway pilot became the prize of the campaign. On 9 February 1943 General Patch reports “Tokyo Express no longer has terminus on Guadalcanal.”'),
        battle('Naval Battle of Guadalcanal', 159.9, -9.2, '13–15 Nov 1942', '1942-11-13', 'In a night melee at point-blank range, and then a battleship duel two nights later, the US Navy stops the last great Japanese convoy. Admirals Callaghan and Scott are killed.'),
        battle('Buna–Gona', 148.4, -8.67, 'Nov 1942 – Jan 1943', '1943-01-22', 'Australian and American troops take the Japanese beachheads in Papua bunker by bunker, through swamp, heat and disease.'),
        battle('Battle of Wau', 146.72, -7.34, '29–31 Jan 1943', '1943-01-29', 'Australian reinforcements, flown in under fire, hold the mountain airstrip at Wau against a Japanese assault.'),
      ],
    },
    {
      phaseId: 'oct-1944',
      dateLabel: 'Oct 1944',
      isoDate: '1944-10-25',
      title: 'Leyte Gulf & Central Pacific Island-Hopping',
      badge: 'Leyte Gulf',
      strategicSummary:
        'Two American offensives converge on the Philippines. Nimitz’s Central Pacific drive takes the Gilberts (Tarawa), the Marshalls and, in June 1944, the Marianas, destroying Japan’s carrier air arm in the Battle of the Philippine Sea. MacArthur leapfrogs along New Guinea to Morotai. On 20 October the Sixth Army lands on Leyte. Japan commits its whole fleet: in the Battle of Leyte Gulf, the largest naval battle in history, the Imperial Navy is broken and the first kamikaze attacks are flown.',
      commanders: [
        { faction: 'allied', names: ['Douglas MacArthur', 'Chester Nimitz', 'William Halsey', 'Thomas Kinkaid', 'Jesse Oldendorf'] },
        { faction: 'axis', names: ['Takeo Kurita', 'Jisaburō Ozawa', 'Shōji Nishimura', 'Tomoyuki Yamashita'] },
      ],
      turningPointBattle: 'Battle of Leyte Gulf',
      focus: { center: [132.0, 12.0], zoom: 2.8 },
      zones: fc([
        japanCore(),
        zone('axis', 'occupied', 'Bypassed Carolines & Truk', CAROLINES),
        zone('axis', 'occupied', 'Manchukuo', MANCHUKUO),
        ...chinaFronts(),
        zone('axis', 'occupied', 'Ichi-Go corridor to Indochina (1944)', [[110.0, 28.5], [114.5, 28.0], [113.5, 24.5], [110.5, 22.5], [108.5, 22.5], [107.5, 25.0]]),
        zone('axis', 'occupied', 'Occupied Southeast Asia & the East Indies', INDOCHINA, MALAYA, BURMA, HONG_KONG, DUTCH_INDIES, BRITISH_BORNEO),
        zone('contested', 'contested', 'Philippines: Leyte landings, 20 Oct', PHILIPPINES),
        zone('allied', 'occupied', 'Recaptured Gilberts, Marshalls, Marianas & Guam', GILBERTS, MARSHALLS, MARIANAS, GUAM),
        zone('allied', 'core', 'New Guinea & the Solomons', NEW_GUINEA_EAST, SOLOMONS),
        ...alliedRear(),
      ]),
      frontlines: fc([
        front('Leyte front, late October', [[125.0, 11.3], [124.7, 11.0], [124.9, 10.5], [125.2, 10.2]]),
        front('Burma front after Imphal & Kohima', [[92.6, 20.5], [93.6, 22.0], [94.3, 23.5], [95.3, 24.5], [96.5, 24.8], [97.6, 24.5]]),
        front('Sino-Japanese front', CHINA_FRONT),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'allied', 'Central Pacific drive: Tarawa, Kwajalein, Eniwetok, Saipan', [[172.98, 1.42], [167.7, 9.0], [162.3, 11.3], [145.75, 15.2]]),
        arrow('amphibious', 'allied', 'Sixth Army to Leyte, 20 Oct', [[128.4, 2.3], [127.0, 7.0], [125.2, 10.9]]),
        arrow('naval-blockade', 'axis', 'Kurita’s Centre Force through San Bernardino Strait', [[114.9, 5.0], [119.0, 10.0], [121.5, 12.6], [124.3, 12.5], [125.6, 11.6]]),
        arrow('naval-blockade', 'axis', 'Ozawa’s decoy carriers off Cape Engaño', [[133.0, 22.0], [128.5, 19.5], [126.5, 18.6]]),
        arrow('offensive', 'allied', 'Halsey’s Third Fleet races north after the decoy', [[126.0, 13.0], [126.6, 16.0], [126.8, 18.2]]),
      ]),
      keyBattles: [
        battle('Battle off Samar (Leyte Gulf)', 125.8, 11.7, '25 Oct 1944', '1944-10-25', 'Kurita’s battleships fall on Taffy 3’s escort carriers and destroyers. The small ships charge the giant Yamato with torpedoes and smoke, and Kurita turns away with victory in his grasp.'),
        battle('Battle of Surigao Strait', 125.4, 10.2, '25 Oct 1944', '1944-10-25', 'In the last battleship-against-battleship action in history, Oldendorf’s line “crosses the T” of Nishimura’s squadron in the dark strait.'),
        battle('Battle of the Philippine Sea', 139.0, 15.0, '19–20 Jun 1944', '1944-06-19', 'The “Great Marianas Turkey Shoot”: some 400 Japanese carrier aircraft are destroyed and three carriers sunk.'),
        battle('Battle of Saipan', 145.75, 15.18, '15 Jun – 9 Jul 1944', '1944-07-09', 'The fall of Saipan puts Tokyo within range of the B-29 and brings down the Tōjō government.'),
      ],
    },
    {
      phaseId: 'aug-1945',
      dateLabel: 'Aug 1945',
      isoDate: '1945-08-15',
      title: 'Iwo Jima, Okinawa & VJ Day',
      badge: 'Okinawa & VJ Day',
      strategicSummary:
        'Iwo Jima falls in March after a month of savage fighting; Okinawa, invaded on 1 April, costs 82 days and more than 200,000 lives, and kamikazes sink or damage hundreds of ships. Burma is retaken and Manila liberated. B-29s burn Japan’s cities. On 6 and 9 August atomic bombs destroy Hiroshima and Nagasaki, and on 9 August the Soviet Union invades Manchuria. On 15 August Emperor Hirohito broadcasts Japan’s surrender; it is signed in Tokyo Bay on 2 September 1945.',
      commanders: [
        { faction: 'allied', names: ['Chester Nimitz', 'Douglas MacArthur', 'Raymond Spruance', 'Simon Bolivar Buckner Jr.', 'Aleksandr Vasilevsky'] },
        { faction: 'axis', names: ['Tadamichi Kuribayashi', 'Mitsuru Ushijima', 'Kantarō Suzuki', 'Otozō Yamada'] },
      ],
      turningPointBattle: 'Battle of Okinawa',
      focus: { center: [131.0, 32.0], zoom: 3.2 },
      zones: fc([
        japanCore(false),
        zone('allied', 'occupied', 'Okinawa & Iwo Jima (US-held)', OKINAWA, IWO_JIMA),
        zone('contested', 'contested', 'Manchuria: Soviet invasion from 9 Aug', MANCHUKUO),
        zone('axis', 'occupied', 'Japanese-held China, Indochina, Malaya & the Indies', CHINA_OCCUPIED, CANTON, HAINAN, INDOCHINA, MALAYA, DUTCH_INDIES, HONG_KONG),
        zone('allied', 'core', 'Unoccupied China', FREE_CHINA),
        zone('contested', 'contested', 'Borneo: Australian landings, May–July', BRITISH_BORNEO),
        zone('allied', 'occupied', 'Liberated Philippines & Burma', PHILIPPINES, BURMA),
        zone('allied', 'occupied', 'US-held Pacific islands', GILBERTS, MARSHALLS, MARIANAS, GUAM),
        zone('allied', 'core', 'New Guinea & the Solomons', NEW_GUINEA_EAST, SOLOMONS),
        ...alliedRear(),
      ]),
      frontlines: fc([
        front('Soviet spearheads in Manchuria, 15 Aug', [[121.0, 46.5], [124.0, 45.0], [127.5, 46.5], [130.5, 45.5], [130.0, 43.5], [130.0, 42.5]]),
        front('Sino-Japanese front', CHINA_FRONT),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'allied', 'Operation Detachment: Iwo Jima, 19 Feb', [[145.7, 15.2], [143.5, 20.0], [141.32, 24.75]]),
        arrow('amphibious', 'allied', 'Operation Iceberg: Okinawa, 1 Apr', [[139.7, 10.0], [133.0, 20.0], [127.8, 26.3]]),
        arrow('offensive', 'allied', 'Enola Gay from Tinian to Hiroshima, 6 Aug', [[145.6, 15.0], [141.0, 25.0], [132.45, 34.39]]),
        arrow('offensive', 'allied', 'Bockscar to Nagasaki, 9 Aug', [[145.6, 15.0], [137.0, 27.0], [129.87, 32.77]]),
        arrow('offensive', 'allied', 'Transbaikal Front across the Khingan', [[115.0, 49.5], [119.5, 47.0], [123.5, 45.0], [125.3, 43.9]]),
        arrow('offensive', 'allied', '1st Far Eastern Front toward Harbin', [[131.5, 44.5], [129.6, 44.6], [126.6, 45.75]]),
      ]),
      keyBattles: [
        battle('Battle of Iwo Jima', 141.32, 24.78, '19 Feb – 26 Mar 1945', '1945-02-23', 'On the fifth day Marines raise the flag over Mount Suribachi. Of 21,000 Japanese defenders dug into Kuribayashi’s tunnels, only 216 are taken prisoner.'),
        battle('Battle of Okinawa', 127.75, 26.35, '1 Apr – 22 Jun 1945', '1945-04-01', 'The largest amphibious assault of the Pacific War meets almost no resistance on the beaches; the battle is fought inland on the Shuri line and at sea against 1,900 kamikaze attacks.'),
        battle('Hiroshima', 132.4553, 34.3853, '6 Aug 1945', '1945-08-06', 'At 8:15 a.m. the uranium bomb “Little Boy” explodes about 600 metres above the city. Some 70,000–80,000 people die at once.'),
        battle('Surrender in Tokyo Bay', 139.75, 35.35, '2 Sep 1945', '1945-09-02', 'Aboard USS Missouri, Foreign Minister Shigemitsu and General Umezu sign the Instrument of Surrender; MacArthur signs for the Allied Powers.'),
      ],
    },
  ],
}
