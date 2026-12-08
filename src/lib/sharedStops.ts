import { MARITIME_LANDMARKS } from '../data/places/maritimeLandmarks'

/**
 * Trade-route waystations and flight stops that sit on the same spot as another
 * atlas pin (the Faroe Islands, Midway Atoll, Petra, Hormuz...). Their given
 * coordinates are kept; the layers just hang the small stop ring beneath the
 * point so the two markers read as one place instead of stacking.
 */
const NEAR_DEG = 0.03

let shared: Set<string> | null = null

export function sharesPlace(id: string): boolean {
  if (!shared) {
    shared = new Set()
    const others = MARITIME_LANDMARKS.filter((m) => m.category !== 'trade-route' && m.category !== 'aviation' && m.category !== 'hurricane')
    for (const s of MARITIME_LANDMARKS) {
      if (s.category !== 'trade-route' && s.category !== 'aviation') continue
      if (others.some((o) => o.id !== s.id && Math.abs(o.lat - s.lat) < NEAR_DEG && Math.abs(o.lon - s.lon) < NEAR_DEG)) shared.add(s.id)
    }
  }
  return shared.has(id)
}
