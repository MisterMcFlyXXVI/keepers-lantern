import { arrow, battle, fc, front, zone, type Campaign, type LonLat } from './wartimeGeo'

/**
 * The rise of Rome, from the eve of the First Punic War (264 BCE) to Trajan's
 * maximum extent (117 CE), in six phases. Provinces after the Barrington Atlas
 * of the Greek and Roman World and Talbert's Atlas of Classical History. Dates
 * are Julian; years BCE are written with astronomical numbering in isoDate
 * (-0263 is 264 BCE).
 */

const ROME_264: LonLat[] = [[10.0, 43.9], [12.4, 44.1], [13.8, 43.2], [16.5, 42.0], [18.8, 40.2], [18.7, 39.6], [16.5, 37.8], [15.6, 37.95], [15.62, 38.25], [15.5, 38.3], [15.4, 38.6], [12.0, 40.5], [10.5, 42.5]]
const CISALPINE: LonLat[] = [[6.8, 45.8], [7.9, 46.0], [8.9, 46.0], [10.4, 46.5], [12.4, 46.7], [13.7, 46.5], [13.6, 45.6], [12.4, 44.1], [10.0, 43.9], [8.5, 44.0], [7.5, 43.75], [7.0, 44.2], [6.9, 45.1]]
const ITALIA: LonLat[] = [[6.8, 45.8], [7.9, 46.0], [8.9, 46.0], [10.4, 46.5], [12.4, 46.7], [13.7, 46.5], [13.7, 45.6], [12.5, 44.0], [16.5, 42.0], [18.8, 40.2], [18.7, 39.6], [16.5, 37.8], [15.6, 37.95], [15.62, 38.25], [15.5, 38.3], [15.4, 38.6], [12.0, 40.5], [10.5, 42.5], [9.9, 43.3], [8.5, 44.0], [7.5, 43.75], [7.0, 44.2], [6.9, 45.1]]
const SICILY: LonLat[] = [[12.3, 37.95], [15.55, 38.35], [15.7, 36.6], [12.3, 36.6]]
const WEST_SICILY: LonLat[] = [[12.3, 37.5], [13.4, 37.3], [13.7, 38.2], [12.3, 38.3]]
const EAST_SICILY: LonLat[] = [[13.4, 37.3], [15.4, 36.6], [15.7, 37.5], [15.55, 38.35], [13.7, 38.2]]
const SARDINIA_CORSICA: LonLat[] = [[8.0, 38.8], [9.9, 38.8], [9.9, 43.1], [8.4, 43.1], [8.0, 41.3]]
const CARTHAGE_AFRICA: LonLat[] = [[8.3, 36.9], [11.2, 37.2], [11.1, 35.0], [10.0, 34.0], [11.5, 33.2], [15.0, 31.5], [19.0, 30.3], [15.0, 30.0], [9.0, 33.0], [8.0, 35.0]]
const CARTHAGE_201: LonLat[] = [[8.5, 36.9], [11.2, 37.2], [11.1, 35.0], [10.0, 34.0], [9.0, 34.5], [8.5, 35.5]]
const NUMIDIA: LonLat[] = [[1.0, 36.0], [3.0, 36.9], [8.5, 36.9], [8.5, 35.5], [9.0, 34.5], [8.0, 33.0], [5.0, 33.5], [2.0, 34.5]]
const SPAIN_PUNIC_COAST: LonLat[] = [[-6.5, 36.0], [-2.0, 36.6], [-0.8, 37.6], [-2.0, 37.8], [-5.5, 37.3]]
const HISPANIA: LonLat[] = [[-9.5, 43.2], [-1.8, 43.4], [-0.3, 42.8], [1.7, 42.5], [3.3, 42.4], [3.3, 41.5], [0.5, 40.5], [-0.5, 38.5], [-2.0, 36.5], [-5.6, 35.9], [-9.0, 36.8], [-9.9, 38.5], [-9.9, 42.5]]
const HISPANIA_201: LonLat[] = [[3.3, 42.4], [3.3, 41.5], [0.5, 40.5], [-0.5, 38.5], [-2.0, 36.5], [-5.6, 35.9], [-7.4, 37.2], [-6.0, 38.0], [-3.5, 38.4], [-1.5, 40.0], [0.0, 41.5], [1.0, 42.4]]
const CANTABRIA: LonLat[] = [[-8.5, 43.8], [-3.0, 43.5], [-3.0, 42.6], [-8.5, 42.6]]
const GAUL: LonLat[] = [[-5.2, 48.5], [-1.5, 49.8], [1.6, 50.2], [2.5, 51.1], [3.3, 51.4], [4.2, 51.7], [6.0, 51.85], [6.6, 51.5], [7.6, 50.4], [8.2, 49.0], [7.6, 47.6], [6.8, 47.4], [6.1, 46.4], [7.0, 45.9], [6.7, 45.1], [7.0, 44.2], [7.5, 43.75], [6.0, 42.9], [3.2, 42.4], [1.7, 42.5], [-0.3, 42.8], [-1.8, 43.4], [-2.0, 45.0], [-3.0, 47.0]]
const NARBONENSIS: LonLat[] = [[1.7, 42.5], [3.2, 42.4], [6.0, 42.9], [7.5, 43.75], [7.0, 44.2], [6.7, 45.1], [7.0, 45.9], [6.1, 46.4], [5.0, 45.6], [4.8, 45.0], [3.0, 44.3], [1.5, 43.6], [0.6, 43.0]]
const GERMANIA: LonLat[] = [[4.5, 53.3], [6.0, 51.85], [6.6, 51.5], [7.6, 50.4], [8.2, 49.0], [7.6, 47.6], [9.0, 48.0], [12.0, 48.9], [16.4, 48.2], [18.9, 47.8], [19.0, 50.0], [18.8, 54.4], [14.0, 54.0], [10.5, 54.5], [10.5, 57.6], [8.0, 57.1], [8.2, 54.5]]
const GERMANIA_117: LonLat[] = [[4.5, 53.3], [6.0, 51.85], [6.6, 51.5], [7.6, 50.4], [8.6, 50.4], [9.6, 49.4], [10.5, 48.9], [12.0, 48.9], [16.4, 48.2], [18.9, 47.8], [19.0, 50.0], [18.8, 54.4], [14.0, 54.0], [10.5, 54.5], [10.5, 57.6], [8.0, 57.1], [8.2, 54.5]]
const AGRI_DECUMATES: LonLat[] = [[7.6, 47.6], [8.2, 49.0], [8.6, 50.4], [9.6, 49.4], [10.5, 48.9], [12.0, 48.9], [9.0, 48.0]]
const DANUBE_PROVINCES: LonLat[] = [[7.6, 47.6], [9.0, 48.0], [12.0, 48.9], [16.4, 48.2], [18.9, 47.8], [19.0, 45.3], [20.4, 44.8], [16.0, 45.0], [14.0, 45.6], [13.7, 46.5], [12.4, 46.7], [10.4, 46.5], [8.9, 46.0], [7.9, 46.0], [7.0, 45.9], [6.1, 46.4], [6.8, 47.4]]
const ILLYRICUM: LonLat[] = [[13.7, 45.6], [14.5, 45.3], [16.0, 43.5], [18.5, 42.4], [19.4, 41.85], [20.6, 42.5], [20.4, 44.8], [16.0, 45.0], [14.0, 45.6]]
const MOESIA: LonLat[] = [[20.4, 44.8], [22.4, 44.7], [25.4, 43.65], [27.0, 44.1], [28.6, 44.5], [29.7, 44.8], [28.6, 43.4], [27.9, 42.7], [25.0, 42.6], [22.5, 42.3], [20.6, 42.5]]
const THRACE: LonLat[] = [[22.5, 42.3], [25.0, 42.6], [27.9, 42.7], [28.0, 42.0], [26.4, 41.7], [26.0, 40.7], [24.0, 40.9], [22.9, 41.35]]
const GREECE_MACEDONIA: LonLat[] = [[19.3, 40.4], [19.4, 41.85], [20.6, 42.5], [22.5, 42.3], [22.9, 41.35], [24.0, 40.9], [26.0, 40.7], [26.0, 39.6], [26.1, 38.0], [26.4, 35.8], [26.4, 34.8], [23.3, 34.8], [21.0, 36.5], [19.5, 39.3]]
const ANATOLIA: LonLat[] = [[26.1, 40.0], [26.6, 40.8], [29.0, 41.2], [33.0, 42.0], [39.7, 41.0], [40.2, 40.9], [39.5, 39.8], [38.5, 38.8], [38.0, 37.5], [36.6, 36.8], [36.2, 36.6], [32.0, 36.0], [28.0, 36.5], [26.4, 38.4]]
const ASIA_44: LonLat[] = [[26.1, 40.0], [26.6, 40.8], [29.0, 41.2], [33.0, 42.0], [36.0, 41.7], [35.0, 40.5], [31.5, 39.5], [33.5, 37.5], [36.2, 36.9], [36.2, 36.6], [32.0, 36.0], [28.0, 36.5], [26.4, 38.4]]
const SYRIA: LonLat[] = [[36.2, 36.6], [36.0, 35.9], [34.9, 33.5], [34.3, 31.3], [35.6, 31.0], [36.5, 33.0], [38.0, 34.5], [38.3, 36.0], [37.9, 37.06], [36.6, 36.9]]
const ARABIA_PETRAEA: LonLat[] = [[34.3, 31.3], [34.2, 29.0], [34.9, 27.5], [37.0, 27.0], [37.9, 26.8], [38.5, 29.5], [38.0, 32.0], [36.5, 33.0], [35.6, 31.0]]
const EGYPT: LonLat[] = [[25.1, 31.6], [34.2, 31.3], [34.9, 29.5], [33.9, 26.0], [35.5, 23.5], [32.9, 24.0], [31.0, 22.0], [25.0, 24.0], [25.0, 29.5]]
const CYRENAICA_CRETE: LonLat[][] = [
  [[19.0, 30.4], [20.0, 32.3], [22.5, 33.0], [25.1, 31.8], [25.0, 29.5], [22.0, 29.0]],
  [[23.5, 34.8], [26.4, 34.8], [26.4, 35.7], [23.5, 35.7]],
]
const AFRICA_44: LonLat[] = [[5.5, 36.9], [8.3, 36.9], [11.2, 37.2], [11.1, 35.0], [10.0, 34.0], [11.5, 33.2], [9.5, 32.0], [8.0, 33.5], [6.0, 34.5], [5.0, 35.5]]
const AFRICA_14: LonLat[] = [[5.5, 36.9], [8.3, 36.9], [11.2, 37.2], [11.1, 35.0], [10.0, 34.0], [11.5, 33.2], [15.0, 32.4], [19.0, 30.4], [15.0, 30.0], [9.5, 32.0], [8.0, 33.5], [6.0, 34.5], [5.0, 35.5]]
const MAURETANIA: LonLat[] = [[-9.8, 33.0], [-6.0, 35.8], [-2.2, 35.2], [3.0, 36.9], [5.5, 36.9], [5.0, 35.5], [0.0, 34.3], [-5.0, 33.5], [-7.0, 32.5]]
const AFRICA_117: LonLat[] = [[-9.8, 33.0], [-6.0, 35.8], [-2.2, 35.2], [3.0, 36.9], [8.3, 36.9], [11.2, 37.2], [11.1, 35.0], [10.0, 34.0], [11.5, 33.2], [15.0, 32.4], [19.0, 30.4], [15.0, 30.0], [10.0, 31.5], [5.0, 33.5], [0.0, 34.3], [-5.0, 33.5], [-7.0, 32.5]]
const DACIA_BUREBISTA: LonLat[] = [[20.4, 45.5], [21.4, 44.8], [22.4, 44.7], [25.4, 43.65], [28.6, 43.75], [29.7, 44.8], [28.2, 45.5], [28.2, 48.0], [25.0, 48.5], [22.5, 48.2], [21.0, 47.0]]
const DACIA_FREE: LonLat[] = [[20.4, 45.5], [21.4, 44.8], [22.4, 44.7], [25.4, 43.65], [27.0, 44.1], [28.6, 44.5], [29.7, 44.8], [28.2, 45.5], [28.2, 48.0], [25.0, 48.5], [22.5, 48.2], [21.0, 47.0]]
const DACIA_PROVINCE: LonLat[] = [[20.4, 45.5], [21.4, 44.8], [22.4, 44.7], [24.5, 43.8], [24.6, 44.4], [25.0, 45.4], [26.0, 45.6], [26.3, 46.4], [25.5, 47.5], [23.5, 47.8], [22.0, 47.1], [21.2, 46.3]]
const PARTHIA: LonLat[] = [[38.3, 36.0], [42.0, 34.0], [45.0, 31.5], [47.0, 29.5], [48.6, 29.9], [50.0, 30.0], [57.0, 25.5], [62.0, 25.0], [66.0, 25.5], [67.0, 30.0], [69.0, 34.0], [68.0, 37.0], [62.0, 37.5], [56.0, 38.0], [53.0, 40.5], [49.5, 38.5], [46.5, 39.0], [44.8, 39.7], [44.3, 38.0], [42.0, 38.0], [38.0, 37.5], [37.9, 37.06]]
const PARTHIA_117: LonLat[] = [[45.8, 35.8], [47.5, 32.5], [48.6, 29.9], [50.0, 30.0], [57.0, 25.5], [62.0, 25.0], [66.0, 25.5], [67.0, 30.0], [69.0, 34.0], [68.0, 37.0], [62.0, 37.5], [56.0, 38.0], [53.0, 40.5], [49.5, 38.5], [46.5, 39.0], [44.3, 38.0]]
const ARMENIA: LonLat[] = [[38.5, 40.5], [40.2, 40.9], [41.5, 41.5], [43.5, 41.1], [46.5, 41.0], [46.5, 39.0], [44.8, 39.7], [44.3, 38.0], [42.0, 38.0], [39.5, 38.8]]
const MESOPOTAMIA: LonLat[] = [[37.9, 37.06], [38.0, 37.5], [42.0, 38.0], [44.3, 38.0], [45.8, 35.8], [47.5, 32.5], [48.6, 29.9], [47.0, 29.5], [45.0, 31.5], [42.0, 34.0], [40.5, 34.5], [38.3, 36.0]]
const BRITANNIA_43: LonLat[] = [[-3.5, 50.6], [1.8, 50.9], [1.8, 52.9], [0.3, 53.6], [-1.8, 52.6], [-2.3, 51.8], [-3.0, 51.3]]
const BRITANNIA_84: LonLat[] = [[-5.8, 49.9], [1.8, 50.9], [2.0, 53.0], [-1.0, 55.9], [-2.0, 56.5], [-2.5, 57.2], [-3.5, 56.8], [-5.0, 56.2], [-5.7, 55.3], [-5.0, 54.6], [-4.0, 53.4], [-4.8, 52.8], [-5.4, 51.7], [-4.0, 51.5]]
const BRITANNIA_117: LonLat[] = [[-5.8, 49.9], [1.8, 50.9], [2.0, 53.0], [-1.4, 55.4], [-3.2, 55.3], [-3.6, 54.6], [-4.0, 53.4], [-4.8, 52.8], [-5.4, 51.7], [-4.0, 51.5]]
const CALEDONIA: LonLat[] = [[-6.5, 56.0], [-2.0, 56.5], [-1.6, 57.7], [-3.0, 58.8], [-5.0, 58.7], [-7.5, 57.5]]
const BRITANNIA_FREE: LonLat[] = [[-5.8, 49.9], [1.8, 50.9], [2.0, 53.0], [-1.0, 55.9], [-1.6, 57.7], [-3.0, 58.8], [-5.0, 58.7], [-7.5, 57.5], [-5.7, 55.3], [-5.0, 54.6], [-4.0, 53.4], [-4.8, 52.8], [-5.4, 51.7], [-4.0, 51.5]]

const RHINE: LonLat[] = [[4.2, 51.9], [6.0, 51.85], [6.6, 51.5], [7.6, 50.4], [8.2, 49.0], [7.6, 47.6]]
const EUPHRATES: LonLat[] = [[37.9, 37.06], [38.3, 36.0], [39.0, 34.5], [40.5, 34.5]]
const RHINE_DANUBE: LonLat[] = [...RHINE, [9.0, 48.0], [12.0, 48.9], [16.4, 48.2], [18.9, 47.8], [19.0, 45.3], [20.4, 44.8], [22.4, 44.7], [25.4, 43.65], [27.0, 44.1], [28.6, 44.5], [29.7, 44.8]]
const LIMES_117: LonLat[] = [[4.2, 51.9], [6.0, 51.85], [6.6, 51.5], [7.6, 50.4], [8.6, 50.4], [9.6, 49.4], [10.5, 48.9], [12.0, 48.9], [16.4, 48.2], [18.9, 47.8], [20.4, 45.5], [21.2, 46.3], [22.0, 47.1], [23.5, 47.8], [25.5, 47.5], [26.3, 46.4], [25.0, 44.5], [27.0, 44.1], [28.6, 44.5], [29.7, 44.8]]

/** The Roman provinces of the Augustan empire, by 14 CE. */
const augustanProvinces = () => [
  zone('rome', 'occupied', 'Hispania, Gaul & the Alpine–Danube provinces', HISPANIA, GAUL, DANUBE_PROVINCES),
  zone('rome', 'occupied', 'Illyricum, Moesia, Macedonia & Achaea', ILLYRICUM, MOESIA, GREECE_MACEDONIA),
  zone('rome', 'occupied', 'Asia Minor, Syria & Judaea', ANATOLIA, SYRIA),
  zone('rome', 'occupied', 'Egypt (Augustus’ own province), Cyrene & Crete', EGYPT, ...CYRENAICA_CRETE),
  zone('rome', 'occupied', 'Africa Proconsularis', AFRICA_14),
]

export const ROME: Campaign = {
  id: 'rome',
  title: 'Rise & Peak of the Roman Empire',
  short: 'Rome',
  span: '264 BCE – 117 CE',
  sides: [
    { faction: 'rome', label: 'Rome' },
    { faction: 'carthage-parthia-gaul', label: 'Carthage, Gaul, Parthia & tribal foes' },
  ],
  palette: { rome: '#66023C', 'carthage-parthia-gaul': '#C8892B', neutral: '#8E8A7E', contested: '#B9A06A' },
  labels: { neutral: 'Independent / client', contested: 'Contested' },
  sources: 'Provinces after the Barrington Atlas of the Greek and Roman World and Talbert’s Atlas of Classical History; Julian dates; coasts from Natural Earth.',
  phases: [
    {
      phaseId: '264-bce',
      dateLabel: '264 BCE',
      isoDate: '-0263-07-01',
      precision: 'year',
      title: 'Eve of the First Punic War: the Italian Peninsula',
      badge: 'First Punic War',
      strategicSummary:
        'By 264 BCE Rome leads a confederation of allies covering Italy south of the Arno and the Rubicon. Across the Strait of Messina, Carthage, the great Phoenician sea power, holds western Sicily, Sardinia and the trading coasts of Spain and Africa. When the Mamertine mercenaries of Messana appeal for help, Rome sends an army over the strait, and the First Punic War begins. Rome, with no navy to speak of, builds fleets and wins at sea; in 241 BCE Carthage gives up Sicily.',
      commanders: [
        { faction: 'rome', names: ['Appius Claudius Caudex', 'Gaius Duilius', 'Marcus Atilius Regulus', 'Gaius Lutatius Catulus'] },
        { faction: 'carthage-parthia-gaul', names: ['Hanno the Great', 'Hamilcar Barca', 'Xanthippus (Spartan mercenary)'] },
      ],
      turningPointBattle: 'Battle of the Aegates Islands',
      focus: { center: [13.0, 39.0], zoom: 4.6 },
      zones: fc([
        zone('rome', 'core', 'Roman Italy and its allies', ROME_264),
        zone('carthage-parthia-gaul', 'core', 'Carthage and its African lands', CARTHAGE_AFRICA),
        zone('carthage-parthia-gaul', 'occupied', 'Carthaginian Sicily, Sardinia & the Spanish trading coast', WEST_SICILY, SARDINIA_CORSICA, SPAIN_PUNIC_COAST),
        zone('contested', 'contested', 'Messana & Syracuse: the spark of war', EAST_SICILY),
        zone('neutral', 'core', 'Cisalpine Gauls', CISALPINE),
      ]),
      frontlines: fc([front('Strait of Messina', [[15.55, 37.95], [15.62, 38.15], [15.68, 38.35]])]),
      campaignArrows: fc([
        arrow('amphibious', 'rome', 'Appius Claudius crosses to Messana, 264 BCE', [[15.65, 38.08], [15.6, 38.14], [15.55, 38.19]]),
        arrow('naval-blockade', 'carthage-parthia-gaul', 'Carthaginian fleet to Sicily', [[10.3, 36.85], [11.8, 37.5], [12.9, 38.0]]),
        arrow('naval-blockade', 'rome', 'Duilius’ corvus fleet at Mylae, 260 BCE', [[15.5, 38.6], [15.35, 38.4], [15.24, 38.24]]),
        arrow('amphibious', 'rome', 'Regulus invades Africa, 256 BCE', [[13.85, 37.0], [12.5, 37.0], [11.1, 36.85]]),
      ]),
      keyBattles: [
        battle('Messana', 15.55, 38.19, '264 BCE', '-0263-07-01', 'Rome answers the Mamertines’ appeal and lands at Messana: the first Roman army ever to leave Italy.', 'year'),
        battle('Battle of Mylae', 15.24, 38.22, '260 BCE', '-0259-07-01', 'Rome’s new fleet, with the boarding bridge called the corvus, grapples the Carthaginian galleys and fights them like a land battle. Duilius wins Rome’s first naval victory.', 'year'),
        battle('Battle of Cape Ecnomus', 13.85, 37.1, '256 BCE', '-0255-07-01', 'Perhaps the largest naval battle of antiquity, with some 680 warships; the Roman victory opens the way to Africa.', 'year'),
        battle('Battle of the Aegates Islands', 12.2, 37.95, '10 Mar 241 BCE', '-0240-03-10', 'Lutatius Catulus intercepts the heavily laden Carthaginian relief fleet off the Aegates. Carthage sues for peace and gives up Sicily.', 'day'),
      ],
    },
    {
      phaseId: '201-bce',
      dateLabel: '201 BCE',
      isoDate: '-0200-07-01',
      precision: 'year',
      title: 'After the Second Punic War: Hispania & the Western Mediterranean',
      badge: 'After Zama',
      strategicSummary:
        'In 218 BCE Hannibal marched from Spain over the Alps into Italy and destroyed Roman armies at the Trebia, Lake Trasimene and Cannae, but could not break Rome’s alliances. Scipio took Carthaginian Spain and carried the war to Africa, defeating Hannibal at Zama in 202 BCE. By the peace of 201 BCE Carthage gives up Spain and its fleet and becomes a tributary; Rome now rules Sicily, Sardinia, Corsica and the Spanish coast, and the western Mediterranean is a Roman sea.',
      commanders: [
        { faction: 'rome', names: ['Publius Cornelius Scipio Africanus', 'Quintus Fabius Maximus', 'Marcus Claudius Marcellus', 'Gaius Laelius'] },
        { faction: 'carthage-parthia-gaul', names: ['Hannibal Barca', 'Hasdrubal Barca', 'Mago Barca'] },
      ],
      turningPointBattle: 'Battle of Zama',
      focus: { center: [6.0, 39.5], zoom: 4.0 },
      zones: fc([
        zone('rome', 'core', 'Roman Italy', ROME_264),
        zone('rome', 'occupied', 'Provinces of Sicily and Sardinia-Corsica', SICILY, SARDINIA_CORSICA),
        zone('rome', 'occupied', 'Roman Hispania (provinces from 197 BCE)', HISPANIA_201),
        zone('rome', 'occupied', 'Numidia of Masinissa (Roman ally)', NUMIDIA),
        zone('carthage-parthia-gaul', 'core', 'Carthage, reduced to its African heartland', CARTHAGE_201),
        zone('contested', 'contested', 'Cisalpine Gaul in revolt', CISALPINE),
        zone('neutral', 'core', 'Macedon of Philip V (at war with Rome from 200 BCE)', GREECE_MACEDONIA),
      ]),
      frontlines: fc([
        front('Roman frontier in Hispania', [[0.0, 41.5], [-1.5, 40.0], [-3.5, 38.4], [-6.0, 38.0], [-7.4, 37.2]]),
        front('Po frontier: Placentia & Cremona', [[7.5, 44.6], [9.7, 45.05], [10.0, 45.1], [12.3, 44.9]]),
      ]),
      campaignArrows: fc([
        arrow('offensive', 'carthage-parthia-gaul', 'Hannibal’s march, 218–216 BCE', [[-0.98, 37.6], [0.8, 41.1], [2.8, 42.4], [4.6, 43.8], [6.5, 45.2], [7.7, 45.07], [9.6, 45.05], [12.1, 43.2], [16.13, 41.3]]),
        arrow('offensive', 'rome', 'Scipio takes New Carthage, 209 BCE', [[1.25, 41.12], [0.0, 39.5], [-0.98, 37.6]]),
        arrow('amphibious', 'rome', 'Scipio lands at Utica, 204 BCE', [[12.44, 37.8], [11.2, 37.4], [10.06, 37.06]]),
        arrow('retreat', 'carthage-parthia-gaul', 'Hannibal recalled to Africa, 203 BCE', [[17.12, 39.08], [13.5, 36.8], [10.64, 35.83]]),
      ]),
      keyBattles: [
        battle('Battle of Cannae', 16.13, 41.31, '2 Aug 216 BCE', '-0215-08-02', 'Hannibal lets his centre bend back, then closes his African infantry and cavalry around the Roman army: perhaps 50,000 Romans die in an afternoon, the model of every encirclement since.'),
        battle('Battle of Lake Trasimene', 12.1, 43.2, '21 Jun 217 BCE', '-0216-06-21', 'In morning mist on the lakeshore Hannibal ambushes the consul Flaminius’ army on the march; the consul and 15,000 men are killed.'),
        battle('Battle of Ilipa', -6.0, 37.4, '206 BCE', '-0205-07-01', 'Scipio reverses his usual deployment and destroys the last Carthaginian army in Spain.', 'year'),
        battle('Battle of Zama', 9.45, 36.3, '19 Oct 202 BCE', '-0201-10-19', 'Scipio’s maniples open lanes for Hannibal’s elephants to charge through harmlessly; Masinissa’s Numidian cavalry return to strike the Carthaginian rear. The Second Punic War is over.'),
      ],
    },
    {
      phaseId: '44-bce',
      dateLabel: '44 BCE',
      isoDate: '-0043-03-15',
      title: 'Caesar’s Conquest of Gaul & the Late Republic',
      badge: 'Gaul & the Ides of March',
      strategicSummary:
        'In eight campaigns from 58 to 51 BCE Julius Caesar conquers all of Gaul to the Rhine, crosses into Britain and Germany, and breaks the great revolt of Vercingetorix at Alesia. In the east, Crassus’ army is destroyed by the Parthians at Carrhae (53 BCE). Caesar crosses the Rubicon in 49 BCE, defeats Pompey at Pharsalus, and makes himself dictator for life, until he is stabbed to death in the Senate on the Ides of March, 44 BCE.',
      commanders: [
        { faction: 'rome', names: ['Gaius Julius Caesar', 'Titus Labienus', 'Marcus Licinius Crassus', 'Pompey the Great', 'Mark Antony'] },
        { faction: 'carthage-parthia-gaul', names: ['Vercingetorix', 'Ariovistus', 'Surena (Parthian general)', 'Orodes II of Parthia'] },
      ],
      turningPointBattle: 'Siege of Alesia',
      focus: { center: [10.0, 43.0], zoom: 3.4 },
      zones: fc([
        zone('rome', 'core', 'Italia, Sicily, Sardinia & Corsica', ITALIA, SICILY, SARDINIA_CORSICA),
        zone('rome', 'core', 'Gallia Narbonensis', NARBONENSIS),
        zone('rome', 'occupied', 'Gallia Comata, conquered by Caesar (58–50 BCE)', GAUL),
        zone('rome', 'occupied', 'Hispania', HISPANIA),
        zone('rome', 'occupied', 'Illyricum, Macedonia & Achaea', ILLYRICUM, GREECE_MACEDONIA),
        zone('rome', 'occupied', 'Asia, Bithynia, Cilicia & Syria', ASIA_44, SYRIA),
        zone('rome', 'occupied', 'Africa (Vetus & Nova), Cyrene & Crete', AFRICA_44, ...CYRENAICA_CRETE),
        zone('carthage-parthia-gaul', 'core', 'Parthian Empire (victor at Carrhae)', PARTHIA),
        zone('carthage-parthia-gaul', 'core', 'Free Germanic tribes beyond the Rhine', GERMANIA),
        zone('carthage-parthia-gaul', 'core', 'Dacian kingdom of Burebista', DACIA_BUREBISTA),
        zone('carthage-parthia-gaul', 'core', 'Unconquered Cantabri & Astures', CANTABRIA),
        zone('neutral', 'core', 'Ptolemaic Egypt (Cleopatra VII, Roman client)', EGYPT),
        zone('neutral', 'core', 'Numidia & Mauretania (client kings)', MAURETANIA),
      ]),
      frontlines: fc([front('Rhine frontier after the Gallic War', RHINE), front('Euphrates frontier with Parthia', EUPHRATES)]),
      campaignArrows: fc([
        arrow('offensive', 'rome', 'Caesar against the Helvetii & Ariovistus, 58 BCE', [[6.15, 46.2], [4.03, 46.92], [7.3, 47.9]]),
        arrow('amphibious', 'rome', 'Caesar crosses to Britain, 55 & 54 BCE', [[1.6, 50.73], [1.5, 51.0], [1.4, 51.22]]),
        arrow('retreat', 'carthage-parthia-gaul', 'Vercingetorix falls back on Alesia, 52 BCE', [[3.08, 45.78], [3.8, 46.8], [4.5, 47.54]]),
        arrow('offensive', 'rome', 'Crassus marches to Carrhae, 53 BCE', [[37.9, 37.06], [38.5, 36.95], [39.03, 36.87]]),
        arrow('offensive', 'rome', 'Caesar crosses the Rubicon, 49 BCE', [[12.4, 44.1], [12.6, 43.6], [12.5, 41.9]]),
      ]),
      keyBattles: [
        battle('Siege of Alesia', 4.5, 47.54, 'Sep 52 BCE', '-0051-09-15', 'Caesar walls in Vercingetorix’s 80,000 men and builds a second ring outward against a vast relief army. When the relief fails, Vercingetorix rides out and lays his arms at Caesar’s feet.', 'month'),
        battle('Battle of Carrhae', 39.03, 36.87, '53 BCE', '-0052-06-15', 'Surena’s horse archers, resupplied with arrows by camel train, shoot down the legions on the open plain. Crassus is killed and the legions’ eagles are carried off to Parthia.', 'month'),
        battle('Battle of Pharsalus', 22.37, 39.3, '9 Aug 48 BCE', '-0047-08-09', 'Caesar’s veterans, outnumbered two to one, defeat Pompey in Thessaly; Pompey flees to Egypt and is murdered on the beach.'),
        battle('The Ides of March', 12.4747, 41.8955, '15 Mar 44 BCE', '-0043-03-15', 'In the Curia of Pompey’s Theatre some sixty senators led by Brutus and Cassius stab Caesar 23 times. The Republic does not survive him.'),
      ],
    },
    {
      phaseId: '14-ce',
      dateLabel: '14 CE',
      isoDate: '0014-08-19',
      title: 'Death of Augustus: Rhine, Danube & Egypt Secured',
      badge: 'Death of Augustus',
      strategicSummary:
        'Octavian defeats Antony and Cleopatra at Actium in 31 BCE, annexes Egypt, and rules as Augustus, the first emperor. His generals complete the conquest of Spain and push the frontier to the Danube, but in 9 CE three legions under Varus are annihilated in the Teutoburg Forest, and Rome falls back to the Rhine. When Augustus dies at Nola on 19 August 14 CE he advises his heir Tiberius to keep the empire within its limits: the Rhine, the Danube, the Euphrates and the desert.',
      commanders: [
        { faction: 'rome', names: ['Augustus', 'Marcus Agrippa', 'Tiberius', 'Drusus the Elder', 'Publius Quinctilius Varus'] },
        { faction: 'carthage-parthia-gaul', names: ['Arminius', 'Maroboduus', 'Phraates IV of Parthia', 'Mark Antony & Cleopatra VII (Actium)'] },
      ],
      turningPointBattle: 'Battle of the Teutoburg Forest',
      focus: { center: [16.0, 44.0], zoom: 3.0 },
      zones: fc([
        zone('rome', 'core', 'Italia, Sicily, Sardinia & Corsica', ITALIA, SICILY, SARDINIA_CORSICA),
        ...augustanProvinces(),
        zone('neutral', 'core', 'Client kingdoms: Thrace & Mauretania', THRACE, MAURETANIA),
        zone('carthage-parthia-gaul', 'core', 'Free Germania (after the Teutoburg Forest)', GERMANIA),
        zone('carthage-parthia-gaul', 'core', 'Parthian Empire', PARTHIA),
        zone('carthage-parthia-gaul', 'core', 'Dacians', DACIA_FREE),
        zone('neutral', 'core', 'Britain: independent tribes', BRITANNIA_FREE),
      ]),
      frontlines: fc([front('Rhine–Danube frontier', RHINE_DANUBE), front('Euphrates frontier', EUPHRATES)]),
      campaignArrows: fc([
        arrow('naval-blockade', 'rome', 'Agrippa blockades Antony at Actium, 31 BCE', [[19.9, 39.6], [20.5, 39.1], [20.73, 38.95]]),
        arrow('offensive', 'rome', 'Annexation of Egypt, 30 BCE', [[25.0, 31.6], [27.5, 31.2], [29.92, 31.2]]),
        arrow('offensive', 'rome', 'Drusus reaches the Elbe, 9 BCE', [[6.45, 51.65], [9.0, 51.8], [11.6, 52.1]]),
        arrow('retreat', 'rome', 'Varus’ legions destroyed in the Teutoburg Forest, 9 CE', [[8.92, 52.29], [8.5, 52.36], [8.13, 52.41]]),
        arrow('offensive', 'rome', 'Tiberius crushes the Great Illyrian Revolt, 6–9 CE', [[13.0, 45.8], [16.0, 45.3], [18.0, 44.5]]),
      ]),
      keyBattles: [
        battle('Battle of Actium', 20.73, 38.95, '2 Sep 31 BCE', '-0030-09-02', 'Agrippa’s lighter ships pin Antony’s fleet at the mouth of the Ambracian Gulf. Cleopatra’s squadron breaks out and sails for Egypt, and Antony follows her.'),
        battle('Fall of Alexandria', 29.92, 31.2, '1 Aug 30 BCE', '-0029-08-01', 'Octavian enters Alexandria; Antony and then Cleopatra take their own lives, and Egypt becomes the personal domain of the emperor.'),
        battle('Battle of the Teutoburg Forest', 8.13, 52.41, 'Sep 9 CE', '0009-09-15', 'Led into a trap by Arminius, a Roman citizen and trusted officer, Legions XVII, XVIII and XIX are destroyed over three days in rain-soaked forest near Kalkriese. “Quinctilius Varus, give me back my legions!”', 'month'),
        battle('Death of Augustus', 14.53, 40.93, '19 Aug 14 CE', '0014-08-19', 'Augustus dies at Nola, in the room where his father had died, after 41 years as sole ruler. The month of August bears his name.'),
      ],
    },
    {
      phaseId: '43-84-ce',
      dateLabel: '43–84 CE',
      isoDate: '0043-07-01',
      precision: 'year',
      title: 'The Claudian & Agricolan Conquest of Britannia',
      badge: 'Conquest of Britannia',
      strategicSummary:
        'In 43 CE Claudius sends four legions under Aulus Plautius across the Channel. They force the Medway, take Camulodunum, and push west and north; Caratacus resists for eight years. In 60–61 CE Boudica of the Iceni burns Camulodunum, Londinium and Verulamium before her army is destroyed. Under the governor Agricola (77–84 CE) Rome conquers northern Britain, wins at Mons Graupius, and its fleet sails round the north of Scotland. Mauretania and Thrace have become provinces.',
      commanders: [
        { faction: 'rome', names: ['Claudius', 'Aulus Plautius', 'Vespasian', 'Gaius Suetonius Paulinus', 'Gnaeus Julius Agricola'] },
        { faction: 'carthage-parthia-gaul', names: ['Caratacus', 'Boudica', 'Calgacus'] },
      ],
      turningPointBattle: 'Battle of Mons Graupius',
      focus: { center: [-2.5, 54.0], zoom: 4.6 },
      zones: fc([
        zone('rome', 'core', 'Italia, Sicily, Sardinia & Corsica', ITALIA, SICILY, SARDINIA_CORSICA),
        ...augustanProvinces(),
        zone('rome', 'occupied', 'Mauretania (40 CE) & Thrace (46 CE)', MAURETANIA, THRACE),
        zone('rome', 'occupied', 'Britannia under Agricola, 84 CE', BRITANNIA_84),
        zone('rome', 'core', 'The Claudian conquest, 43–47 CE', BRITANNIA_43),
        zone('carthage-parthia-gaul', 'core', 'Caledonian tribes', CALEDONIA),
        zone('carthage-parthia-gaul', 'core', 'Free Germania', GERMANIA),
        zone('carthage-parthia-gaul', 'core', 'Parthian Empire', PARTHIA),
        zone('carthage-parthia-gaul', 'core', 'Dacians', DACIA_FREE),
      ]),
      frontlines: fc([
        front('Forth–Clyde forts, 80 CE', [[-4.6, 55.95], [-3.7, 56.0], [-3.2, 56.05]]),
        front('Gask Ridge & Inchtuthil, 83–84 CE', [[-4.0, 56.2], [-3.6, 56.35], [-3.43, 56.54], [-2.9, 56.8]]),
      ]),
      campaignArrows: fc([
        arrow('amphibious', 'rome', 'Aulus Plautius lands at Richborough, 43 CE', [[1.6, 50.73], [1.55, 51.05], [1.33, 51.29]]),
        arrow('offensive', 'rome', 'Across the Medway to Camulodunum', [[1.33, 51.29], [0.5, 51.35], [0.9, 51.89]]),
        arrow('offensive', 'rome', 'Vespasian and Legio II Augusta conquer the south-west', [[-0.78, 50.84], [-2.47, 50.69], [-3.53, 50.72]]),
        arrow('offensive', 'carthage-parthia-gaul', 'Boudica’s revolt, 60–61 CE', [[1.0, 52.6], [0.9, 51.89], [-0.1, 51.51], [-0.34, 51.75]]),
        arrow('offensive', 'rome', 'Agricola marches north', [[-1.08, 53.96], [-2.0, 55.0], [-3.2, 56.05], [-3.43, 56.54], [-2.55, 57.28]]),
        arrow('naval-blockade', 'rome', 'Agricola’s fleet rounds the north of Britain', [[-2.0, 57.5], [-2.5, 58.9], [-5.0, 58.8]]),
      ]),
      keyBattles: [
        battle('Battle of the Medway', 0.5, 51.36, '43 CE', '0043-07-01', 'Batavian auxiliaries swim the river in full armour to attack the British chariot horses; after two days of fighting the legions force the crossing.', 'year'),
        battle('Anglesey (Mona)', -4.3, 53.25, '60 CE', '0060-07-01', 'Suetonius Paulinus storms the druids’ sacred island, facing, Tacitus wrote, black-robed women with torches. Word of Boudica’s rising reaches him there.', 'year'),
        battle('Battle of Watling Street', -1.53, 52.57, '61 CE', '0061-07-01', 'Paulinus’ 10,000 men, drawn up in a defile, destroy Boudica’s much larger host. The queen dies soon after, by poison or illness.', 'year'),
        battle('Battle of Mons Graupius', -2.55, 57.28, '83 CE', '0083-07-01', 'Agricola’s auxiliaries rout 30,000 Caledonians under Calgacus, to whom Tacitus gives the line: “They make a desert and call it peace.” The site is still debated.', 'year'),
      ],
    },
    {
      phaseId: '117-ce',
      dateLabel: '117 CE',
      isoDate: '0117-08-08',
      title: 'Trajan’s Maximum Imperial Extent: Dacia, Mesopotamia & Mare Nostrum',
      badge: 'Trajan’s maximum extent',
      strategicSummary:
        'Trajan, the first emperor born outside Italy, conquers Dacia in two wars (101–106 CE), bringing its gold mines into the empire; Arabia Petraea is annexed in 106. In 114–116 he takes Armenia and all of Mesopotamia, captures the Parthian capital Ctesiphon, and reaches the Persian Gulf. Rome rules every shore of the Mediterranean, Mare Nostrum, and some 5 million square kilometres. But the new eastern provinces revolt, and when Trajan dies in Cilicia in August 117, Hadrian gives Mesopotamia up.',
      commanders: [
        { faction: 'rome', names: ['Trajan', 'Lusius Quietus', 'Hadrian', 'Lucius Licinius Sura'] },
        { faction: 'carthage-parthia-gaul', names: ['Decebalus of Dacia', 'Osroes I of Parthia', 'Sanatruces'] },
      ],
      turningPointBattle: 'Capture of Ctesiphon',
      focus: { center: [22.0, 40.0], zoom: 2.6 },
      zones: fc([
        zone('rome', 'core', 'Italia, Sicily, Sardinia & Corsica', ITALIA, SICILY, SARDINIA_CORSICA),
        zone('rome', 'occupied', 'Hispania, Gaul, the Agri Decumates & Britannia', HISPANIA, GAUL, AGRI_DECUMATES, BRITANNIA_117),
        zone('rome', 'occupied', 'The Danube provinces, Thrace, Macedonia & Achaea', DANUBE_PROVINCES, ILLYRICUM, MOESIA, THRACE, GREECE_MACEDONIA),
        zone('rome', 'occupied', 'Dacia (106 CE)', DACIA_PROVINCE),
        zone('rome', 'occupied', 'Asia Minor, Syria, Judaea & Arabia Petraea', ANATOLIA, SYRIA, ARABIA_PETRAEA),
        zone('rome', 'occupied', 'Egypt, Cyrene, Crete & Roman North Africa', EGYPT, ...CYRENAICA_CRETE, AFRICA_117),
        zone('rome', 'contested', 'Armenia & Mesopotamia (116 CE; given up 117)', ARMENIA, MESOPOTAMIA),
        zone('carthage-parthia-gaul', 'core', 'Parthian Empire', PARTHIA_117),
        zone('carthage-parthia-gaul', 'core', 'Free Germania', GERMANIA_117),
        zone('carthage-parthia-gaul', 'core', 'Caledonian tribes', CALEDONIA),
      ]),
      frontlines: fc([front('The imperial frontier (limes)', LIMES_117), front('Trajan’s Tigris frontier, 116 CE', [[46.5, 41.0], [46.5, 39.0], [44.3, 38.0], [45.8, 35.8], [47.5, 32.5], [48.6, 29.9]])]),
      campaignArrows: fc([
        arrow('offensive', 'rome', 'Trajan’s Dacian Wars, 101–106 CE', [[21.2, 44.73], [22.66, 44.62], [23.0, 45.3], [23.31, 45.62]]),
        arrow('offensive', 'rome', 'Into Armenia, 114 CE', [[39.66, 40.03], [41.5, 39.9], [44.55, 39.95]]),
        arrow('offensive', 'rome', 'Down the Tigris to Ctesiphon and the Persian Gulf, 116 CE', [[38.0, 37.0], [41.2, 37.1], [43.1, 36.3], [44.58, 33.09], [47.8, 30.5]]),
        arrow('naval-blockade', 'rome', 'The Alexandrian grain fleet: Mare Nostrum secured', [[29.9, 31.2], [25.0, 33.5], [15.5, 37.0], [12.3, 41.75]]),
        arrow('retreat', 'rome', 'Withdrawal as Mesopotamia revolts, 117 CE', [[44.5, 33.3], [42.0, 35.0], [38.5, 36.5]]),
      ]),
      keyBattles: [
        battle('Second Battle of Tapae', 22.4, 45.5, '101 CE', '0101-07-01', 'At the Iron Gates of Transylvania Trajan’s legions win a bloody victory over Decebalus; the wounded, says Cassius Dio, were bandaged with strips of the emperor’s own clothes.', 'year'),
        battle('Fall of Sarmizegetusa Regia', 23.31, 45.62, '106 CE', '0106-07-01', 'The Dacian capital in the Orăștie Mountains is taken and Decebalus kills himself rather than be captured. Trajan’s Column in Rome tells the story in a spiral of 155 scenes.', 'year'),
        battle('Capture of Ctesiphon', 44.58, 33.09, '116 CE', '0116-07-01', 'Trajan takes the Parthian winter capital and its golden throne, then sails down the Tigris to the Persian Gulf, wishing he were young enough to follow Alexander to India.', 'year'),
        battle('Death of Trajan at Selinus', 32.27, 36.27, '8 Aug 117 CE', '0117-08-08', 'Sailing home after failing to take Hatra, Trajan suffers a stroke and dies at Selinus in Cilicia. The empire has reached its greatest extent.'),
      ],
    },
  ],
}
