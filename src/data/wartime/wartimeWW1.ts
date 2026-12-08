import { arrow, battle, fc, front, rev, ring, zone, type Campaign, type LonLat } from './wartimeGeo'

/**
 * World War I on the Western, Eastern, Italian, Balkan and Ottoman fronts,
 * 1914–1918, in six phases. Fronts after the West Point Atlas of the First World
 * War and Gilbert's Routledge Atlas; 1914 borders, clipped to the coast.
 */

const UK_IRELAND: LonLat[][] = [
  [[-6.0, 49.8], [1.8, 50.9], [2.0, 53.0], [-1.0, 55.9], [-1.2, 58.8], [-2.5, 60.9], [-7.8, 58.7], [-7.9, 56.5], [-5.6, 55.2], [-5.3, 53.5], [-5.4, 52.0], [-6.5, 50.3]],
  [[-10.8, 51.2], [-6.0, 51.7], [-5.5, 54.5], [-6.0, 55.4], [-8.8, 55.5], [-10.5, 54.3]],
]
const GERMANY_1914: LonLat[] = [[7.2, 53.3], [8.6, 54.9], [9.9, 54.8], [11.0, 54.4], [14.2, 54.0], [18.0, 54.8], [21.2, 55.2], [21.3, 55.9], [22.9, 55.0], [22.8, 54.4], [22.4, 53.5], [20.5, 53.2], [19.3, 52.9], [18.9, 52.3], [18.3, 51.6], [18.1, 51.2], [18.8, 50.6], [19.2, 50.2], [18.5, 49.9], [17.0, 50.3], [16.3, 50.6], [14.8, 50.9], [12.2, 50.3], [13.8, 48.8], [13.0, 47.5], [10.5, 47.5], [9.6, 47.5], [7.6, 47.6], [7.0, 47.5], [6.85, 47.85], [7.15, 48.4], [6.9, 48.6], [6.2, 48.8], [6.0, 49.0], [5.95, 49.45], [6.4, 49.5], [6.5, 49.8], [6.1, 50.1], [6.0, 50.8], [6.1, 51.9], [7.0, 52.2]]
const AUSTRIA_HUNGARY: LonLat[] = [[12.2, 50.3], [14.8, 50.9], [16.3, 50.6], [17.0, 50.3], [18.5, 49.9], [19.2, 50.2], [21.6, 50.5], [23.9, 50.4], [25.1, 50.1], [26.2, 49.2], [26.6, 48.3], [25.8, 47.6], [26.2, 47.1], [26.4, 46.4], [25.6, 45.5], [23.0, 45.4], [22.4, 44.7], [21.4, 44.8], [19.4, 44.9], [19.2, 44.3], [19.3, 43.0], [18.5, 42.4], [16.0, 43.5], [14.5, 45.3], [13.6, 45.75], [13.5, 46.4], [12.4, 46.7], [11.0, 45.9], [10.5, 46.5], [10.5, 46.9], [9.6, 47.1], [9.6, 47.5], [10.5, 47.5], [13.0, 47.5], [13.8, 48.8]]
const FRANCE_SOUTH: LonLat[] = [[6.8, 47.4], [6.1, 46.4], [7.0, 45.9], [6.7, 45.1], [7.0, 44.2], [7.5, 43.75], [6.0, 42.9], [3.2, 42.4], [1.7, 42.5], [-0.3, 42.8], [-1.8, 43.4], [-2.0, 45.0], [-3.0, 47.0], [-5.2, 48.5], [-1.5, 49.8], [1.6, 50.2], [2.5, 51.1]]
/** The Franco-German and Belgian borders, from Lorraine north to the Scheldt. */
const BORDER_NORTH: LonLat[] = [[6.0, 49.0], [5.95, 49.45], [6.4, 49.5], [6.5, 49.8], [6.1, 50.1], [6.0, 50.8], [5.8, 51.2], [5.0, 51.5], [4.3, 51.4]]
const VOSGES: LonLat[] = [[6.6, 48.65], [7.0, 48.3], [7.1, 47.9], [7.15, 47.5]]
const NETHERLANDS: LonLat[] = [[3.3, 51.4], [4.3, 51.4], [5.0, 51.5], [5.8, 51.2], [5.7, 50.76], [6.0, 50.8], [6.1, 51.9], [7.0, 52.2], [7.2, 53.3], [4.5, 53.4]]
const SWITZERLAND: LonLat[] = [[6.1, 46.4], [6.8, 47.4], [7.6, 47.6], [9.0, 47.7], [9.6, 47.4], [10.5, 46.9], [10.4, 46.5], [8.9, 46.0], [7.9, 46.0], [7.0, 45.9]]
const SPAIN_PORTUGAL: LonLat[] = [[-9.5, 43.2], [-1.8, 43.4], [-0.3, 42.8], [1.7, 42.5], [3.3, 42.4], [3.3, 41.5], [0.5, 40.5], [-0.5, 38.5], [-2.0, 36.5], [-5.6, 35.9], [-9.0, 36.8], [-9.9, 38.5], [-9.9, 42.5]]
const SCANDINAVIA: LonLat[][] = [
  [[8.0, 54.9], [12.8, 54.6], [12.8, 56.1], [10.6, 57.8], [8.0, 57.1]],
  [[4.5, 58.0], [7.0, 57.8], [11.0, 58.9], [12.4, 56.3], [12.9, 55.3], [14.4, 55.4], [16.6, 56.6], [19.0, 59.5], [17.4, 61.0], [17.6, 62.6], [21.5, 65.5], [24.1, 65.8], [23.6, 67.9], [20.5, 69.1], [28.5, 69.8], [31.0, 70.2], [25.0, 71.3], [15.0, 69.5], [10.0, 64.5], [4.5, 62.0]],
]
const ITALY_1914: LonLat[] = [[6.8, 45.8], [7.9, 46.0], [8.9, 46.0], [10.5, 46.5], [11.0, 45.9], [12.4, 46.7], [13.5, 46.4], [13.5, 45.75], [12.5, 44.0], [16.5, 42.0], [18.8, 40.2], [18.7, 39.6], [16.5, 37.5], [15.8, 36.4], [12.0, 36.5], [12.0, 38.5], [8.0, 38.6], [8.0, 41.15], [9.9, 41.15], [9.9, 43.3], [8.5, 44.0], [7.5, 43.75], [7.0, 44.2], [6.9, 45.1]]
const OTTOMAN: LonLat[] = [[26.4, 41.7], [28.0, 42.0], [33.0, 42.2], [41.5, 41.5], [42.6, 41.0], [43.5, 40.3], [44.8, 39.7], [44.3, 37.1], [45.8, 35.8], [48.6, 29.9], [47.0, 29.0], [44.7, 29.2], [39.0, 32.0], [37.0, 30.0], [35.0, 29.5], [34.2, 31.3], [35.0, 33.5], [36.0, 35.9], [32.0, 36.0], [28.0, 36.5], [26.4, 38.4], [26.1, 40.0], [26.6, 40.8]]
const SERBIA_MONTENEGRO: LonLat[] = [[19.4, 44.9], [21.4, 44.8], [22.4, 44.7], [22.7, 44.2], [22.4, 42.3], [22.9, 41.35], [20.6, 41.0], [20.5, 42.0], [19.4, 41.85], [18.5, 42.4], [19.3, 43.0], [19.2, 44.3]]
const ROMANIA: LonLat[] = [[26.6, 48.25], [27.3, 47.6], [28.1, 46.6], [28.2, 45.5], [29.7, 44.8], [28.6, 43.75], [27.3, 44.0], [25.4, 43.65], [22.7, 44.2], [22.4, 44.7], [23.0, 45.4], [25.6, 45.5], [26.4, 46.4], [26.2, 47.1], [25.8, 47.6]]
const BULGARIA: LonLat[] = [[22.4, 44.2], [22.7, 44.2], [25.4, 43.65], [27.3, 44.0], [28.6, 43.4], [28.0, 42.0], [26.4, 41.7], [24.5, 41.5], [22.9, 41.35], [22.4, 42.3]]
const GREECE: LonLat[] = [[20.0, 39.6], [21.0, 40.6], [20.6, 41.0], [22.9, 41.35], [24.5, 41.5], [26.4, 41.7], [26.6, 40.8], [26.0, 39.6], [26.1, 38.0], [26.4, 35.8], [26.4, 34.8], [23.3, 34.8], [21.0, 36.5], [19.5, 39.3]]
const EGYPT: LonLat[] = [[25.1, 31.8], [34.2, 31.3], [34.9, 29.5], [36.0, 22.0], [25.0, 22.0]]

/** Russian Empire: the way round from the Romanian border, east and north to the Gulf of Riga. */
const RUSSIA_BACK: LonLat[] = [[26.6, 48.3], [27.3, 47.6], [28.1, 46.6], [28.2, 45.5], [30.2, 45.8], [33.0, 44.2], [38.0, 44.5], [41.5, 41.5], [42.6, 41.0], [43.5, 40.3], [44.8, 39.7], [50.0, 40.0], [50.0, 68.0], [42.0, 68.0], [31.0, 70.2], [28.5, 69.8], [20.5, 69.1], [23.6, 67.9], [24.1, 65.8], [21.5, 63.0], [21.0, 60.5], [22.0, 60.0], [23.5, 59.3], [21.5, 57.8]]
/** Behind the Central Powers' lines in the east: from Galicia round through Poland to the Baltic. */
const CENTRAL_BACK_EAST: LonLat[] = [[24.0, 48.6], [22.0, 50.0], [20.0, 51.5], [19.5, 53.0], [21.5, 54.8], [21.0, 57.0]]

const WF_MARNE: LonLat[] = [[2.75, 51.13], [2.6, 50.6], [2.3, 50.2], [1.9, 49.9], [2.0, 49.5], [2.5, 49.2], [2.9, 48.95], [3.5, 48.75], [4.1, 48.7], [4.9, 48.9], [5.4, 49.1], [5.6, 48.95], [6.0, 48.9]]
const WF_1915: LonLat[] = [[2.75, 51.13], [2.9, 50.9], [2.85, 50.6], [2.8, 50.3], [2.8, 49.9], [2.9, 49.6], [3.0, 49.5], [3.6, 49.4], [4.1, 49.3], [4.9, 49.2], [5.3, 49.25], [5.4, 49.25], [5.65, 49.0], [5.55, 48.9], [6.0, 48.9]]
const WF_1917: LonLat[] = [[2.75, 51.13], [3.0, 50.95], [2.9, 50.8], [2.85, 50.45], [3.1, 50.2], [3.15, 50.0], [3.2, 49.85], [3.3, 49.55], [3.5, 49.45], [3.9, 49.4], [4.1, 49.3], [4.9, 49.2], [5.3, 49.25], [5.4, 49.25], [5.65, 49.0], [5.55, 48.9], [6.0, 48.9]]
const WF_APR_1918: LonLat[] = [[2.75, 51.13], [2.9, 50.8], [2.6, 50.65], [2.75, 50.45], [2.75, 50.25], [2.6, 50.0], [2.45, 49.83], [2.55, 49.6], [2.9, 49.5], [3.3, 49.42], [3.9, 49.4], [4.1, 49.3], [4.9, 49.2], [5.3, 49.25], [5.4, 49.25], [5.65, 49.0], [5.55, 48.9], [6.0, 48.9]]
const WF_ARMISTICE: LonLat[] = [[3.8, 51.25], [3.7, 51.0], [4.0, 50.6], [3.95, 50.45], [4.3, 50.1], [4.7, 49.8], [5.0, 49.7], [5.4, 49.5], [5.75, 49.3], [5.85, 49.0], [6.0, 48.9]]

const EF_AUG_1914: LonLat[] = [[22.9, 55.0], [22.0, 54.2], [20.3, 53.5], [19.5, 53.0], [19.3, 52.9], [19.0, 52.3], [18.9, 51.5], [19.3, 50.6], [21.6, 50.5], [23.0, 50.3], [24.0, 49.8], [24.8, 49.6], [25.5, 49.3], [26.2, 48.8], [26.6, 48.3]]
const EF_1915: LonLat[] = [[23.8, 57.0], [24.6, 56.8], [26.5, 55.9], [26.8, 54.85], [26.0, 53.4], [26.1, 52.1], [25.5, 51.2], [25.7, 50.4], [25.6, 49.55], [25.9, 48.6], [26.3, 48.25]]
const EF_1916: LonLat[] = [[23.8, 57.0], [24.6, 56.8], [26.5, 55.9], [26.8, 54.85], [26.0, 53.4], [26.1, 52.1], [25.2, 51.3], [24.9, 50.6], [24.8, 49.9], [24.6, 49.3], [24.6, 48.9], [24.4, 48.3], [24.8, 47.8], [25.5, 47.7], [26.2, 48.1]]
const EF_1917: LonLat[] = [[24.0, 58.3], [25.0, 57.2], [26.5, 55.9], [26.8, 54.85], [26.0, 53.4], [26.1, 52.1], [25.2, 51.3], [24.9, 50.6], [25.4, 49.7], [26.0, 49.3], [26.2, 48.5], [25.9, 47.9]]
const MOLDAVIA_FRONT: LonLat[] = [[25.9, 47.9], [26.5, 46.8], [26.9, 46.2], [27.2, 45.9], [27.9, 45.5], [28.2, 45.45]]
const BREST_LITOVSK_LINE: LonLat[] = [[28.0, 59.4], [28.3, 57.8], [28.8, 55.5], [30.4, 54.5], [30.3, 53.9], [31.0, 52.4], [33.5, 51.8], [35.5, 51.0], [37.5, 50.0], [39.0, 49.0], [39.7, 47.2]]

const ITALIAN_FRONT_1915: LonLat[] = [[13.55, 45.75], [13.6, 46.0], [13.7, 46.2], [13.5, 46.4], [12.4, 46.6], [11.5, 46.0], [11.0, 45.85], [10.6, 45.9], [10.5, 46.5]]
const PIAVE_LINE: LonLat[] = [[12.7, 45.53], [12.3, 45.85], [11.9, 45.85], [11.5, 45.9], [11.0, 45.85], [10.6, 45.9], [10.5, 46.5]]
const SALONIKA_FRONT: LonLat[] = [[20.0, 40.9], [21.0, 40.95], [21.3, 41.05], [22.0, 41.1], [22.5, 41.15], [23.5, 41.2], [24.0, 40.95]]
const MACEDONIA_ALLIED: LonLat[] = [[20.0, 40.3], [24.0, 40.3], [24.0, 40.95], [23.5, 41.2], [22.5, 41.15], [22.0, 41.1], [21.3, 41.05], [21.0, 40.95], [20.0, 40.9]]

/** Behind the front: German-occupied France and Belgium. */
const occupiedWest = (wf: LonLat[]) => ring(wf, BORDER_NORTH, wf[0][0] < 3.3 ? [[3.3, 51.4]] : [])
/** In front of it: unoccupied France. */
const freeFrance = (wf: LonLat[]) => ring(wf, VOSGES, FRANCE_SOUTH)
const neutrals = (opts: { italy?: boolean; greece?: boolean; romania?: boolean; bulgaria?: boolean } = {}) => [
  zone('neutral', 'core', 'Neutral: Netherlands, Switzerland, Spain, Portugal & Scandinavia', NETHERLANDS, SWITZERLAND, SPAIN_PORTUGAL, ...SCANDINAVIA),
  ...(opts.italy ? [zone('neutral', 'core', 'Italy (neutral until May 1915)', ITALY_1914)] : []),
  ...(opts.greece ? [zone('neutral', 'core', 'Greece (neutral until June 1917)', GREECE)] : []),
  ...(opts.romania ? [zone('neutral', 'core', 'Romania (neutral until August 1916)', ROMANIA)] : []),
  ...(opts.bulgaria ? [zone('neutral', 'core', 'Bulgaria (neutral until October 1915)', BULGARIA)] : []),
]

export const WW1: Campaign = {
  id: 'ww1',
  title: 'World War I — Western, Eastern & Mediterranean Fronts',
  short: 'WWI',
  span: '1914–1918',
  sides: [
    { faction: 'allied', label: 'Entente (Allies)' },
    { faction: 'central', label: 'Central Powers' },
  ],
  palette: { allied: '#2B5B84', central: '#8B2635', neutral: '#8E8A7E', contested: '#C9A13B' },
  labels: { neutral: 'Neutral', contested: 'Contested' },
  sources: 'Fronts after the West Point Atlas of the First World War and Gilbert’s Routledge Atlas of the First World War; 1914 borders, coasts from Natural Earth.',
  phases: [
    {
      phaseId: 'aug-1914',
      dateLabel: 'Aug 1914',
      isoDate: '1914-08-26',
      title: 'Schlieffen Plan Advance & the First Battle of the Marne',
      badge: 'Schlieffen Plan & Marne',
      strategicSummary:
        'Germany’s war plan sends its right wing wheeling through neutral Belgium to envelop the French armies and take Paris in six weeks. Britain enters the war over Belgium. The French offensive into Lorraine fails, and the Allies fall back to the Marne. In the east, the Russian invasion of East Prussia is destroyed at Tannenberg. Then, on 6 September, Joffre turns on the exposed German flank: the Miracle of the Marne ends the hope of a quick victory.',
      commanders: [
        { faction: 'allied', names: ['Joseph Joffre', 'Joseph Gallieni', 'John French', 'Grand Duke Nikolai', 'Alexander Samsonov'] },
        { faction: 'central', names: ['Helmuth von Moltke', 'Alexander von Kluck', 'Paul von Hindenburg', 'Erich Ludendorff'] },
      ],
      turningPointBattle: 'First Battle of the Marne',
      focus: { center: [10.0, 50.0], zoom: 3.6 },
      zones: fc([
        zone('central', 'core', 'German Empire', GERMANY_1914),
        zone('central', 'core', 'Austria-Hungary', AUSTRIA_HUNGARY),
        zone('central', 'occupied', 'German-occupied Belgium & northern France', occupiedWest(WF_MARNE)),
        zone('allied', 'core', 'France', freeFrance(WF_MARNE)),
        zone('allied', 'core', 'United Kingdom', ...UK_IRELAND),
        zone('allied', 'core', 'Russian Empire', ring(EF_AUG_1914, RUSSIA_BACK.slice(1), [[21.3, 55.9]])),
        zone('allied', 'core', 'Serbia & Montenegro', SERBIA_MONTENEGRO),
        zone('neutral', 'core', 'Ottoman Empire (enters the war 29 Oct)', OTTOMAN),
        ...neutrals({ italy: true, greece: true, romania: true, bulgaria: true }),
      ]),
      frontlines: fc([
        front('Western Front at the Marne, 5 September', [...WF_MARNE, ...VOSGES]),
        front('Eastern Front, August 1914', EF_AUG_1914),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'central', 'German right wing wheels through Belgium', [[6.1, 50.8], [5.6, 50.63], [4.35, 50.85], [3.3, 50.0], [2.6, 49.3]]),
        arrow('offensive', 'allied', 'Plan XVII: French offensive into Lorraine (repulsed)', [[6.2, 48.7], [6.6, 48.8], [7.0, 48.75]]),
        arrow('retreat', 'allied', 'The BEF’s retreat from Mons', [[3.95, 50.45], [3.55, 50.1], [3.0, 49.4], [2.9, 48.95]]),
        arrow('offensive', 'allied', 'Sixth Army strikes Kluck’s flank on the Ourcq', [[2.4, 48.9], [2.9, 49.05], [3.3, 49.15]]),
        arrow('offensive', 'allied', 'Russian First & Second Armies into East Prussia', [[23.0, 54.6], [22.2, 54.6], [21.0, 54.3]]),
      ]),
      keyBattles: [
        battle('Siege of Liège', 5.57, 50.63, '5–16 Aug 1914', '1914-08-16', 'The ring of Belgian forts holds the German armies for eleven days, until 42 cm “Big Bertha” howitzers smash them one by one.'),
        battle('Battle of Mons', 3.95, 50.45, '23 Aug 1914', '1914-08-23', 'The British Expeditionary Force’s first battle: rapid rifle fire along the Mons–Condé canal checks Kluck’s First Army for a day before the long retreat begins.'),
        battle('Battle of Tannenberg', 20.14, 53.5, '26–30 Aug 1914', '1914-08-30', 'Hindenburg and Ludendorff encircle Samsonov’s Second Army in the forests of East Prussia; 92,000 Russians are captured and Samsonov shoots himself.'),
        battle('First Battle of the Marne', 3.2, 48.95, '6–12 Sep 1914', '1914-09-06', 'French and British armies counter-attack into the gap between the German First and Second Armies; reinforcements are rushed from Paris in requisitioned taxis. The Germans retreat to the Aisne and dig in.'),
      ],
    },
    {
      phaseId: '1915',
      dateLabel: '1915',
      isoDate: '1915-04-25',
      precision: 'day',
      title: 'Trench Stalemate: Ypres, Gallipoli & Gorlice–Tarnów',
      badge: 'Trench stalemate',
      strategicSummary:
        'In the west the armies are locked in trenches from the Channel to Switzerland; poison gas is first used at Ypres in April. The Allies try to break the deadlock by forcing the Dardanelles: the Gallipoli landings of 25 April end in an eight-month failure. In the east, the Austro-German breakthrough at Gorlice–Tarnów in May drives the Russians out of Poland and Lithuania in the Great Retreat. Italy joins the Entente in May; Bulgaria joins the Central Powers in October and Serbia is overrun.',
      commanders: [
        { faction: 'allied', names: ['Ian Hamilton', 'John French', 'Joseph Joffre', 'Luigi Cadorna', 'Grand Duke Nikolai'] },
        { faction: 'central', names: ['Erich von Falkenhayn', 'August von Mackensen', 'Mustafa Kemal', 'Otto Liman von Sanders', 'Franz Conrad von Hötzendorf'] },
      ],
      turningPointBattle: 'Gorlice–Tarnów Offensive',
      focus: { center: [18.0, 47.0], zoom: 3.2 },
      zones: fc([
        zone('central', 'core', 'German Empire', GERMANY_1914),
        zone('central', 'core', 'Austria-Hungary', AUSTRIA_HUNGARY),
        zone('central', 'core', 'Ottoman Empire', OTTOMAN),
        zone('central', 'core', 'Bulgaria (joins October 1915)', BULGARIA),
        zone('central', 'occupied', 'German-occupied Belgium & northern France', occupiedWest(WF_1915)),
        zone('central', 'occupied', 'Occupied Russian Poland & Lithuania', ring(EF_1915, CENTRAL_BACK_EAST)),
        zone('central', 'occupied', 'Occupied Serbia & Montenegro (late 1915)', SERBIA_MONTENEGRO),
        zone('allied', 'core', 'France', freeFrance(WF_1915)),
        zone('allied', 'core', 'United Kingdom', ...UK_IRELAND),
        zone('allied', 'core', 'Russian Empire', ring(EF_1915, RUSSIA_BACK)),
        zone('allied', 'core', 'Italy (joins 23 May 1915)', ITALY_1914),
        zone('allied', 'core', 'British Egypt', EGYPT),
        zone('allied', 'occupied', 'Salonika bridgehead (October 1915)', [[22.4, 40.4], [23.5, 40.4], [23.5, 41.1], [22.4, 41.1]]),
        zone('contested', 'contested', 'Gallipoli: Anzac Cove & Cape Helles', [[26.1, 40.0], [26.5, 40.0], [26.5, 40.4], [26.1, 40.4]]),
        ...neutrals({ greece: true, romania: true }),
      ]),
      frontlines: fc([
        front('Western Front: the trench line', [...WF_1915, ...VOSGES]),
        front('Eastern Front after the Great Retreat', EF_1915),
        front('Isonzo & Alpine front', ITALIAN_FRONT_1915),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'central', 'Gorlice–Tarnów breakthrough to Lemberg', [[21.16, 49.65], [22.0, 49.9], [22.8, 49.78], [24.03, 49.84]]),
        arrow('retreat', 'allied', 'The Russian Great Retreat', [[21.0, 52.23], [23.7, 52.1], [25.5, 52.0]]),
        arrow('amphibious', 'allied', 'British & French landings at Cape Helles, 25 Apr', [[25.25, 39.87], [25.8, 39.95], [26.18, 40.05]]),
        arrow('amphibious', 'allied', 'ANZAC landing at Ari Burnu', [[25.25, 39.9], [25.9, 40.15], [26.28, 40.24]]),
        arrow('offensive', 'central', 'Gas attack at Ypres, 22 Apr', [[3.05, 50.95], [2.95, 50.9], [2.89, 50.87]]),
      ]),
      keyBattles: [
        battle('Second Battle of Ypres', 2.89, 50.85, '22 Apr – 25 May 1915', '1915-04-22', 'A greenish-yellow cloud of chlorine drifts over French colonial troops north of Ypres: the first mass use of poison gas on the Western Front. Canadian troops hold the breach.'),
        battle('Anzac Cove, Gallipoli', 26.28, 40.24, '25 Apr 1915', '1915-04-25', 'Australians and New Zealanders land a mile north of their intended beach, beneath steep ridges. Mustafa Kemal’s counter-attack pins them to a toehold they will hold until December.'),
        battle('Gorlice–Tarnów Offensive', 21.16, 49.65, '2 May 1915', '1915-05-02', 'Mackensen’s Eleventh Army breaks the Russian line after a four-hour bombardment. The breach widens into a general retreat that gives up all of Russian Poland.'),
        battle('First Battle of the Isonzo', 13.6, 45.9, '23 Jun 1915', '1915-06-23', 'The first of twelve Italian offensives against the Austro-Hungarian positions above the Isonzo river.'),
      ],
    },
    {
      phaseId: '1916',
      dateLabel: '1916',
      isoDate: '1916-07-01',
      title: 'Verdun, the Somme & the Brusilov Offensive',
      badge: 'Verdun & the Somme',
      strategicSummary:
        'The year of attrition. Falkenhayn attacks Verdun in February to “bleed France white”; the battle lasts ten months and costs some 700,000 casualties. On 1 July the British open the Somme offensive and lose 57,470 men on the first day. In June Brusilov’s surprise offensive shatters the Austro-Hungarian front in Galicia. At sea, the British and German fleets meet at Jutland. Romania joins the Entente in August and is overrun by December.',
      commanders: [
        { faction: 'allied', names: ['Douglas Haig', 'Philippe Pétain', 'Robert Nivelle', 'Aleksei Brusilov', 'John Jellicoe'] },
        { faction: 'central', names: ['Erich von Falkenhayn', 'Crown Prince Wilhelm', 'Franz Conrad von Hötzendorf', 'Reinhard Scheer'] },
      ],
      turningPointBattle: 'Battle of Verdun',
      focus: { center: [12.0, 50.0], zoom: 3.6 },
      zones: fc([
        zone('central', 'core', 'German Empire', GERMANY_1914),
        zone('central', 'core', 'Austria-Hungary', AUSTRIA_HUNGARY),
        zone('central', 'core', 'Ottoman Empire & Bulgaria', OTTOMAN, BULGARIA),
        zone('central', 'occupied', 'German-occupied Belgium & northern France', occupiedWest(WF_1915)),
        zone('central', 'occupied', 'Occupied Russian Poland & Lithuania', ring(EF_1916, CENTRAL_BACK_EAST)),
        zone('central', 'occupied', 'Occupied Serbia & Montenegro', SERBIA_MONTENEGRO),
        zone('allied', 'core', 'France', freeFrance(WF_1915)),
        zone('allied', 'core', 'United Kingdom', ...UK_IRELAND),
        zone('allied', 'core', 'Russian Empire', ring(EF_1916, [[26.6, 48.3]], RUSSIA_BACK.slice(1))),
        zone('allied', 'core', 'Italy', ITALY_1914),
        zone('allied', 'core', 'British Egypt', EGYPT),
        zone('allied', 'occupied', 'Allied Macedonian front', MACEDONIA_ALLIED),
        ...neutrals({ romania: true }),
        zone('neutral', 'core', 'Greece (neutral, divided)', GREECE),
      ]),
      frontlines: fc([
        front('Western Front, summer 1916', [...WF_1915, ...VOSGES]),
        front('Eastern Front after Brusilov', EF_1916),
        front('Isonzo & Alpine front', ITALIAN_FRONT_1915),
        front('Salonika front', SALONIKA_FRONT),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'central', 'Fifth Army against Verdun, 21 Feb', [[5.4, 49.4], [5.42, 49.3], [5.44, 49.22]]),
        arrow('offensive', 'allied', 'The Somme offensive, 1 Jul', [[2.6, 50.0], [2.8, 50.03], [3.0, 50.05]]),
        arrow('offensive', 'allied', 'Brusilov: Eighth Army through Lutsk', [[25.9, 50.7], [25.33, 50.75], [24.9, 51.0]]),
        arrow('offensive', 'allied', 'Brusilov: Ninth Army into Bukovina', [[25.9, 49.0], [25.3, 48.5], [24.8, 48.0]]),
        arrow('naval-blockade', 'allied', 'Grand Fleet sweeps out to Jutland, 31 May', [[-3.0, 58.8], [2.0, 57.5], [5.8, 56.8]]),
      ]),
      keyBattles: [
        battle('Battle of Verdun', 5.39, 49.16, '21 Feb – 18 Dec 1916', '1916-02-21', 'A nine-hour bombardment opens the longest battle of the war. Fort Douaumont falls in four days, but Pétain organises the defence and the Voie Sacrée keeps the city supplied: “Ils ne passeront pas.”'),
        battle('Battle of Jutland', 6.1, 56.7, '31 May – 1 Jun 1916', '1916-05-31', 'The only full clash of the dreadnought fleets. Britain loses three battlecruisers and more men, but the High Seas Fleet never again seeks battle.'),
        battle('First day on the Somme', 2.7, 50.02, '1 Jul 1916', '1916-07-01', 'After a week-long bombardment, British infantry walk into uncut wire and machine guns. 19,240 are killed on the first day, the worst in the British Army’s history.'),
        battle('Brusilov Offensive', 25.33, 50.75, '4 Jun 1916', '1916-06-04', 'Attacking on a broad front without the usual warning build-up, Brusilov breaks the Austro-Hungarian Fourth Army at Lutsk and takes some 400,000 prisoners.'),
      ],
    },
    {
      phaseId: '1917',
      dateLabel: '1917',
      isoDate: '1917-12-09',
      title: 'Hindenburg Line, Passchendaele & the Russian Collapse',
      badge: 'Passchendaele & Russia',
      strategicSummary:
        'Germany withdraws to the fortified Hindenburg Line and declares unrestricted submarine warfare, bringing the United States into the war in April. The Nivelle offensive fails and French units mutiny; the British fight Third Ypres in the mud of Passchendaele. The Italians are routed at Caporetto and fall back to the Piave. Revolution takes Russia out of the war, while in the Middle East Allenby takes Jerusalem on 9 December.',
      commanders: [
        { faction: 'allied', names: ['Douglas Haig', 'Philippe Pétain', 'Arthur Currie', 'Edmund Allenby', 'Armando Diaz'] },
        { faction: 'central', names: ['Paul von Hindenburg', 'Erich Ludendorff', 'Otto von Below', 'Crown Prince Rupprecht'] },
      ],
      turningPointBattle: 'Third Battle of Ypres (Passchendaele)',
      focus: { center: [14.0, 48.0], zoom: 3.4 },
      zones: fc([
        zone('central', 'core', 'German Empire', GERMANY_1914),
        zone('central', 'core', 'Austria-Hungary', AUSTRIA_HUNGARY),
        zone('central', 'core', 'Ottoman Empire & Bulgaria', ring([[26.4, 41.7], [28.0, 42.0], [33.0, 42.2], [41.5, 41.5], [42.6, 41.0], [43.5, 40.3], [44.8, 39.7], [44.3, 37.1], [45.8, 35.8], [44.6, 34.2], [43.5, 33.5], [44.0, 32.0], [39.0, 32.0], [37.0, 30.0], [35.5, 31.75], [35.2, 31.85], [34.75, 32.08], [35.0, 33.5], [36.0, 35.9], [32.0, 36.0], [28.0, 36.5], [26.4, 38.4], [26.1, 40.0], [26.6, 40.8]]), BULGARIA),
        zone('central', 'occupied', 'German-occupied Belgium & northern France', occupiedWest(WF_1917)),
        zone('central', 'occupied', 'Occupied Poland, Lithuania & Courland', ring(EF_1917, CENTRAL_BACK_EAST)),
        zone('central', 'occupied', 'Occupied Serbia, Montenegro & Wallachia', SERBIA_MONTENEGRO, [[22.4, 44.7], [23.0, 45.4], [25.6, 45.5], [26.4, 46.4], [26.5, 46.8], [26.9, 46.2], [27.2, 45.9], [27.9, 45.5], [28.2, 45.45], [29.7, 44.8], [28.6, 43.75], [27.3, 44.0], [25.4, 43.65], [22.7, 44.2]]),
        zone('central', 'occupied', 'Venetia, overrun after Caporetto', [[13.55, 45.75], [13.6, 46.0], [13.7, 46.2], [13.5, 46.4], [12.4, 46.6], [11.5, 46.0], [11.9, 45.85], [12.3, 45.85], [12.7, 45.53]]),
        zone('allied', 'core', 'France', freeFrance(WF_1917)),
        zone('allied', 'core', 'United Kingdom', ...UK_IRELAND),
        zone('allied', 'core', 'Italy', ITALY_1914),
        zone('allied', 'core', 'Greece (joins June 1917)', GREECE),
        zone('allied', 'core', 'Moldavia: the Romanian redoubt', [[25.8, 47.6], [26.6, 48.25], [27.3, 47.6], [28.1, 46.6], [28.2, 45.45], [27.9, 45.5], [27.2, 45.9], [26.9, 46.2], [26.5, 46.8], [26.2, 47.1]]),
        zone('neutral', 'core', 'Russia in revolution (armistice 15 Dec)', ring(EF_1917, [[26.6, 48.3]], RUSSIA_BACK.slice(1))),
        zone('allied', 'core', 'British Egypt', EGYPT),
        zone('allied', 'occupied', 'Southern Palestine & Jerusalem (9 Dec)', [[34.2, 31.3], [34.75, 32.08], [35.2, 31.85], [35.5, 31.75], [35.0, 29.5], [34.9, 29.5]]),
        zone('allied', 'occupied', 'Mesopotamia to Baghdad & Samarra', [[47.0, 30.0], [48.6, 29.9], [48.0, 31.5], [46.0, 33.8], [44.6, 34.2], [43.5, 33.5], [44.0, 32.0], [46.0, 30.5]]),
        ...neutrals(),
      ]),
      frontlines: fc([
        front('Western Front: Hindenburg Line & Passchendaele salient', [...WF_1917, ...VOSGES]),
        front('Eastern Front at the armistice', [...EF_1917, ...MOLDAVIA_FRONT.slice(1)]),
        front('Piave line after Caporetto', PIAVE_LINE),
        front('Salonika front', SALONIKA_FRONT),
        front('Jaffa–Jerusalem line', [[34.75, 32.08], [35.2, 31.85], [35.5, 31.75]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'allied', 'Third Ypres: the push for Passchendaele ridge', [[2.88, 50.85], [2.96, 50.88], [3.02, 50.9]]),
        arrow('offensive', 'central', 'Caporetto breakthrough, 24 Oct', [[13.6, 46.25], [13.2, 46.1], [12.6, 45.95], [12.3, 45.85]]),
        arrow('retreat', 'allied', 'Italian retreat to the Piave', [[13.4, 45.95], [12.9, 45.85], [12.4, 45.7]]),
        arrow('offensive', 'allied', 'Allenby: Beersheba to Jerusalem', [[34.79, 31.25], [34.95, 31.55], [35.21, 31.78]]),
        arrow('naval-blockade', 'central', 'Unrestricted U-boat warfare from 1 Feb', [[7.0, 54.0], [-2.0, 57.5], [-10.0, 52.0]]),
      ]),
      keyBattles: [
        battle('Passchendaele', 3.02, 50.9, '31 Jul – 10 Nov 1917', '1917-11-06', 'Through the wettest autumn in decades, British, Australian, New Zealand and Canadian troops inch up the ridge east of Ypres. The Canadians take the ruins of Passchendaele village on 6 November.'),
        battle('Vimy Ridge', 2.77, 50.38, '9 Apr 1917', '1917-04-09', 'All four divisions of the Canadian Corps attack together for the first time and take the ridge that had resisted the French for two years.'),
        battle('Battle of Caporetto', 13.58, 46.26, '24 Oct 1917', '1917-10-24', 'Austro-German storm troops, among them a young Erwin Rommel, infiltrate the Isonzo valleys behind gas and fog. The Italian Second Army collapses and 265,000 men are captured.'),
        battle('Capture of Jerusalem', 35.21, 31.78, '9 Dec 1917', '1917-12-09', 'The Ottoman garrison withdraws and the city surrenders. Allenby enters on foot through the Jaffa Gate two days later.'),
      ],
    },
    {
      phaseId: 'mar-1918',
      dateLabel: 'Mar 1918',
      isoDate: '1918-03-21',
      title: 'German Spring Offensive (Kaiserschlacht)',
      badge: 'Kaiserschlacht',
      strategicSummary:
        'The Treaty of Brest-Litovsk (3 March) gives Germany Poland, the Baltic lands and Ukraine, and frees fifty divisions for the west. Ludendorff gambles on winning before the Americans arrive in strength. Operation Michael opens on 21 March with a bombardment of 6,600 guns and storm-troop tactics; the Germans advance forty miles, the furthest on the Western Front since 1914, but fail to take Amiens. Foch is made Allied supreme commander.',
      commanders: [
        { faction: 'allied', names: ['Ferdinand Foch', 'Douglas Haig', 'Philippe Pétain', 'John J. Pershing', 'Hubert Gough'] },
        { faction: 'central', names: ['Erich Ludendorff', 'Paul von Hindenburg', 'Oskar von Hutier', 'Georg von der Marwitz'] },
      ],
      turningPointBattle: 'Operation Michael',
      focus: { center: [3.0, 49.8], zoom: 5.0 },
      zones: fc([
        zone('central', 'core', 'German Empire', GERMANY_1914),
        zone('central', 'core', 'Austria-Hungary', AUSTRIA_HUNGARY),
        zone('central', 'core', 'Ottoman Empire & Bulgaria', OTTOMAN, BULGARIA),
        zone('central', 'occupied', 'German-occupied Belgium & northern France', occupiedWest(WF_APR_1918)),
        zone('central', 'occupied', 'Eastern lands under German occupation after Brest-Litovsk', ring(BREST_LITOVSK_LINE, [[38.0, 46.5], [36.5, 45.4], [33.5, 44.4], [30.2, 45.8], [29.6, 46.5], [28.2, 48.2], [26.6, 48.3], [26.2, 49.2], [25.1, 50.1], [23.9, 50.4], [21.6, 50.5], [19.2, 50.2], [18.8, 50.6], [18.1, 51.2], [18.3, 51.6], [18.9, 52.3], [19.3, 52.9], [20.5, 53.2], [22.4, 53.5], [22.8, 54.4], [22.9, 55.0], [21.3, 55.9], [21.0, 57.6], [23.5, 59.3]])),
        zone('central', 'occupied', 'Occupied Serbia, Montenegro & Romania', SERBIA_MONTENEGRO, ROMANIA),
        zone('central', 'occupied', 'Venetia', [[13.55, 45.75], [13.6, 46.0], [13.7, 46.2], [13.5, 46.4], [12.4, 46.6], [11.5, 46.0], [11.9, 45.85], [12.3, 45.85], [12.7, 45.53]]),
        zone('neutral', 'core', 'Soviet Russia (out of the war)', ring(BREST_LITOVSK_LINE, rev([[27.8, 60.6], [29.0, 61.2], [31.5, 62.8], [30.0, 64.5], [29.5, 67.0], [31.0, 70.2], [42.0, 68.0], [50.0, 68.0], [50.0, 40.0], [44.8, 39.7], [43.5, 40.3], [42.6, 41.0], [41.5, 41.5], [38.0, 44.5], [38.0, 46.0]]))),
        zone('allied', 'core', 'France', freeFrance(WF_APR_1918)),
        zone('allied', 'core', 'United Kingdom', ...UK_IRELAND),
        zone('allied', 'core', 'Italy & Greece', ITALY_1914, GREECE),
        zone('allied', 'core', 'British Egypt', EGYPT),
        zone('allied', 'occupied', 'Palestine & Mesopotamia', [[34.2, 31.3], [34.85, 32.15], [35.25, 32.0], [35.55, 31.85], [35.0, 29.5], [34.9, 29.5]], [[47.0, 30.0], [48.6, 29.9], [48.0, 31.5], [46.0, 33.8], [43.7, 34.6], [43.5, 33.5], [44.0, 32.0], [46.0, 30.5]]),
        ...neutrals(),
      ]),
      frontlines: fc([
        front('Western Front after Michael & Georgette, April 1918', [...WF_APR_1918, ...VOSGES]),
        front('Limit of German occupation after Brest-Litovsk', BREST_LITOVSK_LINE),
        front('Piave line', PIAVE_LINE),
        front('Salonika front', SALONIKA_FRONT),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'central', 'Operation Michael toward Amiens', [[3.29, 49.85], [2.9, 49.85], [2.55, 49.87]]),
        arrow('offensive', 'central', 'Operation Georgette on the Lys', [[3.0, 50.6], [2.8, 50.65], [2.6, 50.68]]),
        arrow('offensive', 'central', 'Blücher-Yorck: the Aisne to the Marne (May)', [[3.6, 49.45], [3.5, 49.2], [3.4, 49.05]]),
        arrow('offensive', 'central', 'Operation Faustschlag into Russia, February', [[26.0, 55.0], [27.5, 56.8], [28.3, 57.8]]),
        arrow('offensive', 'central', 'Occupation of Ukraine', [[24.0, 50.5], [28.5, 50.1], [30.52, 50.45]]),
      ]),
      keyBattles: [
        battle('Operation Michael', 3.29, 49.85, '21 Mar 1918', '1918-03-21', 'At 4:40 a.m. the guns open on the British Fifth Army. Infiltrating in thick fog, German storm troops break through and the Fifth Army falls back across the old Somme battlefield.'),
        battle('Villers-Bretonneux', 2.52, 49.87, '24–25 Apr 1918', '1918-04-24', 'The first tank-against-tank battle in history, and an Australian night counter-attack that retakes the town and saves Amiens.'),
        battle('Treaty of Brest-Litovsk', 23.69, 52.09, '3 Mar 1918', '1918-03-03', 'Soviet Russia signs away a third of its population and most of its coal and iron to end the war in the east.'),
        battle('Belleau Wood', 3.29, 49.08, '6–26 Jun 1918', '1918-06-06', 'US Marines stop the German advance on the Marne near Château-Thierry, the first major American action of the war.'),
      ],
    },
    {
      phaseId: 'nov-1918',
      dateLabel: 'Nov 1918',
      isoDate: '1918-11-11',
      title: 'The Hundred Days Offensive & the Armistice',
      badge: 'Hundred Days & Armistice',
      strategicSummary:
        'Foch’s counter-offensives begin on the Marne in July. On 8 August the Battle of Amiens, “the black day of the German Army”, opens the Hundred Days: British, Dominion, French and American armies break the Hindenburg Line and advance across France and Belgium. Bulgaria, the Ottomans and Austria-Hungary sign armistices in turn after Dobro Pole, Megiddo and Vittorio Veneto. Revolution breaks out in Germany, the Kaiser abdicates, and the guns fall silent at 11 a.m. on 11 November 1918.',
      commanders: [
        { faction: 'allied', names: ['Ferdinand Foch', 'Douglas Haig', 'John J. Pershing', 'John Monash', 'Edmund Allenby', 'Louis Franchet d’Espèrey'] },
        { faction: 'central', names: ['Paul von Hindenburg', 'Wilhelm Groener', 'Erich Ludendorff', 'Otto Liman von Sanders'] },
      ],
      turningPointBattle: 'Battle of Amiens',
      focus: { center: [8.0, 48.0], zoom: 3.4 },
      zones: fc([
        zone('central', 'core', 'German Empire (revolution; Kaiser abdicates 9 Nov)', GERMANY_1914),
        zone('central', 'core', 'Austria-Hungary (dissolving; armistice 3 Nov)', AUSTRIA_HUNGARY),
        zone('central', 'core', 'Ottoman Empire (armistice of Mudros, 30 Oct)', [[26.4, 41.7], [28.0, 42.0], [33.0, 42.2], [41.5, 41.5], [42.6, 41.0], [43.5, 40.3], [44.8, 39.7], [44.3, 37.1], [43.1, 36.6], [37.2, 36.5], [36.0, 35.9], [32.0, 36.0], [28.0, 36.5], [26.4, 38.4], [26.1, 40.0], [26.6, 40.8]]),
        zone('central', 'occupied', 'German-held Belgium & the last of occupied France', occupiedWest(WF_ARMISTICE)),
        zone('central', 'occupied', 'German troops still in the east at the Armistice', ring(BREST_LITOVSK_LINE, [[38.0, 46.5], [36.5, 45.4], [33.5, 44.4], [30.2, 45.8], [29.6, 46.5], [28.2, 48.2], [26.6, 48.3], [26.2, 49.2], [25.1, 50.1], [23.9, 50.4], [21.6, 50.5], [19.2, 50.2], [18.8, 50.6], [18.1, 51.2], [18.3, 51.6], [18.9, 52.3], [19.3, 52.9], [20.5, 53.2], [22.4, 53.5], [22.8, 54.4], [22.9, 55.0], [21.3, 55.9], [21.0, 57.6], [23.5, 59.3]])),
        zone('allied', 'core', 'France', freeFrance(WF_ARMISTICE)),
        zone('allied', 'core', 'United Kingdom', ...UK_IRELAND),
        zone('allied', 'core', 'Italy & Greece', ITALY_1914, GREECE),
        zone('allied', 'occupied', 'Liberated Serbia & Montenegro', SERBIA_MONTENEGRO),
        zone('allied', 'core', 'Romania (re-enters the war 10 Nov)', ROMANIA),
        zone('neutral', 'core', 'Bulgaria (armistice of Salonica, 29 Sep)', BULGARIA),
        zone('allied', 'core', 'British Egypt', EGYPT),
        zone('allied', 'occupied', 'Palestine, Syria & Mesopotamia under Allied occupation', [[34.2, 31.3], [35.0, 33.5], [36.0, 35.9], [37.2, 36.5], [43.1, 36.6], [44.3, 37.1], [45.8, 35.8], [48.6, 29.9], [47.0, 29.0], [44.7, 29.2], [39.0, 32.0], [37.0, 30.0], [35.0, 29.5]]),
        ...neutrals(),
      ]),
      frontlines: fc([
        front('Armistice line, 11 a.m., 11 November 1918', [...WF_ARMISTICE, ...VOSGES]),
        front('Austro-Italian armistice line (Villa Giusti)', [[13.9, 45.6], [13.7, 46.0], [13.6, 46.5], [12.4, 46.75], [11.5, 46.95], [10.5, 46.9]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'allied', 'Amiens, 8 Aug: Australians & Canadians break through', [[2.45, 49.87], [2.75, 49.82], [2.95, 49.75]]),
        arrow('offensive', 'allied', 'Breaking the Hindenburg Line at the St Quentin Canal', [[3.2, 49.9], [3.35, 50.0], [3.5, 50.1]]),
        arrow('offensive', 'allied', 'Meuse–Argonne: US First Army toward Sedan', [[5.1, 49.2], [5.1, 49.4], [4.95, 49.65]]),
        arrow('offensive', 'allied', 'Flanders: Ypres to Ghent', [[2.9, 50.85], [3.3, 50.95], [3.7, 51.05]]),
        arrow('offensive', 'allied', 'Megiddo & the race to Damascus', [[34.9, 32.2], [35.18, 32.58], [36.3, 33.5]]),
        arrow('offensive', 'allied', 'Dobro Pole breakthrough to Belgrade', [[21.9, 41.15], [21.5, 42.0], [21.4, 42.6], [20.46, 44.82]]),
        arrow('offensive', 'allied', 'Vittorio Veneto', [[12.3, 45.85], [12.3, 46.0], [12.6, 46.4]]),
      ]),
      keyBattles: [
        battle('Battle of Amiens', 2.65, 49.85, '8 Aug 1918', '1918-08-08', 'Monash’s Australians and Currie’s Canadians, with 500 tanks and no preliminary bombardment, advance eight miles in a day. Ludendorff calls it “the black day of the German Army”.'),
        battle('Meuse–Argonne Offensive', 5.0, 49.25, '26 Sep – 11 Nov 1918', '1918-09-26', 'The largest battle in American history: 1.2 million US soldiers fight through the Argonne forest toward the railway at Sedan.'),
        battle('Battle of Megiddo', 35.18, 32.58, '19–25 Sep 1918', '1918-09-19', 'Allenby’s cavalry pour through a gap on the coastal plain and destroy three Ottoman armies; Damascus falls on 1 October.'),
        battle('Battle of Vittorio Veneto', 12.3, 45.98, '24 Oct – 3 Nov 1918', '1918-10-24', 'The Italian army crosses the Piave as the Habsburg monarchy dissolves behind its own lines.'),
        battle('Armistice at Compiègne', 2.906, 49.427, '11 Nov 1918', '1918-11-11', 'Signed at 5:12 a.m. in Foch’s railway carriage in the Forest of Compiègne, effective at the eleventh hour of the eleventh day of the eleventh month.'),
      ],
    },
  ],
}
