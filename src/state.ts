import type { MaritimeCategory } from './data/places/maritimeLandmarks'
import type { PirateChapter } from './data/types'

export type Selection =
  | { kind: 'point'; lng: number; lat: number }
  | { kind: 'lighthouse'; id: string }
  | { kind: 'wreck'; id: string }
  | { kind: 'pirate'; id: string }
  /** A naval battle, strait or canal, or observatory (data/places/maritimeLandmarks). */
  | { kind: 'maritime'; id: string }
  | { kind: 'waypoint'; voyageId: string; index: number }
  | { kind: 'stream'; id: string }
  /** A live AIS vessel; lng/lat is the fix when it was selected. */
  | { kind: 'ship'; id: string; lng: number; lat: number }
  /** An ocean current or wind belt (data/earth/oceanCurrents); lng/lat is where it was tapped. */
  | { kind: 'current'; id: string; lng: number; lat: number }
  /** A live aircraft (OpenSky Network); its fix and flight data as they were when it was tapped. */
  | AircraftSelection
  /**
   * A Wartime Frontlines dispatch (data/wartime/wartimeCampaigns): a phase of a campaign,
   * opened from a key battle or a zone of control; lng/lat is the place tapped.
   */
  | CampaignSelection
  /** An Indigenous nation's profile (data/earth/indigenousNations); lng/lat is its homeland's centre. */
  | { kind: 'nation'; id: string; lng: number; lat: number }
  /**
   * A feature streamed from OpenStreetMap. It carries its own name and tags so a
   * Saved Treasure can be reopened on a later visit without fetching it again.
   */
  | OsmSelection

export interface CampaignSelection {
  kind: 'campaign'
  /** The campaign id. */
  id: string
  phaseId: string
  /** Index into the phase's keyBattles, when a battle was tapped. */
  battle?: number
  /** Index into the phase's zones, when a zone of control was tapped. */
  zone?: number
  lng: number
  lat: number
}

export interface AircraftSelection {
  kind: 'aircraft'
  /** ICAO 24-bit address, hex. */
  id: string
  lng: number
  lat: number
  callsign: string
  country: string
  altM: number
  speedKn: number | null
  trackDeg: number | null
}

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
export type PirateEra = 'all' | 'sea-dogs' | 'buccaneers' | 'golden' | 'round' | 'barbary' | 'eastern'

/**
 * The Pirate Era pills. Each era is one chapter of the pirate encyclopedia
 * (see pirateChapter); wrecks, which have no chapter, are matched by years.
 */
export const PIRATE_ERAS: { id: PirateEra; label: string; short: string; years?: [number, number]; chapter?: PirateChapter }[] = [
  { id: 'all', label: 'All Eras', short: 'All Eras' },
  { id: 'sea-dogs', label: 'Elizabethan Sea Dogs', short: 'Elizabethan', years: [1560, 1610], chapter: 'sea-dogs' },
  { id: 'buccaneers', label: '1650–1700 Buccaneers', short: 'Buccaneers', years: [1650, 1700], chapter: 'buccaneers' },
  { id: 'golden', label: '1700–1730 Golden Age', short: 'Golden Age', years: [1700, 1730], chapter: 'golden-age' },
  { id: 'round', label: 'Indian Ocean Pirate Round', short: 'Pirate Round', years: [1690, 1730], chapter: 'pirate-round' },
  { id: 'barbary', label: 'Barbary Corsairs', short: 'Barbary', years: [1500, 1830], chapter: 'barbary' },
  // Matching wrecks by years keeps 1790–1820; the chapter now runs from the Wokou to the 1840s.
  { id: 'eastern', label: 'Eastern Seas & Wokou', short: 'Eastern Seas', years: [1790, 1820], chapter: 'eastern-seas' },
]

export function inPirateEra(years: [number, number] | undefined, era: PirateEra): boolean {
  if (era === 'all' || !years) return true
  const span = PIRATE_ERAS.find((e) => e.id === era)!.years!
  return years[0] <= span[1] && years[1] >= span[0]
}

/**
 * Whether a pirate entry shows under an era pill: its chapter must match. The
 * treasure lanes and the Gulf privateers belong to no era pill, so they show
 * wherever their years overlap the era's.
 */
export function pirateSiteInEra(chapter: PirateChapter, years: [number, number], era: PirateEra): boolean {
  if (era === 'all') return true
  const e = PIRATE_ERAS.find((x) => x.id === era)!
  if (chapter === 'treasure-lanes' || chapter === 'gulf-privateers') return inPirateEra(years, era)
  return chapter === e.chapter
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
  /** 90 bundled coastal forts, dockyards and canals at any zoom, plus OpenStreetMap's forts, harbours, locks, lightships, reefs and straits from zoom 8.5. */
  landmarks: boolean
  /** The curated maritime history layers. */
  battles: boolean
  straits: boolean
  observatories: boolean
  islands: boolean
  /** Submarine telegraph cables & wireless milestones, with cable routes. */
  cables: boolean
  /** Great maritime museums & preserved tall ships. */
  museums: boolean
  /** Great sea mysteries & ghost ships, with drift lines. */
  mysteries: boolean
  /** Myths & sea legends, filtered by tradition (lib/mythFilter). */
  myths: boolean
  /** World Wonders & Monuments (data/places/wonders), with their uncertainty zones. */
  wonders: boolean
  /** Speculated biblical & Near Eastern sites (data/places/wonders, category biblical-speculated). */
  biblical: boolean
  /** Archaeoastronomy & megalithic sky monuments (data/places/wonders, category sky-monument). */
  skyMonuments: boolean
  /** Historic trade & spice routes (data/voyages/tradeRoutes), filtered by the Era Slider. */
  tradeRoutes: boolean
  /** Historic hurricanes & tempests (data/wrecks/historicHurricanes), filtered by the Era Slider. */
  hurricanes: boolean
  /** NOAA's official charted wrecks & obstructions, fetched for the view from zoom 7. */
  noaaWrecks: boolean
  /** Historic transoceanic & polar flights (data/voyages/aviationRoutes), great-circle arcs. */
  aviation: boolean
  /** Lost cities & Silk Road / Sahara caravan oases (data/places/wonders, category lost-city). */
  lostCities: boolean
  /** Norse & Viking strongholds, thing sites, emporia and runestones (data/places/wonders, category norse-site). */
  norseSites: boolean
  /** Great river systems (data/places/riverSystems), teal river lines with delta & port waypoints. */
  rivers: boolean
  /** Deep-ocean trenches, vents, canyons & blue holes (category deep-ocean), with the depth profile. */
  deepOcean: boolean
  /** Historic quarantine stations & migration gateways (category quarantine). */
  quarantine: boolean
  /** Odysseus' and the Argonauts' voyages, dashed. */
  mythVoyages: boolean
  /** Voyage id → shown on the globe. */
  voyages: Record<string, boolean>
}

/** The Explore & Layers switch for each curated maritime category. */
export const CATEGORY_LAYER: Record<MaritimeCategory, 'battles' | 'straits' | 'islands' | 'observatories' | 'cables' | 'museums' | 'mysteries' | 'myths' | 'wonders' | 'biblical' | 'skyMonuments' | 'tradeRoutes' | 'aviation' | 'lostCities' | 'norseSites' | 'hurricanes' | 'rivers' | 'deepOcean' | 'quarantine'> = {
  battle: 'battles',
  strait: 'straits',
  island: 'islands',
  observatory: 'observatories',
  cable: 'cables',
  museum: 'museums',
  mystery: 'mysteries',
  myth: 'myths',
  'ancient-wonder': 'wonders',
  'modern-wonder': 'wonders',
  'lost-legend': 'wonders',
  'biblical-speculated': 'biblical',
  'sky-monument': 'skyMonuments',
  'trade-route': 'tradeRoutes',
  aviation: 'aviation',
  hurricane: 'hurricanes',
  'lost-city': 'lostCities',
  'norse-site': 'norseSites',
  river: 'rivers',
  'deep-ocean': 'deepOcean',
  quarantine: 'quarantine',
}

export function selectionKey(s: Selection | null): string | null {
  if (!s) return null
  switch (s.kind) {
    case 'point':
      return null
    case 'waypoint':
      return `waypoint:${s.voyageId}:${s.index}`
    case 'campaign':
      return `campaign:${s.id}:${s.phaseId}:${s.battle ?? (s.zone != null ? `z${s.zone}` : '')}`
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
