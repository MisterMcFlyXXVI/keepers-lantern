export type Selection =
  | { kind: 'point'; lng: number; lat: number }
  | { kind: 'lighthouse'; id: string }
  | { kind: 'wreck'; id: string }
  | { kind: 'pirate'; id: string }
  | { kind: 'waypoint'; voyageId: string; index: number }

export interface AtlasLayerState {
  lighthouses: boolean
  shipwrecks: boolean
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
