/**
 * A curated physiographic lookup: the great mountain ranges, rifts, ocean
 * ridges and trenches, and some famous marginal seas, so a tap near any of
 * them names the feature and gives its height or depth, on the device and
 * without a network call. It sits beside the OpenStreetMap (Overpass) search,
 * which finds smaller named features but can be slow or busy.
 *
 * Long, narrow features are drawn as a spine ([lon, lat] polylines) with a
 * half-width: a point within that distance of the spine is "in" the feature.
 * Seas are coarse outline polygons, matched only at sea. Outlines are
 * generalised, so a tap near an edge may fall either side; distances to a
 * spine are to its nearest point.
 */

export type PhysioKind =
  | 'Mountain range'
  | 'Highlands'
  | 'Plateau'
  | 'Island arc'
  | 'Rift valley'
  | 'Mid-ocean ridge'
  | 'Ocean trench'
  | 'Continental shelf / bank'
  | 'Marginal sea'
  | 'Bay'

import { MORE_PHYSIOGRAPHY } from './physiographyMore'

export interface PhysioFeature {
  id: string
  name: string
  kind: PhysioKind
  /** Height or depth, and one fact worth knowing. */
  context: string
  /** Spines ([lon, lat]) and their half-width in km; or an outline ring. */
  spines?: [number, number][][]
  halfWidthKm?: number
  ring?: [number, number][]
  /** Match only at sea (seas and bays), or only on land. */
  at?: 'sea' | 'land'
}

export const PHYSIOGRAPHY: PhysioFeature[] = [
  {
    id: 'andes',
    name: 'Andes',
    kind: 'Mountain range',
    context: 'About 7,000 km long, the longest mountain range on land. Highest: Aconcagua, 6,961 m.',
    halfWidthKm: 250,
    spines: [
      [
        [-71.1, 8.6], [-73.5, 5.5], [-76.5, 2.0], [-78.4, -0.5], [-79.0, -3.5], [-77.5, -9.0], [-75.5, -12.5], [-71.0, -15.5], [-68.5, -18.5],
        [-68.0, -23.0], [-69.5, -28.0], [-70.0, -32.6], [-70.5, -37.0], [-71.5, -41.5], [-72.8, -46.5], [-73.2, -50.5], [-72.0, -54.5],
      ],
    ],
  },
  {
    id: 'himalaya',
    name: 'Himalayas',
    kind: 'Mountain range',
    context: 'The highest range on Earth, still rising as India presses into Asia. Highest: Mount Everest (Chomolungma, Sagarmatha), 8,849 m.',
    halfWidthKm: 150,
    spines: [[[74.6, 35.2], [77.0, 33.5], [79.5, 31.0], [81.5, 30.0], [84.0, 28.5], [86.9, 27.99], [89.0, 27.8], [92.0, 27.8], [95.06, 29.63]]],
  },
  {
    id: 'rockies',
    name: 'Rocky Mountains',
    kind: 'Mountain range',
    context: 'Some 4,800 km from British Columbia to New Mexico, carrying the Continental Divide of North America. Highest: Mount Elbert, Colorado, 4,401 m.',
    halfWidthKm: 220,
    spines: [[[-124.0, 59.5], [-120.0, 55.0], [-117.5, 52.0], [-115.0, 49.5], [-113.5, 47.0], [-111.0, 45.0], [-109.5, 43.0], [-106.5, 40.0], [-106.0, 37.5], [-105.5, 35.5]]],
  },
  {
    id: 'alps',
    name: 'Alps',
    kind: 'Mountain range',
    context: 'An arc of about 1,200 km across eight countries. Highest: Mont Blanc, about 4,806 m.',
    halfWidthKm: 90,
    spines: [[[5.8, 44.0], [6.9, 45.8], [8.0, 46.4], [10.0, 46.5], [12.0, 47.0], [14.5, 47.3], [16.0, 47.6]]],
  },
  {
    id: 'urals',
    name: 'Ural Mountains',
    kind: 'Mountain range',
    context: 'The conventional boundary between Europe and Asia, worn low with age. Highest: Mount Narodnaya, 1,895 m.',
    halfWidthKm: 120,
    spines: [[[59.0, 51.5], [59.0, 55.0], [59.3, 58.0], [59.5, 61.0], [60.0, 63.5], [63.5, 66.5], [66.0, 68.5]]],
  },
  {
    id: 'atlas',
    name: 'Atlas Mountains',
    kind: 'Mountain range',
    context: 'About 2,500 km across Morocco, Algeria and Tunisia, between the Mediterranean and the Sahara. Highest: Toubkal, 4,167 m.',
    halfWidthKm: 130,
    spines: [[[-9.6, 30.5], [-7.0, 31.2], [-5.0, 32.5], [-2.0, 34.0], [1.0, 35.0], [4.0, 35.5], [7.0, 35.5], [10.0, 36.0]]],
  },
  {
    id: 'appalachians',
    name: 'Appalachian Mountains',
    kind: 'Mountain range',
    context: 'Among the oldest mountains on Earth, raised when Pangaea came together. Highest: Mount Mitchell, North Carolina, 2,037 m.',
    halfWidthKm: 150,
    spines: [[[-87.0, 33.5], [-84.0, 35.5], [-81.5, 37.0], [-79.5, 38.5], [-77.5, 40.5], [-75.0, 41.8], [-73.5, 43.5], [-71.5, 44.3], [-69.0, 45.5], [-66.0, 47.5], [-65.0, 48.8]]],
  },
  {
    id: 'scottish-highlands',
    name: 'Scottish Highlands',
    kind: 'Highlands',
    context: 'Everything north-west of the Highland Boundary Fault. Highest: Ben Nevis, 1,345 m, the highest point in the British Isles.',
    at: 'land',
    ring: [[-4.8, 56.0], [-2.2, 56.95], [-1.75, 57.6], [-3.8, 57.75], [-3.0, 58.7], [-5.0, 58.65], [-6.3, 57.6], [-5.9, 56.6], [-5.6, 56.0], [-4.8, 56.0]],
  },
  {
    id: 'great-rift',
    name: 'Great Rift Valley',
    kind: 'Rift valley',
    context: 'Where Africa is slowly splitting apart, from the Red Sea to Mozambique. Lowest point: Lake Assal, Djibouti, 155 m below sea level; Lake Tanganyika in the western branch is 1,470 m deep.',
    halfWidthKm: 110,
    spines: [
      [[42.5, 11.6], [41.5, 11.5], [39.5, 9.0], [38.5, 7.0], [37.0, 4.0], [36.0, 2.0], [36.1, -0.5], [36.0, -3.5], [35.5, -6.5]],
      [[30.5, 2.0], [29.5, -1.5], [29.2, -4.0], [30.5, -7.5], [32.0, -9.5], [34.5, -11.5], [35.0, -14.5]],
    ],
  },
  {
    id: 'mid-atlantic-ridge',
    name: 'Mid-Atlantic Ridge',
    kind: 'Mid-ocean ridge',
    context: 'The longest mountain range on Earth, mostly 2,000–3,000 m under the sea; the sea floor spreads apart along it by 2–5 cm a year. It breaks the surface in Iceland, the Azores, Ascension and Tristan da Cunha.',
    halfWidthKm: 250,
    spines: [
      [
        [-16.5, 72.0], [-18.0, 66.5], [-23.0, 63.5], [-30.0, 58.0], [-34.5, 53.0], [-29.0, 47.0], [-28.0, 40.0], [-38.0, 35.0], [-42.0, 30.0], [-45.0, 24.0],
        [-46.0, 15.0], [-37.0, 7.5], [-30.0, 4.0], [-14.0, -1.0], [-13.5, -8.5], [-13.0, -20.0], [-12.5, -30.0], [-12.0, -37.0], [-9.0, -45.0], [-3.0, -52.0],
      ],
    ],
  },
  {
    id: 'mariana-trench',
    name: 'Mariana Trench',
    kind: 'Ocean trench',
    context: 'Where the Pacific plate dives beneath the Philippine Sea plate. Deepest known point: the Challenger Deep, about 10,935 m below sea level.',
    halfWidthKm: 90,
    at: 'sea',
    spines: [[[146.0, 20.5], [147.5, 17.5], [147.5, 14.5], [146.0, 12.0], [143.5, 11.2], [142.59, 11.37], [141.5, 11.0], [139.5, 11.5]]],
  },
  {
    id: 'bay-of-bengal',
    name: 'Bay of Bengal',
    kind: 'Bay',
    context: 'The largest bay in the world, over 4,500 m deep in the south. The Ganges and Brahmaputra build the Bengal Fan on its floor, the largest submarine fan on Earth.',
    at: 'sea',
    ring: [[80.6, 5.9], [82.0, 7.5], [81.0, 9.0], [80.2, 13.0], [82.5, 17.0], [86.5, 20.0], [88.5, 21.8], [91.0, 22.5], [92.3, 20.7], [94.2, 16.0], [92.8, 10.5], [93.5, 7.5], [95.3, 5.6], [80.6, 5.9]],
  },
  {
    id: 'sargasso-sea',
    name: 'Sargasso Sea',
    kind: 'Marginal sea',
    context: 'The only sea with no coast, bounded by the currents of the North Atlantic Gyre and named for its floating Sargassum weed. European and American eels spawn here; depths reach 1,500–7,000 m.',
    at: 'sea',
    ring: [[-70.0, 25.0], [-70.0, 35.0], [-40.0, 35.0], [-35.0, 30.0], [-40.0, 22.0], [-60.0, 20.0], [-70.0, 25.0]],
  },
  {
    id: 'coral-sea',
    name: 'Coral Sea',
    kind: 'Marginal sea',
    context: 'Home of the Great Barrier Reef, with depths to about 9,140 m in the New Hebrides Trench. Scene of the Battle of the Coral Sea in May 1942, the first fought between aircraft carriers.',
    at: 'sea',
    ring: [[145.0, -10.5], [150.5, -10.5], [155.0, -10.0], [162.0, -11.0], [166.5, -15.0], [167.0, -20.0], [160.0, -24.0], [153.5, -24.5], [150.0, -22.0], [146.0, -18.5], [145.4, -15.0], [143.5, -11.0], [145.0, -10.5]],
  },
  // The wider set: 75 more ranges, plateaus, arcs, trenches, ridges, shelves and rifts.
  ...MORE_PHYSIOGRAPHY,
]

export interface PhysioHit {
  feature: PhysioFeature
  /** 0 inside an outline; otherwise nautical miles to the nearest point of the spine. */
  distanceNm: number
  /** True bearing to that point (undefined when the point is on the spine or inside). */
  bearing?: number
}

const KM_PER_DEG = 111.32
const NM_PER_KM = 1 / 1.852

function inRing(lon: number, lat: number, ring: [number, number][]): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Nearest point of a polyline to (lat, lon), in a local flat projection (fine at these scales). */
function nearestOnSpine(lat: number, lon: number, spine: [number, number][]): { km: number; x: number; y: number } {
  const k = Math.cos((lat * Math.PI) / 180)
  const toXY = ([lo, la]: [number, number]) => {
    let d = lo - lon
    if (d > 180) d -= 360
    if (d < -180) d += 360
    return [d * k * KM_PER_DEG, (la - lat) * KM_PER_DEG]
  }
  let best = { km: Infinity, x: 0, y: 0 }
  for (let i = 0; i < spine.length - 1; i++) {
    const [ax, ay] = toXY(spine[i])
    const b = toXY(spine[i + 1])
    let bx = b[0]
    const by = b[1]
    // Keep the leg short: a leg whose ends fall either side of the far meridian
    // (180° from the point) must not be drawn back across the near one.
    const span = 360 * k * KM_PER_DEG
    if (bx - ax > span / 2) bx -= span
    else if (ax - bx > span / 2) bx += span
    const dx = bx - ax
    const dy = by - ay
    const len2 = dx * dx + dy * dy
    const t = len2 ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2)) : 0
    const x = ax + t * dx
    const y = ay + t * dy
    const km = Math.hypot(x, y)
    if (km < best.km) best = { km, x, y }
  }
  return best
}

/** The curated features at or near a point: within a spine's half-width, or inside an outline. */
export function physiographyAt(lat: number, lon: number, atSea: boolean): PhysioHit[] {
  const out: PhysioHit[] = []
  for (const f of PHYSIOGRAPHY) {
    if (f.at === 'sea' && !atSea) continue
    if (f.at === 'land' && atSea) continue
    if (f.ring) {
      if (inRing(lon, lat, f.ring)) out.push({ feature: f, distanceNm: 0 })
      continue
    }
    let best: { km: number; x: number; y: number } | null = null
    for (const s of f.spines ?? []) {
      const n = nearestOnSpine(lat, lon, s)
      if (!best || n.km < best.km) best = n
    }
    if (!best || best.km > (f.halfWidthKm ?? 100)) continue
    const nm = best.km * NM_PER_KM
    const bearing = nm < 5 ? undefined : ((Math.atan2(best.x, best.y) * 180) / Math.PI + 360) % 360
    out.push({ feature: f, distanceNm: nm, bearing })
  }
  return out.sort((a, b) => a.distanceNm - b.distanceNm)
}

export interface PhysioNear {
  feature: PhysioFeature
  /** Nautical miles to the feature's nearest edge: 0 when the point is in it. */
  edgeNm: number
  /** True bearing toward it (undefined when the point is in it or within 5 nm). */
  bearing?: number
}

/**
 * Every curated feature whose nearest edge lies within `radiusNm` of a point,
 * nearest first. Pass `atSea` to drop sea outlines under a land tap and the reverse. Instant and on the device: no network.
 */
export function physiographyNear(lat: number, lon: number, radiusNm: number, atSea?: boolean): PhysioNear[] {
  const out: PhysioNear[] = []
  for (const f of PHYSIOGRAPHY) {
    const lines = f.ring ? [f.ring] : (f.spines ?? [])
    let best: { km: number; x: number; y: number } | null = null
    for (const s of lines) {
      const n = nearestOnSpine(lat, lon, s)
      if (!best || n.km < best.km) best = n
    }
    if (!best) continue
    const inside = f.ring ? inRing(lon, lat, f.ring) : best.km <= (f.halfWidthKm ?? 100)
    const edgeKm = inside ? 0 : f.ring ? best.km : best.km - (f.halfWidthKm ?? 100)
    const edgeNm = edgeKm * NM_PER_KM
    if (edgeNm > radiusNm) continue
    // Coarse outlines: a sea is not "here" on land, nor a range "here" at sea.
    if (edgeNm === 0 && atSea !== undefined && ((f.at === 'sea' && !atSea) || (f.at === 'land' && atSea))) continue
    const bearing = edgeNm < 5 ? undefined : ((Math.atan2(best.x, best.y) * 180) / Math.PI + 360) % 360
    out.push({ feature: f, edgeNm, bearing })
  }
  return out.sort((a, b) => a.edgeNm - b.edgeNm)
}
