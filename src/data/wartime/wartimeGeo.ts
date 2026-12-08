import type { Feature, FeatureCollection, LineString, MultiPolygon } from 'geojson'

/**
 * Types and small geometry helpers for the Wartime Frontlines & Campaigns data
 * (data/wartime/wartimeCampaigns and the campaign files it gathers).
 *
 * Zones of control are drawn as coarse outlines that run out to sea on purpose:
 * on the globe they are clipped to the Natural Earth coastline (the same worker
 * the Historic Borders use), so only the land each power held is tinted. Shared
 * edges are built from the same frontline points, so a front and the zones on
 * either side of it meet exactly.
 */

export type LonLat = [number, number]

/** Who holds a zone, or who drives an arrow. Each campaign uses its own pair. */
export type Faction =
  | 'allied'
  | 'axis'
  | 'central'
  | 'contested'
  | 'neutral'
  | 'continental'
  | 'crown'
  | 'union'
  | 'confederacy'
  | 'rome'
  | 'carthage-parthia-gaul'

export type ControlStatus = 'core' | 'occupied' | 'contested'

export type ArrowType = 'offensive' | 'amphibious' | 'naval-blockade' | 'retreat'

export interface ZoneProps {
  faction: Faction
  controlStatus: ControlStatus
  /** What the zone was, e.g. "German-occupied France". */
  name: string
}

export interface FrontProps {
  name: string
}

export interface ArrowProps {
  type: ArrowType
  faction: Faction
  label: string
}

export type DatePrecision = 'day' | 'month' | 'year'

export interface KeyBattle {
  name: string
  lon: number
  lat: number
  /** As written, e.g. "6 Jun 1944" or "216 BCE". */
  dateLabel: string
  /**
   * The day for "Sky on Event Date": YYYY-MM-DD, with an astronomical year
   * (-0215 is 216 BCE). Dates before 1582 are Julian-calendar dates.
   */
  isoDate: string
  precision?: DatePrecision
  /** The historical dispatch: what happened there. */
  dispatch: string
}

export interface PhaseCommanders {
  faction: Faction
  names: string[]
}

export interface CampaignPhase {
  phaseId: string
  /** e.g. "Jun 1944". */
  dateLabel: string
  /** For "Sky on Event Date": YYYY-MM-DD, astronomical year (see KeyBattle.isoDate). */
  isoDate: string
  precision?: DatePrecision
  title: string
  /** The short name in the scrubber badge, e.g. "D-Day & Bagration". */
  badge: string
  strategicSummary: string
  commanders: PhaseCommanders[]
  turningPointBattle: string
  /** Where the camera looks for this phase. */
  focus: { center: LonLat; zoom: number }
  zones: FeatureCollection<MultiPolygon, ZoneProps>
  frontlines: FeatureCollection<LineString, FrontProps>
  campaignArrows: FeatureCollection<LineString, ArrowProps>
  keyBattles: KeyBattle[]
}

export interface CampaignSide {
  faction: Faction
  label: string
}

export interface Campaign {
  id: string
  title: string
  /** e.g. "WWII Europe". */
  short: string
  span: string
  /** The two belligerents, first the side whose colour is blue. */
  sides: [CampaignSide, CampaignSide]
  /** Fill colour of each faction that appears in this campaign. */
  palette: Partial<Record<Faction, string>>
  /** Names for the other factions in this campaign (neutral, contested). */
  labels?: Partial<Record<Faction, string>>
  phases: CampaignPhase[]
  /** A one-line note on sources and the schematic nature of the zones. */
  sources: string
}

/* ------------------------------------------------------------------ builders */

const closed = (r: LonLat[]): LonLat[] => (r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1]) ? [...r, r[0]] : r)

/** A zone of control: one or more outlines (each a ring) held by a faction. */
export function zone(faction: Faction, controlStatus: ControlStatus, name: string, ...rings: LonLat[][]): Feature<MultiPolygon, ZoneProps> {
  return {
    type: 'Feature',
    properties: { faction, controlStatus, name },
    geometry: { type: 'MultiPolygon', coordinates: rings.map((r) => [closed(r)]) },
  }
}

export function front(name: string, coords: LonLat[]): Feature<LineString, FrontProps> {
  return { type: 'Feature', properties: { name }, geometry: { type: 'LineString', coordinates: coords } }
}

export function arrow(type: ArrowType, faction: Faction, label: string, coords: LonLat[]): Feature<LineString, ArrowProps> {
  return { type: 'Feature', properties: { type, faction, label }, geometry: { type: 'LineString', coordinates: coords } }
}

export function battle(name: string, lon: number, lat: number, dateLabel: string, isoDate: string, dispatch: string, precision?: DatePrecision): KeyBattle {
  return { name, lon, lat, dateLabel, isoDate, dispatch, precision }
}

export const fc = <G extends MultiPolygon | LineString, P>(features: Feature<G, P>[]): FeatureCollection<G, P> => ({ type: 'FeatureCollection', features })

/** Joins path pieces into one ring (a front, then the way round behind it). */
export const ring = (...parts: LonLat[][]): LonLat[] => parts.flat()

/** The points of a path in reverse order. */
export const rev = (p: LonLat[]): LonLat[] => [...p].reverse()

/** A band about `half` degrees either side of a line (a river corridor, a line of march). */
export function corridor(line: LonLat[], half: number): LonLat[] {
  const left: LonLat[] = []
  const right: LonLat[] = []
  for (let i = 0; i < line.length; i++) {
    const a = line[Math.max(0, i - 1)]
    const b = line[Math.min(line.length - 1, i + 1)]
    const k = Math.cos((line[i][1] * Math.PI) / 180) || 1
    const dx = (b[0] - a[0]) * k
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const nx = (-dy / len) * half
    const ny = (dx / len) * half
    left.push([line[i][0] + nx / k, line[i][1] + ny])
    right.push([line[i][0] - nx / k, line[i][1] - ny])
  }
  return [...left, ...right.reverse()]
}
