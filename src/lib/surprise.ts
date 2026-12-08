import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { MARITIME_LANDMARKS } from '../data/places/maritimeLandmarks'
import { isWonder } from '../data/places/wonders'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import type { Selection } from '../state'
import { worldLandmarks } from '../utils/globalNauticalLandmarks'
import { visitKey, visited } from './visited'

/**
 * "Surprise Me": a random place the reader has not yet explored. The pool is
 * every featured lighthouse, wreck, pirate site, battle, strait and observatory (sea routes excepted: they
 * have no single place to land), plus any nautical landmarks already loaded
 * from OpenStreetMap. Once everything has been explored, any place will do.
 */
export interface SurprisePick {
  selection: Selection
  zoom: number
  /** True when every place in the pool had already been explored. */
  allExplored: boolean
}

export function surprisePick(random: () => number = Math.random, avoid?: string | null): SurprisePick | null {
  const pool: { selection: Selection; zoom: number }[] = [
    ...LIGHTHOUSES.map((l) => ({ selection: { kind: 'lighthouse', id: l.id } as Selection, zoom: 8 })),
    ...SHIPWRECKS.map((w) => ({ selection: { kind: 'wreck', id: w.id } as Selection, zoom: 7 })),
    ...PIRATE_SITES.filter((p) => !p.path).map((p) => ({ selection: { kind: 'pirate', id: p.id } as Selection, zoom: 7 })),
    ...MARITIME_LANDMARKS.map((m) => ({ selection: { kind: 'maritime', id: m.id } as Selection, zoom: isWonder(m) ? m.zoom : m.category === 'observatory' ? 11 : 7 })),
    ...worldLandmarks.features().map((f) => ({
      selection: { kind: 'osm', layer: 'landmark', id: f.id, lng: f.lon, lat: f.lat, name: f.name, tags: f.tags } as Selection,
      zoom: 11,
    })),
  ]
  if (!pool.length) return null
  const log = visited.get()
  const fresh = pool.filter((p) => {
    const k = visitKey(p.selection)
    return k !== avoid && !(k && log[k])
  })
  const from = fresh.length ? fresh : pool.filter((p) => visitKey(p.selection) !== avoid)
  const pick = from[Math.floor(random() * from.length)] ?? pool[0]
  return { ...pick, allExplored: !fresh.length }
}
