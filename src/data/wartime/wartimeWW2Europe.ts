import { arrow, battle, fc, front, ring, rev, zone, type Campaign, type LonLat } from './wartimeGeo'

/**
 * World War II in Europe & North Africa, 1939–1945, in eight phases.
 * Zones are schematic (standard campaign atlases: the West Point Atlas of the
 * Second World War, Gilbert's Routledge Atlas), clipped to the coast on the globe.
 */

// --- Shared outlines (lon, lat) -------------------------------------------------------------

const UK: LonLat[] = [[-6.0, 49.8], [1.8, 50.9], [2.0, 53.0], [-1.0, 55.9], [-1.2, 58.8], [-2.5, 60.9], [-7.8, 58.7], [-7.9, 56.5], [-6.0, 55.5], [-6.8, 55.3], [-7.3, 55.1], [-7.6, 54.7], [-8.2, 54.4], [-7.1, 54.1], [-6.3, 54.0], [-5.3, 53.5], [-5.4, 52.0], [-6.5, 50.3]]
const IRELAND: LonLat[] = [[-10.8, 51.2], [-6.0, 51.7], [-5.9, 53.6], [-6.3, 54.0], [-7.1, 54.1], [-8.2, 54.4], [-7.6, 54.7], [-7.3, 55.1], [-6.8, 55.4], [-8.8, 55.5], [-10.5, 54.3]]
const FRANCE: LonLat[] = [[-5.2, 48.5], [-1.5, 49.8], [1.6, 50.2], [2.5, 51.1], [4.2, 49.95], [5.8, 49.5], [6.4, 49.5], [8.2, 49.0], [7.6, 47.6], [6.8, 47.4], [6.1, 46.4], [7.0, 45.9], [6.7, 45.1], [7.0, 44.2], [7.5, 43.75], [6.0, 42.9], [3.2, 42.4], [1.7, 42.5], [-0.3, 42.8], [-1.8, 43.4], [-2.0, 45.0], [-3.0, 47.0]]
const CORSICA: LonLat[] = [[8.4, 41.3], [9.7, 41.3], [9.7, 43.1], [8.4, 43.1]]
const LOW_COUNTRIES: LonLat[] = [[2.5, 51.1], [3.3, 51.4], [4.5, 53.3], [7.2, 53.4], [7.0, 52.2], [6.1, 51.9], [6.0, 50.8], [6.1, 50.1], [6.4, 49.5], [5.8, 49.5], [4.2, 49.95]]
const DENMARK: LonLat[] = [[8.0, 54.9], [12.8, 54.6], [12.8, 56.1], [10.6, 57.8], [8.0, 57.1]]
const NORWAY: LonLat[] = [[4.5, 58.0], [7.0, 57.8], [11.0, 58.9], [12.2, 61.0], [12.2, 63.5], [14.5, 65.0], [18.0, 68.5], [20.5, 69.1], [25.0, 68.6], [28.5, 69.8], [31.0, 70.2], [25.0, 71.3], [15.0, 69.5], [10.0, 64.5], [4.5, 62.0]]
const SWEDEN: LonLat[] = [[11.0, 58.9], [12.4, 56.3], [12.9, 55.3], [14.4, 55.4], [16.6, 56.6], [19.0, 59.5], [17.4, 61.0], [17.6, 62.6], [21.5, 65.5], [24.1, 65.8], [23.6, 67.9], [20.5, 69.1], [18.0, 68.5], [14.5, 65.0], [12.2, 63.5], [12.2, 61.0]]
const FINLAND: LonLat[] = [[21.0, 60.0], [27.8, 60.6], [29.0, 61.2], [31.5, 62.8], [30.0, 64.5], [29.5, 67.0], [28.5, 69.8], [25.0, 68.6], [20.5, 69.1], [23.6, 67.9], [24.1, 65.8], [21.4, 63.2]]
const SPAIN_PORTUGAL: LonLat[] = [[-9.5, 43.2], [-1.8, 43.4], [-0.3, 42.8], [1.7, 42.5], [3.3, 42.4], [3.3, 41.5], [0.5, 40.5], [-0.5, 38.5], [-2.0, 36.5], [-5.6, 35.9], [-9.0, 36.8], [-9.9, 38.5], [-9.9, 42.5]]
const BALEARICS: LonLat[] = [[1.2, 38.6], [4.4, 38.6], [4.4, 40.2], [1.2, 40.2]]
const SWITZERLAND: LonLat[] = [[6.1, 46.4], [6.8, 47.4], [7.6, 47.6], [9.0, 47.7], [9.6, 47.4], [10.5, 46.9], [10.4, 46.5], [8.9, 46.0], [7.9, 46.0], [7.0, 45.9]]
const TURKEY: LonLat[] = [[26.4, 41.7], [28.0, 42.0], [33.0, 42.2], [41.5, 41.5], [43.5, 41.1], [44.8, 39.7], [44.3, 37.1], [42.4, 37.1], [36.7, 36.8], [36.0, 35.9], [32.0, 36.0], [28.0, 36.5], [26.4, 38.4], [26.1, 40.0], [26.6, 40.8]]

/** Greater Germany, 1939: the Reich with Austria, the Sudetenland and Bohemia-Moravia. */
const GERMANY: LonLat[] = [[6.0, 53.5], [7.0, 53.7], [8.6, 54.9], [9.9, 54.8], [11.0, 54.4], [14.2, 54.0], [17.6, 54.8], [17.3, 53.8], [16.2, 53.0], [15.9, 52.4], [16.8, 51.6], [17.8, 51.3], [18.2, 51.2], [18.6, 50.3], [18.9, 49.6], [18.8, 49.5], [17.2, 48.8], [16.9, 48.5], [16.9, 48.1], [17.1, 47.8], [16.5, 47.0], [16.0, 46.7], [13.7, 46.5], [12.1, 47.0], [10.5, 46.9], [9.6, 47.4], [9.0, 47.7], [7.6, 47.6], [8.2, 49.0], [6.4, 49.5], [6.1, 50.1], [6.0, 50.8], [6.1, 51.9], [7.0, 52.2], [7.2, 53.2]]
const EAST_PRUSSIA: LonLat[] = [[19.3, 54.4], [21.2, 55.2], [21.3, 55.9], [22.0, 55.1], [22.8, 54.4], [22.4, 53.5], [20.5, 53.2], [19.6, 53.4], [19.3, 54.1]]
const POLAND: LonLat[] = [[17.6, 54.8], [18.8, 54.8], [19.3, 54.35], [19.6, 53.4], [20.5, 53.2], [22.4, 53.5], [22.8, 54.35], [23.5, 54.2], [25.5, 54.3], [26.6, 55.7], [28.0, 55.0], [27.5, 53.5], [27.0, 52.0], [26.4, 51.0], [26.6, 49.9], [25.9, 49.0], [26.6, 48.3], [25.0, 47.8], [24.0, 48.0], [22.6, 49.1], [20.0, 49.2], [18.9, 49.5], [18.6, 50.3], [18.2, 51.2], [17.8, 51.3], [16.8, 51.6], [15.9, 52.4], [16.2, 53.0], [17.3, 53.8]]
/** The part of Poland Germany annexed or ruled as the General Government (to the Molotov–Ribbentrop line). */
const POLAND_GERMAN: LonLat[] = [[17.6, 54.8], [18.8, 54.8], [19.3, 54.35], [19.6, 53.4], [20.5, 53.2], [22.4, 53.5], [22.8, 54.4], [23.5, 53.9], [23.7, 52.1], [24.1, 51.0], [23.6, 50.4], [22.6, 49.2], [22.6, 49.1], [20.0, 49.2], [18.9, 49.5], [18.6, 50.3], [18.2, 51.2], [17.8, 51.3], [16.8, 51.6], [15.9, 52.4], [16.2, 53.0], [17.3, 53.8]]
const SLOVAKIA: LonLat[] = [[18.9, 49.5], [20.0, 49.2], [22.6, 49.1], [22.2, 48.4], [18.8, 47.8], [17.2, 48.0], [16.9, 48.5], [17.2, 48.8]]
const HUNGARY: LonLat[] = [[16.1, 46.85], [16.5, 47.0], [17.1, 47.8], [18.8, 47.8], [22.2, 48.4], [22.9, 47.9], [21.6, 46.2], [20.3, 46.1], [18.8, 45.9], [17.3, 45.9]]
const ROMANIA: LonLat[] = [[22.9, 47.9], [24.0, 48.0], [25.0, 47.8], [26.6, 48.3], [27.3, 47.6], [28.1, 46.6], [28.2, 45.5], [29.7, 44.8], [28.6, 43.75], [27.0, 44.1], [25.4, 43.65], [22.7, 44.2], [22.5, 44.6], [21.4, 44.8], [20.3, 46.1], [21.6, 46.2]]
const BULGARIA: LonLat[] = [[22.4, 44.2], [22.7, 44.2], [25.4, 43.65], [27.0, 44.1], [28.6, 43.75], [28.0, 42.0], [26.4, 41.7], [24.5, 41.5], [22.9, 41.35], [22.4, 42.3]]
const YUGOSLAVIA: LonLat[] = [[13.7, 46.5], [15.9, 46.6], [16.1, 46.85], [17.3, 45.9], [18.8, 45.9], [20.3, 46.1], [21.4, 44.8], [22.5, 44.6], [22.4, 44.2], [22.4, 42.3], [22.9, 41.35], [20.6, 41.0], [19.4, 41.85], [18.5, 42.4], [16.0, 43.5], [14.5, 45.3], [13.6, 45.6]]
const ALBANIA: LonLat[] = [[19.4, 41.85], [20.6, 41.0], [21.0, 40.6], [20.0, 39.6], [19.3, 40.4]]
const GREECE: LonLat[] = [[20.0, 39.6], [21.0, 40.6], [20.6, 41.0], [22.9, 41.35], [24.5, 41.5], [26.4, 41.7], [26.6, 40.8], [26.0, 39.6], [26.1, 38.0], [26.4, 35.8], [26.4, 34.8], [23.3, 34.8], [21.0, 36.5], [19.5, 39.3]]
const ITALY: LonLat[] = [[6.8, 45.8], [7.9, 46.0], [8.9, 46.0], [10.4, 46.5], [12.4, 46.7], [13.7, 46.5], [13.6, 45.6], [14.5, 45.3], [12.5, 44.0], [16.5, 42.0], [18.8, 40.2], [18.7, 39.6], [16.5, 37.5], [15.8, 36.4], [12.0, 36.5], [12.0, 38.5], [8.0, 38.6], [8.0, 41.15], [9.9, 41.15], [9.9, 43.3], [8.5, 44.0], [7.5, 43.75], [7.0, 44.2], [6.9, 45.1]]
const LIBYA: LonLat[] = [[11.5, 33.2], [15.0, 33.5], [20.0, 33.5], [25.1, 32.0], [25.0, 22.0], [24.0, 19.5], [16.0, 23.4], [11.9, 23.5], [10.0, 24.8], [9.5, 26.5], [10.2, 30.2]]
const EGYPT: LonLat[] = [[25.1, 31.8], [34.2, 31.3], [34.9, 29.5], [36.0, 22.0], [25.0, 22.0]]
const MIDDLE_EAST: LonLat[] = [[34.2, 31.3], [35.0, 33.5], [36.0, 35.9], [36.7, 36.8], [42.4, 37.1], [44.3, 37.1], [45.8, 35.8], [48.6, 29.9], [47.0, 29.0], [44.7, 29.2], [39.0, 32.0], [37.0, 31.5], [36.0, 29.3], [34.9, 29.5]]
const TUNISIA: LonLat[] = [[8.3, 36.9], [11.2, 37.2], [11.1, 35.0], [11.5, 33.2], [10.2, 30.2], [9.5, 30.2], [8.0, 33.0], [8.3, 34.6], [8.4, 36.0]]
const FRENCH_NORTH_AFRICA: LonLat[] = [[-9.8, 30.0], [-9.8, 33.5], [-6.0, 35.8], [-2.2, 35.2], [3.0, 36.9], [8.3, 36.9], [8.4, 36.0], [8.3, 34.6], [8.0, 33.0], [9.5, 30.2], [9.0, 28.0], [-8.7, 28.0]]

/** The Soviet frontier of June 1941 (after the Baltic states and Bessarabia were taken). */
const USSR_WEST_1941: LonLat[] = [[21.1, 55.7], [22.8, 54.4], [23.5, 53.9], [23.7, 52.1], [24.1, 51.0], [23.6, 50.4], [22.6, 49.2], [22.8, 48.1], [24.8, 47.8], [26.6, 48.3], [27.3, 47.6], [28.1, 46.6], [28.2, 45.5]]
/** From the Black Sea round the east to the Gulf of Finland: the Soviet hinterland. */
const USSR_EAST: LonLat[] = [[30.0, 45.0], [33.0, 44.2], [38.0, 44.5], [41.5, 41.5], [43.5, 41.1], [44.8, 39.7], [50.0, 40.0], [50.0, 68.0], [42.0, 68.0], [31.0, 70.2], [28.5, 69.8], [29.5, 67.0], [30.0, 64.5], [31.5, 62.8], [29.0, 61.2], [27.8, 60.6]]
const USSR_1939: LonLat[] = ring([[28.0, 59.5], [27.8, 57.5], [28.2, 56.0], [28.0, 55.0], [27.5, 53.5], [27.0, 52.0], [26.4, 51.0], [26.6, 49.9], [25.9, 49.0], [26.6, 48.3], [28.2, 48.2], [29.6, 46.5], [30.2, 45.8]], USSR_EAST)
const USSR_1941: LonLat[] = ring(USSR_WEST_1941, USSR_EAST, [[22.0, 59.6], [20.8, 57.5]])
/** The Baltic coast behind the eastern front, back to Memel. */
const BALTIC_BACK: LonLat[] = [[27.8, 59.5], [23.5, 59.4], [21.5, 57.5], [21.1, 55.7]]

const DEMARCATION_1940: LonLat[] = [[-1.2, 43.2], [-0.5, 43.9], [0.15, 45.65], [0.6, 46.6], [2.05, 47.2], [3.3, 46.55], [4.85, 46.8], [5.5, 47.1], [6.0, 46.2]]
const OCCUPIED_FRANCE_1940: LonLat[] = ring(DEMARCATION_1940, [[6.1, 46.4], [6.8, 47.4], [7.6, 47.6], [8.2, 49.0], [6.4, 49.5], [5.8, 49.5], [4.2, 49.95], [2.5, 51.1], [1.6, 50.2], [-1.5, 49.8], [-5.2, 48.5], [-3.0, 47.0], [-2.0, 45.0], [-1.8, 43.4]])
const VICHY_FRANCE: LonLat[] = ring(DEMARCATION_1940, [[7.0, 45.9], [6.7, 45.1], [7.0, 44.2], [7.5, 43.75], [6.0, 42.9], [3.2, 42.4], [1.7, 42.5], [-0.3, 42.8]])

// Eastern fronts, north to south.
const FRONT_JUL_1941: LonLat[] = [[23.8, 58.4], [26.5, 57.5], [27.5, 56.2], [28.5, 55.0], [30.0, 53.9], [30.2, 52.5], [28.0, 51.0], [26.5, 50.0], [26.0, 48.6], [27.0, 48.0], [28.5, 47.0], [28.6, 45.6]]
const FRONT_NOV_1942: LonLat[] = [[31.1, 59.95], [32.3, 59.5], [31.4, 58.6], [31.9, 57.8], [30.9, 56.4], [32.6, 55.9], [34.3, 56.3], [35.8, 55.4], [34.4, 54.5], [36.2, 53.9], [37.4, 52.7], [39.2, 51.7], [40.3, 50.4], [41.5, 49.6], [42.8, 49.4], [44.5, 48.75], [44.3, 47.6], [44.2, 46.3], [44.65, 43.75], [43.6, 43.5], [41.0, 43.7], [39.3, 44.3], [37.8, 44.72]]
const FRONT_JUL_1943: LonLat[] = [[31.1, 59.95], [32.3, 59.5], [31.4, 58.6], [31.35, 58.0], [31.0, 56.3], [31.8, 55.5], [33.3, 54.4], [34.6, 53.8], [35.5, 53.6], [37.0, 53.3], [37.3, 52.6], [36.4, 52.2], [35.0, 52.0], [34.5, 51.5], [35.2, 50.8], [36.0, 50.7], [36.6, 50.5], [37.5, 49.9], [38.5, 49.1], [38.9, 48.2], [39.0, 47.5], [38.8, 47.1]]
const FRONT_JUN_1944_N: LonLat[] = [[28.2, 59.4], [27.6, 58.9], [28.3, 57.8], [28.5, 56.6], [30.6, 55.3], [31.0, 54.5], [30.8, 53.9], [30.2, 53.0], [29.5, 52.3], [27.5, 51.7], [25.5, 51.5], [24.7, 51.2], [25.0, 50.5], [25.6, 49.55], [25.5, 48.6]]
const FRONT_JUN_1944_S: LonLat[] = [[26.5, 47.8], [27.6, 47.3], [28.8, 47.0], [29.5, 46.3], [30.2, 45.8]]
const FRONT_DEC_1944_EAST: LonLat[] = [[21.2, 55.3], [22.0, 55.0], [22.5, 54.5], [22.8, 53.8], [21.6, 53.0], [21.0, 52.5], [21.0, 52.25], [21.6, 51.3], [21.8, 50.8], [22.0, 50.0], [21.6, 49.4], [22.2, 48.6], [21.0, 48.1], [19.0, 47.8], [18.6, 47.3], [17.7, 46.6], [18.0, 46.0], [19.0, 45.3], [19.4, 45.1]]
const FRONT_DEC_1944_WEST: LonLat[] = [[4.0, 51.85], [5.0, 51.75], [5.9, 51.8], [6.0, 51.4], [6.15, 50.95], [6.3, 50.5], [5.6, 50.45], [5.0, 50.25], [5.6, 49.95], [6.1, 49.85], [6.4, 49.45], [6.9, 49.2], [7.6, 49.0], [7.85, 48.6], [7.6, 48.0], [7.55, 47.6]]
const LINK_UP_1945: LonLat[] = [[11.46, 53.9], [11.9, 53.0], [12.0, 52.5], [11.9, 52.0], [12.4, 51.6], [13.0, 51.56], [12.9, 50.8], [12.9, 50.2], [13.38, 49.75], [14.47, 48.97], [14.5, 48.2], [14.4, 47.5], [13.9, 46.6]]

const COURLAND: LonLat[] = [[21.0, 57.6], [22.5, 57.6], [23.2, 56.9], [22.4, 56.4], [21.0, 56.4]]
/** The way round the Courland pocket and along the Baltic to Memel. */
const BALTIC_BACK_1944: LonLat[] = [[23.5, 59.5], [22.0, 58.8], [23.2, 57.7], [23.4, 56.9], [22.6, 56.35], [21.0, 56.3]]
const LENINGRAD: LonLat[] = [[29.6, 59.8], [30.9, 59.8], [31.1, 60.1], [30.2, 60.35], [29.6, 60.1]]

const neutrals1940 = [
  zone('neutral', 'core', 'Spain & Portugal (neutral)', SPAIN_PORTUGAL, BALEARICS),
  zone('neutral', 'core', 'Switzerland (neutral)', SWITZERLAND),
  zone('neutral', 'core', 'Sweden (neutral)', SWEDEN),
  zone('neutral', 'core', 'Ireland (neutral)', IRELAND),
  zone('neutral', 'core', 'Turkey (neutral until Feb 1945)', TURKEY),
]

export const WW2_EUROPE: Campaign = {
  id: 'ww2-europe',
  title: 'World War II — European & North African Theater',
  short: 'WWII Europe',
  span: '1939–1945',
  sides: [
    { faction: 'allied', label: 'Allies' },
    { faction: 'axis', label: 'Axis' },
  ],
  palette: { allied: '#2B5B84', axis: '#8B2635', neutral: '#8E8A7E', contested: '#C9A13B' },
  labels: { neutral: 'Neutral', contested: 'Contested' },
  sources: 'Schematic zones after the West Point Atlas of the Second World War and Gilbert’s Routledge Atlas; coasts from Natural Earth.',
  phases: [
    {
      phaseId: 'sep-1939',
      dateLabel: 'Sep 1939',
      isoDate: '1939-09-01',
      title: 'Invasion of Poland & the Phoney War',
      badge: 'Invasion of Poland',
      strategicSummary:
        'At dawn on 1 September 1939 Germany invades Poland from the west, north and south. Britain and France declare war two days later, but their armies stay behind the Maginot Line: the Phoney War. On 17 September the Soviet Union, bound to Germany by the secret protocol of the Molotov–Ribbentrop Pact, invades from the east. Warsaw surrenders on 28 September and Poland is partitioned.',
      commanders: [
        { faction: 'allied', names: ['Edward Rydz-Śmigły', 'Maurice Gamelin', 'Lord Gort'] },
        { faction: 'axis', names: ['Walther von Brauchitsch', 'Fedor von Bock', 'Gerd von Rundstedt'] },
      ],
      turningPointBattle: 'Battle of the Bzura',
      focus: { center: [16.0, 51.5], zoom: 3.6 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Slovak Republic (German client)', SLOVAKIA),
        zone('axis', 'core', 'Fascist Italy (non-belligerent until June 1940)', ITALY),
        zone('axis', 'occupied', 'Albania (Italian-occupied since April 1939)', ALBANIA),
        zone('contested', 'contested', 'Poland, invaded from west and east', POLAND),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'France', FRANCE, CORSICA),
        zone('neutral', 'core', 'Soviet Union (Nazi–Soviet Pact)', USSR_1939),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('German advance, mid-September 1939', [[23.4, 53.8], [22.0, 52.4], [21.0, 52.2], [22.0, 51.2], [23.0, 50.4], [24.0, 49.8]]),
        front('Maginot Line & West Wall: the Phoney War', [[6.4, 49.5], [7.3, 49.2], [8.2, 49.0], [7.6, 47.6]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Army Group North: Pomerania & East Prussia to Warsaw', [[16.5, 53.5], [18.5, 53.0], [20.5, 52.3]]),
        arrow('offensive', 'axis', 'Army Group South: Silesia to Warsaw & Kraków', [[17.5, 50.8], [19.3, 51.3], [20.8, 51.9]]),
        arrow('offensive', 'neutral', 'Soviet invasion of eastern Poland, 17 Sep', [[27.5, 53.5], [25.5, 52.8], [23.8, 52.2]]),
        arrow('naval-blockade', 'allied', 'Royal Navy distant blockade of Germany', [[-2.5, 58.8], [1.0, 60.0], [4.5, 61.8]]),
      ]),
      keyBattles: [
        battle('Westerplatte', 18.67, 54.41, '1 Sep 1939', '1939-09-01', 'At 4:45 a.m. the battleship Schleswig-Holstein opens fire on the Polish depot at Westerplatte in Danzig harbour. Its 200-odd defenders hold out for seven days.'),
        battle('Battle of the Bzura', 20.0, 52.2, '9–19 Sep 1939', '1939-09-09', 'The largest battle of the campaign: Polish Armies Poznań and Pomorze strike south into the flank of the German drive on Warsaw, and are encircled and destroyed after ten days.'),
        battle('Siege of Warsaw', 21.01, 52.23, '28 Sep 1939', '1939-09-28', 'After three weeks of bombardment the capital surrenders. The next day Germany and the Soviet Union fix their new border along the Bug.'),
      ],
    },
    {
      phaseId: 'jun-1940',
      dateLabel: 'Jun 1940',
      isoDate: '1940-06-22',
      title: 'Fall of France, Dunkirk & Axis Western Europe',
      badge: 'Fall of France',
      strategicSummary:
        'Denmark and Norway fall in April 1940. On 10 May Germany strikes the Low Countries while its panzers cut through the Ardennes, cross the Meuse at Sedan and race to the Channel, trapping the Allied armies in Belgium. 338,000 men are lifted from Dunkirk. Italy enters the war on 10 June; France signs the armistice at Compiègne on 22 June and is split into an occupied zone and Vichy France. Britain fights on alone.',
      commanders: [
        { faction: 'allied', names: ['Maxime Weygand', 'Lord Gort', 'Winston Churchill', 'Bertram Ramsay'] },
        { faction: 'axis', names: ['Gerd von Rundstedt', 'Heinz Guderian', 'Erich von Manstein', 'Erwin Rommel'] },
      ],
      turningPointBattle: 'Battle of Sedan',
      focus: { center: [3.5, 49.5], zoom: 4.2 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Fascist Italy (at war from 10 June)', ITALY),
        zone('axis', 'core', 'Italian Libya', LIBYA),
        zone('axis', 'core', 'Slovak Republic (German client)', SLOVAKIA),
        zone('axis', 'occupied', 'German-occupied France', OCCUPIED_FRANCE_1940),
        zone('axis', 'occupied', 'Occupied Belgium, Netherlands & Luxembourg', LOW_COUNTRIES),
        zone('axis', 'occupied', 'Occupied Denmark', DENMARK),
        zone('axis', 'occupied', 'Occupied Norway', NORWAY),
        zone('axis', 'occupied', 'Annexed Poland & the General Government', POLAND_GERMAN),
        zone('axis', 'occupied', 'Albania (Italian-occupied)', ALBANIA),
        zone('neutral', 'core', 'Vichy France (nominally neutral, collaborationist)', VICHY_FRANCE, CORSICA),
        zone('neutral', 'core', 'Vichy French North Africa', FRENCH_NORTH_AFRICA, TUNISIA),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'British-held Egypt', EGYPT),
        zone('allied', 'core', 'British Middle East (Palestine, Transjordan, Iraq)', MIDDLE_EAST),
        zone('neutral', 'core', 'Soviet Union (Nazi–Soviet Pact)', USSR_1941),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('The Channel front', [[-5.0, 49.4], [-1.5, 50.0], [1.5, 50.6], [2.6, 51.4], [4.0, 52.6]]),
        front('Libyan–Egyptian frontier', [[25.1, 31.7], [25.0, 30.5], [25.0, 29.0]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Sichelschnitt: Ardennes to the Channel', [[6.0, 49.9], [4.8, 49.7], [2.5, 50.0], [1.6, 50.2]]),
        arrow('offensive', 'axis', 'Fall Rot: the drive south past Paris', [[2.3, 49.5], [2.35, 48.86], [1.9, 47.0]]),
        arrow('retreat', 'allied', 'Operation Dynamo: 338,000 lifted from Dunkirk', [[2.37, 51.05], [1.9, 51.15], [1.32, 51.12]]),
        arrow('amphibious', 'axis', 'Weserübung: Denmark & Norway, April', [[10.0, 54.5], [10.6, 57.0], [10.7, 59.0]]),
      ]),
      keyBattles: [
        battle('Battle of Sedan', 4.94, 49.7, '13 May 1940', '1940-05-13', 'Guderian’s panzer corps forces the Meuse at Sedan under a storm of Stuka attacks. The breach opens the road to the sea and decides the campaign.'),
        battle('Dunkirk', 2.38, 51.03, '26 May – 4 Jun 1940', '1940-06-04', 'Destroyers and a flotilla of little ships carry 338,226 British and French soldiers off the beaches and the East Mole under air attack.'),
        battle('Armistice at Compiègne', 2.906, 49.427, '22 Jun 1940', '1940-06-22', 'Hitler has the armistice signed in the same railway carriage, in the same clearing, where Germany signed in November 1918.'),
      ],
    },
    {
      phaseId: 'jun-1941',
      dateLabel: 'Jun 1941',
      isoDate: '1941-06-22',
      title: 'Operation Barbarossa: the Initial Advance',
      badge: 'Barbarossa',
      strategicSummary:
        'On 22 June 1941 more than three million Axis troops invade the Soviet Union on a front from the Baltic to the Black Sea. The Red Army, caught deploying forward, loses whole armies in the encirclements at Białystok and Minsk. Within three weeks the Germans are on the Dvina and Dnieper. In North Africa Rommel has driven the British back to Egypt, leaving Tobruk besieged; Yugoslavia and Greece fell in April.',
      commanders: [
        { faction: 'allied', names: ['Georgy Zhukov', 'Semyon Timoshenko', 'Dmitry Pavlov', 'Archibald Wavell'] },
        { faction: 'axis', names: ['Fedor von Bock', 'Wilhelm von Leeb', 'Gerd von Rundstedt', 'Erwin Rommel'] },
      ],
      turningPointBattle: 'Battle of Białystok–Minsk',
      focus: { center: [27.0, 52.5], zoom: 3.6 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Fascist Italy', ITALY),
        zone('axis', 'core', 'Italian Libya', LIBYA),
        zone('axis', 'core', 'Axis partners: Slovakia, Hungary, Romania, Bulgaria', SLOVAKIA, HUNGARY, ROMANIA, BULGARIA),
        zone('axis', 'core', 'Finland (co-belligerent)', FINLAND),
        zone('axis', 'occupied', 'German-occupied France', OCCUPIED_FRANCE_1940),
        zone('axis', 'occupied', 'Occupied Low Countries, Denmark & Norway', LOW_COUNTRIES, DENMARK, NORWAY),
        zone('axis', 'occupied', 'Annexed Poland & the General Government', POLAND_GERMAN),
        zone('axis', 'occupied', 'Occupied Yugoslavia, Greece & Albania', YUGOSLAVIA, GREECE, ALBANIA),
        zone('axis', 'occupied', 'Overrun Soviet territory', ring(USSR_WEST_1941, rev(FRONT_JUL_1941))),
        zone('allied', 'core', 'Soviet Union', ring(FRONT_JUL_1941, [[30.0, 45.0]], USSR_EAST.slice(1), [[28.0, 59.5]])),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'British-held Egypt & Middle East', EGYPT, MIDDLE_EAST),
        zone('allied', 'contested', 'Besieged Tobruk', [[23.6, 32.15], [24.3, 32.15], [24.3, 31.9], [23.6, 31.9]]),
        zone('neutral', 'core', 'Vichy France & French North Africa', VICHY_FRANCE, CORSICA, FRENCH_NORTH_AFRICA, TUNISIA),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('Eastern Front, early July 1941', FRONT_JUL_1941),
        front('Libyan–Egyptian frontier (Sollum)', [[25.1, 31.7], [25.0, 30.5], [25.0, 29.0]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Army Group North toward Leningrad', [[21.5, 55.0], [24.5, 56.8], [27.5, 57.8], [30.3, 59.9]]),
        arrow('offensive', 'axis', 'Army Group Centre toward Moscow', [[23.7, 52.1], [27.5, 53.9], [30.4, 54.8], [37.0, 55.6]]),
        arrow('offensive', 'axis', 'Army Group South toward Kiev', [[24.0, 50.5], [27.0, 50.2], [30.5, 50.45]]),
      ]),
      keyBattles: [
        battle('Brest Fortress', 23.65, 52.08, '22 Jun 1941', '1941-06-22', 'The border citadel at Brest is struck in the first minutes of the invasion. Cut off far behind the front, pockets of its garrison fight on for weeks.'),
        battle('Battle of Białystok–Minsk', 27.56, 53.9, '22 Jun – 9 Jul 1941', '1941-07-09', 'Panzer Groups 2 and 3 close their pincers east of Minsk. About 290,000 Soviet soldiers are taken prisoner, and the Western Front commander, Pavlov, is shot on Stalin’s orders.'),
        battle('Operation Battleaxe', 25.1, 31.6, '15–17 Jun 1941', '1941-06-15', 'Wavell’s attempt to relieve Tobruk breaks on Rommel’s 88 mm guns at Halfaya Pass, “Hellfire Pass” to the British.'),
      ],
    },
    {
      phaseId: 'nov-1942',
      dateLabel: 'Nov 1942',
      isoDate: '1942-11-19',
      title: 'Maximum Axis Reach: Stalingrad, El Alamein & Tunisia',
      badge: 'Stalingrad & El Alamein',
      strategicSummary:
        'The Axis stands at its furthest reach: on the Volga at Stalingrad, in the foothills of the Caucasus, and besieging Leningrad. Then the tide turns in a single month. Montgomery breaks Rommel at El Alamein (23 Oct – 11 Nov); Anglo-American armies land in Morocco and Algeria (Operation Torch, 8 Nov); Germany occupies Vichy France and rushes troops to Tunisia; and on 19 November the Red Army’s Operation Uranus encircles the German Sixth Army at Stalingrad.',
      commanders: [
        { faction: 'allied', names: ['Georgy Zhukov', 'Aleksandr Vasilevsky', 'Vasily Chuikov', 'Bernard Montgomery', 'Dwight D. Eisenhower'] },
        { faction: 'axis', names: ['Friedrich Paulus', 'Erwin Rommel', 'Albert Kesselring', 'Erich von Manstein'] },
      ],
      turningPointBattle: 'Battle of Stalingrad',
      focus: { center: [30.0, 45.0], zoom: 3.0 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Fascist Italy', ITALY),
        zone('axis', 'core', 'Axis-held Libya', [[11.5, 33.2], [15.0, 33.5], [20.2, 32.6], [20.8, 31.0], [21.0, 29.5], [24.0, 19.5], [16.0, 23.4], [11.9, 23.5], [10.0, 24.8], [9.5, 26.5], [10.2, 30.2]]),
        zone('axis', 'core', 'Axis partners: Slovakia, Hungary, Romania, Bulgaria', SLOVAKIA, HUNGARY, ROMANIA, BULGARIA),
        zone('axis', 'core', 'Finland (co-belligerent)', FINLAND),
        zone('axis', 'occupied', 'All of France (Case Anton, 11 Nov)', FRANCE, CORSICA),
        zone('axis', 'occupied', 'Occupied Low Countries, Denmark & Norway', LOW_COUNTRIES, DENMARK, NORWAY),
        zone('axis', 'occupied', 'Annexed Poland & the General Government', POLAND_GERMAN),
        zone('axis', 'occupied', 'Occupied Yugoslavia, Greece & Albania', YUGOSLAVIA, GREECE, ALBANIA),
        zone('axis', 'occupied', 'Occupied Soviet territory', ring(USSR_WEST_1941, [[30.0, 45.0], [33.0, 44.2], [36.5, 45.3]], rev(FRONT_NOV_1942), [[30.0, 59.7], [29.0, 59.9]], BALTIC_BACK)),
        zone('allied', 'core', 'Soviet Union', ring(FRONT_NOV_1942, [[38.0, 44.3], [41.5, 41.5], [43.5, 41.1], [44.8, 39.7], [50.0, 40.0], [50.0, 68.0], [42.0, 68.0], [31.0, 70.2], [30.0, 69.5], [29.5, 67.0], [30.0, 64.5], [31.5, 62.8], [34.0, 61.5], [33.5, 60.8], [32.3, 60.6]])),
        zone('allied', 'contested', 'Besieged Leningrad (Soviet-held)', LENINGRAD),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'Egypt & the Middle East', EGYPT, MIDDLE_EAST),
        zone('allied', 'occupied', 'Cyrenaica, retaken by the Eighth Army', [[20.2, 32.6], [25.1, 32.0], [25.0, 29.0], [21.0, 29.5], [20.8, 31.0]]),
        zone('allied', 'occupied', 'French North Africa after Torch', FRENCH_NORTH_AFRICA),
        zone('contested', 'contested', 'Tunisia: the race for Tunis', TUNISIA),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('Eastern Front, 19 November 1942', FRONT_NOV_1942),
        front('Axis rearguard in Cyrenaica', [[20.2, 32.6], [20.8, 31.0], [21.0, 29.5]]),
        front('Tunisian front, late November', [[9.2, 37.2], [9.6, 36.8], [9.5, 36.2], [9.3, 35.0], [9.0, 34.0]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Fall Blau: the summer drive to the Volga', [[37.6, 51.7], [40.3, 50.4], [42.5, 49.2], [44.4, 48.75]]),
        arrow('offensive', 'axis', 'Into the Caucasus toward the oilfields', [[39.7, 47.2], [41.9, 45.0], [44.6, 43.9]]),
        arrow('offensive', 'allied', 'Operation Uranus: northern pincer', [[42.7, 49.6], [43.4, 48.9], [43.55, 48.7]]),
        arrow('offensive', 'allied', 'Operation Uranus: southern pincer', [[44.8, 48.0], [44.0, 48.3], [43.6, 48.65]]),
        arrow('offensive', 'allied', 'Eighth Army pursuit from El Alamein', [[28.95, 30.83], [27.2, 31.35], [23.9, 32.07], [20.6, 32.3]]),
        arrow('amphibious', 'allied', 'Torch: Western Task Force to Casablanca', [[-9.5, 34.5], [-7.6, 33.6]]),
        arrow('amphibious', 'allied', 'Torch: Centre Task Force to Oran', [[-2.0, 37.1], [-0.64, 35.7]]),
        arrow('amphibious', 'allied', 'Torch: Eastern Task Force to Algiers', [[2.0, 38.0], [3.06, 36.78]]),
      ]),
      keyBattles: [
        battle('Battle of Stalingrad', 44.516, 48.708, '23 Aug 1942', '1942-08-23', 'The battle opens on 23 August 1942, when Paulus’ Sixth Army reaches the Volga bank through the burning city. On 19 November the Soviet counter-offensive, Operation Uranus, breaks the Romanian armies on the flanks; four days later the pincers meet at Kalach and 290,000 men are trapped.'),
        battle('Second Battle of El Alamein', 28.95, 30.83, '23 Oct – 11 Nov 1942', '1942-10-23', 'After a barrage of nearly 900 guns, Montgomery’s Eighth Army grinds through the minefields of the Alamein line. Rommel disobeys Hitler’s order to stand and retreats 1,400 miles to Tunisia.'),
        battle('Operation Torch: Algiers', 3.06, 36.78, '8 Nov 1942', '1942-11-08', 'The largest amphibious landing yet: American and British troops come ashore at Casablanca, Oran and Algiers. After three days the Vichy French forces cease fire.'),
        battle('Siege of Leningrad', 30.32, 59.94, 'Sep 1941 – Jan 1944', '1941-09-08', 'The city has been cut off since September 1941. Through its second winter it is supplied across the frozen Lake Ladoga by the “Road of Life”; perhaps a million civilians die.'),
      ],
    },
    {
      phaseId: 'jul-1943',
      dateLabel: 'Jul 1943',
      isoDate: '1943-07-10',
      title: 'Allied Invasion of Sicily & the Kursk Turning Point',
      badge: 'Kursk & Sicily',
      strategicSummary:
        'In May 1943 the last Axis armies in Africa surrender in Tunisia. On 5 July Germany launches Operation Citadel against the Kursk salient, and in the greatest tank battle in history the attack is stopped; the Red Army goes over to the offensive and never loses the initiative again. On 10 July the Allies land in Sicily; by 25 July Mussolini has been deposed.',
      commanders: [
        { faction: 'allied', names: ['Georgy Zhukov', 'Konstantin Rokossovsky', 'Nikolai Vatutin', 'George S. Patton', 'Bernard Montgomery'] },
        { faction: 'axis', names: ['Erich von Manstein', 'Walter Model', 'Albert Kesselring', 'Alfredo Guzzoni'] },
      ],
      turningPointBattle: 'Battle of Kursk',
      focus: { center: [24.0, 44.5], zoom: 3.2 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Fascist Italy', ITALY),
        zone('axis', 'core', 'Axis partners: Slovakia, Hungary, Romania, Bulgaria', SLOVAKIA, HUNGARY, ROMANIA, BULGARIA),
        zone('axis', 'core', 'Finland (co-belligerent)', FINLAND),
        zone('axis', 'occupied', 'Occupied France', FRANCE, CORSICA),
        zone('axis', 'occupied', 'Occupied Low Countries, Denmark & Norway', LOW_COUNTRIES, DENMARK, NORWAY),
        zone('axis', 'occupied', 'Annexed Poland & the General Government', POLAND_GERMAN),
        zone('axis', 'occupied', 'Occupied Yugoslavia, Greece & Albania', YUGOSLAVIA, GREECE, ALBANIA),
        zone('axis', 'occupied', 'Occupied Soviet territory', ring(USSR_WEST_1941, [[30.0, 45.0], [33.0, 44.2], [36.6, 45.3], [36.7, 45.6]], rev(FRONT_JUL_1943), [[30.0, 59.7], [29.0, 59.9]], BALTIC_BACK)),
        zone('allied', 'core', 'Soviet Union', ring(FRONT_JUL_1943, [[38.5, 46.0], [37.5, 44.7], [38.0, 44.3], [41.5, 41.5], [43.5, 41.1], [44.8, 39.7], [50.0, 40.0], [50.0, 68.0], [42.0, 68.0], [31.0, 70.2], [30.0, 69.5], [29.5, 67.0], [30.0, 64.5], [31.5, 62.8], [34.0, 61.5], [33.5, 60.8], [32.3, 60.6]])),
        zone('allied', 'contested', 'Leningrad (siege broken in January)', LENINGRAD),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'Egypt & the Middle East', EGYPT, MIDDLE_EAST),
        zone('allied', 'occupied', 'Allied North Africa', FRENCH_NORTH_AFRICA, TUNISIA, LIBYA),
        zone('contested', 'contested', 'Sicily: Operation Husky', [[12.3, 37.95], [15.7, 38.35], [15.7, 36.6], [12.3, 36.6]]),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('Eastern Front on the eve of Kursk', FRONT_JUL_1943),
        front('Sicily beachhead, 13 July', [[13.7, 37.3], [14.4, 37.35], [15.0, 37.3], [15.1, 37.45]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Citadel north: Model’s Ninth Army', [[36.07, 52.97], [36.2, 52.6], [36.3, 52.35]]),
        arrow('offensive', 'axis', 'Citadel south: Fourth Panzer Army toward Prokhorovka', [[36.6, 50.6], [36.55, 50.85], [36.85, 51.05]]),
        arrow('offensive', 'allied', 'Operation Kutuzov against the Orel salient', [[35.2, 53.8], [35.7, 53.3], [36.07, 52.97]]),
        arrow('amphibious', 'allied', 'Husky: US Seventh Army to Gela & Licata', [[11.0, 35.4], [13.0, 36.6], [14.25, 37.07]]),
        arrow('amphibious', 'allied', 'Husky: British Eighth Army to Pachino & Syracuse', [[14.5, 35.9], [15.1, 36.6], [15.25, 36.95]]),
      ]),
      keyBattles: [
        battle('Battle of Kursk: Prokhorovka', 36.48, 51.04, '12 Jul 1943', '1943-07-12', 'Hundreds of tanks of the Fifth Guards Tank Army and II SS Panzer Corps collide near the railway station of Prokhorovka. The German southern pincer never breaks through, and Hitler calls off Citadel the next day.'),
        battle('Allied landings at Gela', 14.25, 37.07, '10 Jul 1943', '1943-07-10', 'Some 160,000 men land along a hundred miles of the Sicilian coast. At Gela, Patton’s troops and naval gunfire beat back the Hermann Göring Division’s counter-attack.'),
        battle('Operation Kutuzov: Orel', 36.07, 52.97, '12 Jul – 18 Aug 1943', '1943-07-12', 'As Citadel stalls, the Western and Bryansk Fronts attack the Orel bulge from the north and east. Orel falls on 5 August; Moscow fires its first victory salute of the war.'),
      ],
    },
    {
      phaseId: 'jun-1944',
      dateLabel: 'Jun 1944',
      isoDate: '1944-06-06',
      title: 'Operation Overlord (D-Day) & Operation Bagration',
      badge: 'D-Day & Bagration',
      strategicSummary:
        'Rome falls on 4 June. Two days later 156,000 Allied troops land on five beaches in Normandy under the cover of 7,000 ships and 11,000 aircraft. On 22 June, three years to the day after Barbarossa, the Red Army opens Operation Bagration against Army Group Centre in Belarus: in five weeks it destroys 28 German divisions and advances 300 miles to the Vistula, the greatest German defeat of the war.',
      commanders: [
        { faction: 'allied', names: ['Dwight D. Eisenhower', 'Bernard Montgomery', 'Omar Bradley', 'Konstantin Rokossovsky', 'Ivan Chernyakhovsky'] },
        { faction: 'axis', names: ['Gerd von Rundstedt', 'Erwin Rommel', 'Ernst Busch', 'Albert Kesselring'] },
      ],
      turningPointBattle: 'Normandy landings (D-Day)',
      focus: { center: [12.0, 50.0], zoom: 3.4 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Axis partners: Slovakia, Hungary (German-occupied March 1944), Romania, Bulgaria', SLOVAKIA, HUNGARY, ROMANIA, BULGARIA),
        zone('axis', 'core', 'Finland (co-belligerent)', FINLAND),
        zone('axis', 'occupied', 'Occupied France', FRANCE),
        zone('axis', 'occupied', 'Occupied Low Countries, Denmark & Norway', LOW_COUNTRIES, DENMARK, NORWAY),
        zone('axis', 'occupied', 'Annexed Poland & the General Government', POLAND_GERMAN),
        zone('axis', 'occupied', 'Occupied Greece & Albania', GREECE, ALBANIA),
        zone('axis', 'occupied', 'German-held northern Italy (Italian Social Republic)', ring([[11.3, 42.45], [10.3, 43.0], [9.9, 43.4], [8.5, 44.0], [7.5, 43.75], [7.0, 44.2], [6.9, 45.1], [6.8, 45.8], [7.9, 46.0], [8.9, 46.0], [10.4, 46.5], [12.4, 46.7], [13.7, 46.5], [13.6, 45.6], [14.5, 45.3], [13.0, 44.5], [14.2, 42.46], [13.6, 42.4], [12.6, 42.6]])),
        zone('axis', 'occupied', 'Occupied Baltic states & Belarus', ring(USSR_WEST_1941.slice(0, 10), rev(FRONT_JUN_1944_N), BALTIC_BACK.slice(1))),
        zone('contested', 'contested', 'Yugoslavia: Partisan territory & Axis occupation', YUGOSLAVIA),
        zone('allied', 'core', 'Soviet Union', ring(FRONT_JUN_1944_N, FRONT_JUN_1944_S, USSR_EAST, [[28.0, 59.5]])),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'Allied Mediterranean: North Africa & the Middle East', FRENCH_NORTH_AFRICA, TUNISIA, LIBYA, EGYPT, MIDDLE_EAST),
        zone('allied', 'occupied', 'Liberated southern Italy, Sardinia & Corsica', ring([[11.3, 42.45], [12.6, 42.6], [13.6, 42.4], [14.2, 42.46], [16.0, 42.0], [18.8, 40.2], [18.7, 39.6], [16.5, 37.5], [15.8, 36.4], [12.0, 36.5], [12.0, 38.5], [8.0, 38.6], [8.0, 43.1], [9.9, 43.1], [10.6, 42.3]])),
        zone('allied', 'contested', 'Normandy beachhead, evening of D-Day', [[-1.35, 49.45], [-1.1, 49.3], [-0.75, 49.2], [-0.4, 49.2], [-0.2, 49.25], [-0.2, 49.35], [-1.3, 49.5]]),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('Normandy beachhead, 6 June', [[-1.35, 49.45], [-1.15, 49.3], [-0.75, 49.2], [-0.4, 49.2], [-0.2, 49.28]]),
        front('Eastern Front before Bagration', [...FRONT_JUN_1944_N, ...FRONT_JUN_1944_S]),
        front('Italian front north of Rome', [[11.3, 42.45], [12.6, 42.6], [13.6, 42.4], [14.2, 42.46]]),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'allied', 'Operation Neptune: the invasion fleet from the Solent', [[-1.3, 50.7], [-1.0, 50.1], [-0.75, 49.4]]),
        arrow('offensive', 'allied', 'Bagration: 3rd Belorussian Front on Minsk', [[31.0, 54.5], [29.0, 54.2], [27.56, 53.9]]),
        arrow('offensive', 'allied', 'Bagration: 1st Belorussian Front from Bobruisk', [[30.2, 53.0], [28.6, 53.15], [27.56, 53.9]]),
        arrow('offensive', 'allied', 'Operation Diadem: Cassino to Rome', [[13.8, 41.5], [13.1, 41.7], [12.5, 41.9]]),
      ]),
      keyBattles: [
        battle('Omaha Beach', -0.87, 49.37, '6 Jun 1944', '1944-06-06', 'The US 1st and 29th Divisions land under the bluffs of Omaha, the most heavily defended of the five beaches. By nightfall they hold a shallow foothold at a cost of some 2,400 casualties.'),
        battle('Operation Bagration: Minsk', 27.56, 53.9, '22 Jun – 3 Jul 1944', '1944-07-03', 'Four Soviet fronts tear open Army Group Centre. Minsk is liberated on 3 July; 100,000 Germans are trapped east of the city.'),
        battle('Fall of Rome', 12.48, 41.89, '4 Jun 1944', '1944-06-04', 'Mark Clark’s Fifth Army enters Rome, the first Axis capital to fall, two days before D-Day pushes it off the front pages.'),
      ],
    },
    {
      phaseId: 'dec-1944',
      dateLabel: 'Dec 1944',
      isoDate: '1944-12-16',
      title: 'Battle of the Bulge & the Vistula Line',
      badge: 'Battle of the Bulge',
      strategicSummary:
        'France and Belgium are free and Romania and Bulgaria have changed sides. On 16 December 1944 Hitler throws his last reserves through the snowbound Ardennes toward Antwerp. The surprise is complete, but Bastogne holds, the panzers run out of fuel short of the Meuse, and Patton’s Third Army breaks the siege on 26 December. In the east the Red Army waits on the Vistula bridgeheads, and Budapest is encircled.',
      commanders: [
        { faction: 'allied', names: ['Dwight D. Eisenhower', 'George S. Patton', 'Anthony McAuliffe', 'Georgy Zhukov', 'Rodion Malinovsky'] },
        { faction: 'axis', names: ['Gerd von Rundstedt', 'Walter Model', 'Sepp Dietrich', 'Hasso von Manteuffel'] },
      ],
      turningPointBattle: 'Battle of the Bulge',
      focus: { center: [12.0, 50.0], zoom: 3.6 },
      zones: fc([
        zone('axis', 'core', 'Greater German Reich', GERMANY, EAST_PRUSSIA),
        zone('axis', 'core', 'Slovakia & German-held Hungary', SLOVAKIA, [[16.1, 46.85], [16.5, 47.0], [17.1, 47.8], [18.8, 47.8], [19.0, 47.8], [18.6, 47.3], [17.7, 46.6], [18.0, 46.0], [17.3, 45.9]]),
        zone('axis', 'occupied', 'German-held Netherlands, Denmark & Norway', [[3.3, 51.4], [4.0, 51.85], [5.0, 51.75], [5.9, 51.8], [6.1, 51.9], [7.0, 52.2], [7.2, 53.4], [4.5, 53.3]], DENMARK, NORWAY),
        zone('axis', 'occupied', 'Occupied Poland west of the Vistula', ring([[17.6, 54.8], [18.8, 54.8], [19.3, 54.35], [19.6, 53.4], [20.5, 53.2], [21.6, 53.0], [21.0, 52.5], [21.0, 52.25], [21.6, 51.3], [21.8, 50.8], [22.0, 50.0], [21.6, 49.4], [20.0, 49.2], [18.9, 49.5], [18.6, 50.3], [18.2, 51.2], [17.8, 51.3], [16.8, 51.6], [15.9, 52.4], [16.2, 53.0], [17.3, 53.8]])),
        zone('axis', 'occupied', 'Courland Pocket', COURLAND),
        zone('axis', 'occupied', 'German-held northern Italy', ring([[10.2, 44.05], [11.0, 44.2], [11.6, 44.3], [12.0, 44.3], [12.35, 44.5], [13.0, 45.0], [13.6, 45.6], [13.7, 46.5], [12.4, 46.7], [10.4, 46.5], [8.9, 46.0], [7.9, 46.0], [6.8, 45.8], [6.9, 45.1], [7.0, 44.2], [7.5, 43.75], [8.5, 44.0], [9.9, 43.6]])),
        zone('allied', 'core', 'Soviet-held east (with Romania and Bulgaria, now co-belligerents)', ring(FRONT_DEC_1944_EAST, [[21.4, 44.8], [22.5, 44.0], [22.4, 42.3], [22.9, 41.35], [24.5, 41.5], [26.4, 41.7], [28.0, 42.0], [29.5, 42.5], [33.0, 44.2], [38.0, 44.5]], USSR_EAST.slice(3), BALTIC_BACK_1944, [[21.1, 55.7]])),
        zone('allied', 'contested', 'Besieged Budapest', [[18.85, 47.38], [19.25, 47.38], [19.25, 47.62], [18.85, 47.62]]),
        zone('allied', 'occupied', 'Liberated France, Belgium & Luxembourg', ring(FRONT_DEC_1944_WEST, [[6.8, 47.4], [6.1, 46.4], [7.0, 45.9], [6.7, 45.1], [7.0, 44.2], [7.5, 43.75], [6.0, 42.9], [3.2, 42.4], [1.7, 42.5], [-0.3, 42.8], [-1.8, 43.4], [-2.0, 45.0], [-3.0, 47.0], [-5.2, 48.5], [-1.5, 49.8], [1.6, 50.2], [2.5, 51.1], [3.4, 51.5]]), CORSICA),
        zone('allied', 'contested', 'Bastogne, encircled 20–26 December', [[5.6, 49.93], [5.85, 49.93], [5.85, 50.07], [5.6, 50.07]]),
        zone('allied', 'occupied', 'Liberated Italy', ring([[10.2, 44.05], [11.0, 44.2], [11.6, 44.3], [12.0, 44.3], [12.35, 44.5], [14.2, 42.46], [16.0, 42.0], [18.8, 40.2], [18.7, 39.6], [16.5, 37.5], [15.8, 36.4], [12.0, 36.5], [12.0, 38.5], [8.0, 38.6], [8.0, 43.1], [9.9, 43.1], [9.9, 43.6]])),
        zone('allied', 'occupied', 'Liberated Greece', GREECE),
        zone('contested', 'contested', 'Yugoslavia & Albania: Partisan offensive', YUGOSLAVIA, ALBANIA),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'core', 'Allied Mediterranean', FRENCH_NORTH_AFRICA, TUNISIA, LIBYA, EGYPT, MIDDLE_EAST),
        zone('neutral', 'core', 'Finland (armistice, September 1944)', FINLAND),
        ...neutrals1940,
      ]),
      frontlines: fc([
        front('Western Front at the height of the Bulge', FRONT_DEC_1944_WEST),
        front('Eastern Front: East Prussia, the Vistula & Budapest', FRONT_DEC_1944_EAST),
        front('Gothic Line, Italy', [[10.2, 44.05], [11.0, 44.2], [11.6, 44.3], [12.0, 44.3], [12.35, 44.5]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'axis', 'Wacht am Rhein: the panzers drive for the Meuse', [[6.3, 50.4], [5.7, 50.35], [5.0, 50.25]]),
        arrow('offensive', 'allied', 'Patton’s Third Army relieves Bastogne', [[6.1, 49.6], [5.8, 49.85], [5.72, 49.98]]),
        arrow('offensive', 'allied', '2nd & 3rd Ukrainian Fronts encircle Budapest', [[20.5, 47.2], [19.8, 47.35], [19.3, 47.45]]),
      ]),
      keyBattles: [
        battle('Siege of Bastogne', 5.72, 50.0, '20–26 Dec 1944', '1944-12-22', 'Surrounded at the crossroads town, the 101st Airborne is asked to surrender. Brigadier General McAuliffe’s reply: “NUTS!” Patton’s tanks break through on 26 December.'),
        battle('Losheim Gap', 6.27, 50.33, '16 Dec 1944', '1944-12-16', 'At 5:30 a.m. 1,600 guns open the offensive along an 80-mile front held by green and exhausted American divisions. Peiper’s battlegroup pours through the Losheim Gap.'),
        battle('Siege of Budapest', 19.04, 47.5, '26 Dec 1944 – 13 Feb 1945', '1944-12-26', 'The Soviet ring closes around Budapest the day Bastogne is relieved. The siege, one of the bloodiest of the war, lasts fifty days.'),
      ],
    },
    {
      phaseId: 'may-1945',
      dateLabel: 'May 1945',
      isoDate: '1945-05-08',
      title: 'Link-Up at the Elbe & VE Day',
      badge: 'Elbe & VE Day',
      strategicSummary:
        'The Western Allies cross the Rhine in March and race across Germany; the Red Army storms the Seelow Heights and encircles Berlin. On 25 April American and Soviet soldiers meet on the Elbe at Torgau, cutting the Reich in two. Hitler kills himself on 30 April, Berlin surrenders on 2 May, and Germany signs unconditional surrender at Reims on 7 May. VE Day is 8 May 1945.',
      commanders: [
        { faction: 'allied', names: ['Dwight D. Eisenhower', 'Georgy Zhukov', 'Ivan Konev', 'Bernard Montgomery', 'Omar Bradley'] },
        { faction: 'axis', names: ['Karl Dönitz', 'Alfred Jodl', 'Gotthard Heinrici', 'Helmuth Weidling'] },
      ],
      turningPointBattle: 'Battle of Berlin',
      focus: { center: [13.0, 51.5], zoom: 4.2 },
      zones: fc([
        zone('allied', 'occupied', 'Western Allied zone: western Germany & Austria', ring(rev(LINK_UP_1945), [[11.0, 54.4], [9.9, 54.8], [8.6, 54.9], [8.0, 53.6], [7.2, 53.3], [7.0, 52.2], [6.1, 51.9], [6.0, 50.8], [6.1, 50.1], [6.4, 49.5], [8.2, 49.0], [7.6, 47.6], [9.6, 47.5], [9.6, 47.1], [10.5, 46.9], [12.4, 46.75]])),
        zone('allied', 'occupied', 'Soviet-held Central & Eastern Europe', ring(LINK_UP_1945, [[13.7, 46.5], [13.6, 45.6], [14.5, 45.3], [16.0, 43.5], [18.5, 42.4], [19.4, 41.85], [20.6, 41.0], [22.9, 41.35], [24.5, 41.5], [26.4, 41.7], [28.0, 42.0], [29.5, 42.5], [33.0, 44.2], [38.0, 44.5]], USSR_EAST.slice(3), BALTIC_BACK_1944, [[19.5, 54.8], [14.2, 54.2], [11.46, 53.95]])),
        zone('allied', 'core', 'Liberated France, Benelux, Denmark & Italy', FRANCE, CORSICA, LOW_COUNTRIES, DENMARK, ITALY),
        zone('allied', 'core', 'United Kingdom', UK),
        zone('allied', 'occupied', 'Liberated Greece', GREECE),
        zone('axis', 'contested', 'Army Group Centre in Bohemia (surrenders 11 May)', [[13.4, 50.6], [15.0, 50.8], [16.5, 50.2], [17.5, 49.5], [16.8, 48.8], [14.5, 48.9], [13.4, 49.75]]),
        zone('axis', 'occupied', 'German-held Norway & Courland (surrender 8–9 May)', NORWAY, COURLAND),
        ...neutrals1940,
      ]),
      frontlines: fc([front('Elbe–Mulde–Enns link-up line', LINK_UP_1945)]),
      campaignArrows: fc([
        arrow('offensive', 'allied', 'Zhukov: Seelow Heights to the Reichstag', [[14.6, 52.6], [14.0, 52.55], [13.38, 52.52]]),
        arrow('offensive', 'allied', 'Konev: across the Neisse into south Berlin', [[15.0, 51.4], [13.9, 51.9], [13.4, 52.4]]),
        arrow('offensive', 'allied', 'US Ninth Army to the Elbe at Magdeburg', [[8.5, 51.6], [10.5, 52.0], [11.6, 52.1]]),
        arrow('offensive', 'allied', 'British Second Army to Hamburg & the Baltic', [[7.0, 51.9], [9.0, 52.9], [10.0, 53.55], [11.4, 53.9]]),
      ]),
      keyBattles: [
        battle('Link-up at Torgau', 13.0, 51.56, '25 Apr 1945', '1945-04-25', 'Patrols of the US 69th Infantry Division meet soldiers of the Soviet 58th Guards Division on the wrecked Elbe bridge at Torgau: Elbe Day.'),
        battle('Battle of Berlin', 13.38, 52.52, '16 Apr – 2 May 1945', '1945-05-02', 'Two and a half million Soviet troops close on the capital. The Red Banner is raised over the Reichstag on 30 April, and General Weidling surrenders the city on 2 May.'),
        battle('Surrender at Reims', 4.03, 49.26, '7 May 1945', '1945-05-07', 'At 2:41 a.m. in a red-brick schoolhouse serving as Eisenhower’s headquarters, General Jodl signs the unconditional surrender of all German forces, effective 23:01 on 8 May.'),
      ],
    },
  ],
}
