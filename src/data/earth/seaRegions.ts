/**
 * Named waters for the place card when a tap lands at sea, where no geocoder
 * has an address. Each region is one or more rough boxes [west, south, east,
 * north] in degrees (west > east crosses the antimeridian); the smallest box
 * that holds the point wins, so straits and gulfs come before their seas.
 * Boxes overlap land, which is fine: they are only consulted for points that
 * are not on land. Boundaries are approximate, not the IHO limits.
 */

export type SeaKind = 'ocean' | 'sea' | 'strait' | 'gulf' | 'bay' | 'channel'

export interface SeaRegion {
  name: string
  kind: SeaKind
  boxes: [number, number, number, number][]
  /** An enclosed sea (Mediterranean, Baltic, Black, Caspian…): no ocean is named with it. */
  enclosed?: boolean
  /** Legally a lake (the Caspian): no territorial sea, exclusive economic zone or high seas. */
  lake?: boolean
}

export const SEA_REGIONS: SeaRegion[] = [
  // Straits and channels
  { name: 'Strait of Gibraltar', kind: 'strait', boxes: [[-6.1, 35.8, -5.3, 36.2]] },
  { name: 'Strait of Dover', kind: 'strait', boxes: [[1.2, 50.8, 2.0, 51.2]] },
  { name: 'Strait of Hormuz', kind: 'strait', boxes: [[55.8, 25.8, 57.0, 27.0]] },
  { name: 'Bab-el-Mandeb', kind: 'strait', boxes: [[43.0, 12.4, 43.6, 13.0]] },
  { name: 'Strait of Malacca', kind: 'strait', boxes: [[95.5, 1.0, 103.5, 6.0]] },
  { name: 'Torres Strait', kind: 'strait', boxes: [[141.5, -10.8, 143.5, -9.2]] },
  { name: 'Cook Strait', kind: 'strait', boxes: [[174.0, -41.6, 175.0, -40.8]] },
  { name: 'Bass Strait', kind: 'strait', boxes: [[143.5, -41.0, 149.0, -38.5]] },
  { name: 'Straits of Florida', kind: 'strait', boxes: [[-83.0, 22.8, -79.5, 25.0]] },
  { name: 'Drake Passage', kind: 'strait', boxes: [[-70, -62, -55, -56]] },
  { name: 'English Channel', kind: 'channel', boxes: [[-5.8, 48.6, 1.6, 51.0]] },
  { name: 'Mozambique Channel', kind: 'channel', boxes: [[34, -26, 45, -10.5]] },
  // North Atlantic and its seas
  { name: 'Irish Sea', kind: 'sea', boxes: [[-6.4, 52.0, -2.9, 55.0]] },
  { name: 'Celtic Sea', kind: 'sea', boxes: [[-10.5, 48.5, -5.0, 52.0]] },
  { name: 'Bay of Biscay', kind: 'bay', boxes: [[-10.0, 43.3, -1.2, 48.0]] },
  { name: 'North Sea', kind: 'sea', boxes: [[-4.0, 51.0, 9.0, 61.0]] },
  { name: 'Norwegian Sea', kind: 'sea', boxes: [[-8, 61.5, 16, 72]] },
  { name: 'Greenland Sea', kind: 'sea', boxes: [[-20, 72, 15, 80]] },
  { name: 'Barents Sea', kind: 'sea', boxes: [[16, 68, 60, 80]] },
  { name: 'Labrador Sea', kind: 'sea', boxes: [[-63, 53, -44, 63]] },
  { name: 'Baffin Bay', kind: 'bay', boxes: [[-80, 67, -52, 78]] },
  { name: 'Hudson Bay', kind: 'bay', boxes: [[-95, 51, -76, 64]], enclosed: true },
  { name: 'Gulf of St. Lawrence', kind: 'gulf', boxes: [[-66.5, 45.5, -58.5, 51.5]] },
  { name: 'Gulf of Maine', kind: 'gulf', boxes: [[-71, 42, -65.5, 45]] },
  { name: 'Chesapeake Bay', kind: 'bay', boxes: [[-77.4, 36.9, -75.9, 39.6]] },
  { name: 'Delaware Bay', kind: 'bay', boxes: [[-75.6, 38.8, -74.8, 39.5]] },
  { name: 'Sargasso Sea', kind: 'sea', boxes: [[-70, 22, -40, 35]] },
  { name: 'Gulf of Mexico', kind: 'gulf', boxes: [[-98, 23, -81, 30.5], [-97.5, 18, -89.5, 23]] },
  { name: 'Caribbean Sea', kind: 'sea', boxes: [[-88, 9, -74, 21.5], [-74, 9, -61, 18.2]] },
  // Baltic
  { name: 'Gulf of Bothnia', kind: 'gulf', boxes: [[17.0, 60.0, 25.8, 66.0]], enclosed: true },
  { name: 'Gulf of Finland', kind: 'gulf', boxes: [[21.5, 59.0, 30.5, 61.0]], enclosed: true },
  { name: 'Baltic Sea', kind: 'sea', boxes: [[9.5, 53.5, 30.5, 66.0]], enclosed: true },
  // Mediterranean and Black Sea
  { name: 'Alboran Sea', kind: 'sea', boxes: [[-5.4, 35.1, -1.5, 37]], enclosed: true },
  { name: 'Balearic Sea', kind: 'sea', boxes: [[0, 38.5, 4.5, 42.2]], enclosed: true },
  { name: 'Ligurian Sea', kind: 'sea', boxes: [[7.5, 42.8, 10.5, 44.5]], enclosed: true },
  { name: 'Tyrrhenian Sea', kind: 'sea', boxes: [[9.5, 37.8, 16.2, 44.2]], enclosed: true },
  { name: 'Adriatic Sea', kind: 'sea', boxes: [[12, 39.8, 20, 46]], enclosed: true },
  { name: 'Ionian Sea', kind: 'sea', boxes: [[15.5, 35, 23, 40.3]], enclosed: true },
  { name: 'Aegean Sea', kind: 'sea', boxes: [[22.5, 35, 28.5, 41]], enclosed: true },
  { name: 'Levantine Sea', kind: 'sea', boxes: [[28, 31, 36.5, 37]], enclosed: true },
  // Two boxes, so the Suez Canal and the head of the Gulf of Suez (south of 31°N, east of 32.2°E) are not called the Mediterranean.
  { name: 'Mediterranean Sea', kind: 'sea', boxes: [[-5.6, 30, 32.2, 46], [32.2, 31, 36.5, 46]], enclosed: true },
  { name: 'Sea of Azov', kind: 'sea', boxes: [[34.8, 45.2, 39.5, 47.3]], enclosed: true },
  { name: 'Black Sea', kind: 'sea', boxes: [[27.3, 40.8, 41.8, 46.8]], enclosed: true },
  { name: 'Caspian Sea', kind: 'sea', boxes: [[46.5, 36.5, 54.8, 47.2]], enclosed: true, lake: true },
  // Indian Ocean
  { name: 'Red Sea', kind: 'sea', boxes: [[32, 12.5, 43.5, 30]], enclosed: true },
  { name: 'Persian Gulf', kind: 'gulf', boxes: [[47.5, 23.5, 56.6, 30.5]], enclosed: true },
  { name: 'Gulf of Aden', kind: 'gulf', boxes: [[43, 10.5, 51.5, 15.5]] },
  { name: 'Gulf of Oman', kind: 'gulf', boxes: [[56.5, 22, 61.5, 26.5]] },
  { name: 'Arabian Sea', kind: 'sea', boxes: [[52, 8, 74, 25.5]] },
  { name: 'Laccadive Sea', kind: 'sea', boxes: [[71, 6, 79.5, 14]] },
  { name: 'Bay of Bengal', kind: 'bay', boxes: [[80, 5, 95, 23]] },
  { name: 'Andaman Sea', kind: 'sea', boxes: [[92.5, 5, 99, 17]] },
  { name: 'Timor Sea', kind: 'sea', boxes: [[122, -15, 132, -8.5]] },
  { name: 'Great Australian Bight', kind: 'bay', boxes: [[124, -38, 141, -31.5]] },
  // Western Pacific
  { name: 'Gulf of Thailand', kind: 'gulf', boxes: [[99, 6, 105, 13.8]] },
  // North of Java: its southern edge follows Java's north coast (about 7°S), not the Indian Ocean shore.
  { name: 'Java Sea', kind: 'sea', boxes: [[105.5, -7.2, 119, -3]] },
  { name: 'Sulu Sea', kind: 'sea', boxes: [[117, 6, 123, 12]] },
  { name: 'Celebes Sea', kind: 'sea', boxes: [[118, 1, 126, 7]] },
  { name: 'South China Sea', kind: 'sea', boxes: [[102, 0, 121, 23]] },
  { name: 'East China Sea', kind: 'sea', boxes: [[119, 24, 131, 33.5]] },
  { name: 'Yellow Sea', kind: 'sea', boxes: [[117.5, 33.5, 126.8, 41]] },
  { name: 'Sea of Japan', kind: 'sea', boxes: [[127, 33.5, 142.5, 52]] },
  { name: 'Sea of Okhotsk', kind: 'sea', boxes: [[135, 43, 163, 62]] },
  { name: 'Bering Sea', kind: 'sea', boxes: [[162, 52, -157, 66]] },
  { name: 'Philippine Sea', kind: 'sea', boxes: [[125, 5, 146, 32]] },
  { name: 'Arafura Sea', kind: 'sea', boxes: [[132, -11, 141.5, -5]] },
  { name: 'Gulf of Carpentaria', kind: 'gulf', boxes: [[135.5, -17.8, 142, -10.8]] },
  { name: 'Coral Sea', kind: 'sea', boxes: [[146, -30, 165, -9]] },
  { name: 'Tasman Sea', kind: 'sea', boxes: [[148, -47, 172, -30]] },
  // Eastern Pacific
  { name: 'Gulf of Alaska', kind: 'gulf', boxes: [[-155, 52, -132, 61]] },
  { name: 'Gulf of California', kind: 'gulf', boxes: [[-115, 22.8, -105.5, 31.8]] },
]

function inBox(lon: number, lat: number, [w, s, e, n]: [number, number, number, number]): boolean {
  if (lat < s || lat > n) return false
  return w <= e ? lon >= w && lon <= e : lon >= w || lon <= e
}

function boxArea([w, s, e, n]: [number, number, number, number]): number {
  return ((w <= e ? e - w : e + 360 - w) * (n - s)) || Infinity
}

/** The most specific named water holding a point at sea, if any. */
export function seaAt(lat: number, lon: number): SeaRegion | undefined {
  let best: { r: SeaRegion; a: number } | undefined
  for (const r of SEA_REGIONS)
    for (const b of r.boxes) {
      if (!inBox(lon, lat, b)) continue
      const a = boxArea(b)
      if (!best || a < best.a) best = { r, a }
    }
  return best?.r
}

/** The ocean a point at sea belongs to, by rough meridians and parallels. */
export function oceanAt(lat: number, lon: number): string {
  // South of 50°S, so the sub-Antarctic islands the atlas places in the Southern Ocean
  // (South Georgia, Macquarie, the Auckland and Campbell Islands) are named alike.
  if (lat <= -50) return 'Southern Ocean'
  if (lat >= 66.5) return 'Arctic Ocean'
  if (lat < 0) {
    // The Indian–Pacific seam runs through the Indonesian islands (about 114°E, Bali and Lombok)
    // near the equator; the Atlantic–Pacific one along about 70°W, off Cape Horn.
    if (lon >= 20 && (lat < -15 ? lon < 147 : lat < -10 ? lon < 130 : lon < 114)) return 'Indian Ocean'
    if (lon > -70 && lon < 20) return 'Atlantic Ocean'
    return 'Pacific Ocean'
  }
  // Northern hemisphere
  if (lon >= 20 && lon < 100 && lat < 31) return 'Indian Ocean'
  if (lon >= 100 || lon <= -100) return 'Pacific Ocean'
  if (lat < 20 && lon < -85.5) return 'Pacific Ocean'
  return 'Atlantic Ocean'
}
