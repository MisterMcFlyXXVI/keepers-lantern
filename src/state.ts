export type Selection =
  | { kind: 'point'; lng: number; lat: number }
  | { kind: 'lighthouse'; id: string }
  | { kind: 'wreck'; id: string }
  | { kind: 'pirate'; id: string }
  | { kind: 'waypoint'; voyageId: string; index: number }
  | { kind: 'stream'; id: string }
  /** A live (or simulated) vessel; lng/lat is the fix when it was selected. */
  | { kind: 'ship'; id: string; lng: number; lat: number }
  /**
   * A feature streamed from OpenStreetMap. It carries its own name and tags so a
   * Saved Treasure can be reopened on a later visit without fetching it again.
   */
  | OsmSelection

export type OsmLayer = 'lighthouse' | 'wreck' | 'island' | 'landmark'

export interface OsmSelection {
  kind: 'osm'
  layer: OsmLayer
  /** "node/123" */
  id: string
  lng: number
  lat: number
  name?: string
  tags: Record<string, string>
}

/** The Pirate Era filter's eras; 'all' shows every century. */
export type PirateEra = 'all' | 'buccaneers' | 'golden' | 'eastern'

export const PIRATE_ERAS: { id: PirateEra; label: string; years?: [number, number] }[] = [
  { id: 'all', label: 'All Eras' },
  { id: 'buccaneers', label: '1650–1700 Buccaneers', years: [1650, 1700] },
  { id: 'golden', label: '1700–1730 Golden Age', years: [1700, 1730] },
  { id: 'eastern', label: '1790–1820 Eastern Seas', years: [1790, 1820] },
]

export function inPirateEra(years: [number, number] | undefined, era: PirateEra): boolean {
  if (era === 'all' || !years) return true
  const span = PIRATE_ERAS.find((e) => e.id === era)!.years!
  return years[0] <= span[1] && years[1] >= span[0]
}

export interface AtlasLayerState {
  lighthouses: boolean
  shipwrecks: boolean
  livestreams: boolean
  /** OpenStreetMap layers, streamed for the coast in view. */
  osmLighthouses: boolean
  osmWrecks: boolean
  /** Ask only for wrecks with a name (default on). */
  osmWrecksNamedOnly: boolean
  wreckHeatmap: boolean
  osmIslands: boolean
  /** Coastal forts, harbours, locks, lightships, reefs and straits from OpenStreetMap (zoom 7+). */
  landmarks: boolean
  /** Voyage id → shown on the globe. */
  voyages: Record<string, boolean>
}

export function selectionKey(s: Selection | null): string | null {
  if (!s) return null
  switch (s.kind) {
    case 'point':
      return null
    case 'waypoint':
      return `waypoint:${s.voyageId}:${s.index}`
    default:
      return `${s.kind}:${s.id}`
  }
}

export interface OverlaySetting {
  on: boolean
  /** 0–1 */
  opacity: number
}

export interface WeatherState {
  clouds: OverlaySetting
  radar: OverlaySetting
  seamarks: OverlaySetting
}
