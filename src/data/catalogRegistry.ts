import type { AtlasLayerState } from '../state'
import { COASTAL_LANDMARKS } from './places/coastalLandmarks'
import { LIGHTHOUSES } from './lights/lighthouses'
import { LIVESTREAMS } from './places/livestreams'
import { MARITIME_COUNTS } from './places/maritimeLandmarks'
import { MYTHIC_VOYAGES } from './places/maritimeMyths'
import { PIRATE_SITES } from './pirates/pirates'
import { SHIPWRECKS } from './wrecks/shipwrecks'
import { VOYAGES } from './voyages/voyages'
import { WONDERS } from './places/wonders'
import { TRADE_ROUTES, TRADE_STOPS } from './voyages/tradeRoutes'
import { AVIATION_FLIGHTS, AVIATION_STOPS } from './voyages/aviationRoutes'
import { HISTORIC_STORMS, STORM_ENTRIES } from './wrecks/historicHurricanes'
import { WARTIME_CAMPAIGNS } from './wartime/wartimeCampaigns'
import { INDIGENOUS_NATIONS } from './earth/indigenousNations'
import { RIVER_STOPS, RIVER_SYSTEMS } from './places/riverSystems'

/**
 * The catalog registry: one entry per layer the Explore & Layers drawer offers,
 * with the tab and group it lives in, its label, icon, item count and whether it
 * starts switched on. The drawer's Atlas tab, the app's starting layer state, the
 * Show / Hide All buttons, the presets and the active-layer badges all read from
 * here, so a new dataset needs one entry (and, if it brings its own map layer, a
 * layer component) rather than toggles hand-written across several files.
 */

/** The four tabs of Explore & Layers. */
export type ExploreTab = 'atlas' | 'live' | 'time' | 'tours'

export const EXPLORE_TABS: { id: ExploreTab; label: string; short: string; icon: CatalogIcon }[] = [
  { id: 'atlas', label: 'Atlas: curated layers & filters', short: 'Atlas', icon: 'landmark' },
  { id: 'live', label: 'Live Sea & Sky: scientific overlays', short: 'Sea & Sky', icon: 'current' },
  { id: 'time', label: 'Time & Maps: base maps, borders & charts', short: 'Time & Maps', icon: 'meridian' },
  { id: 'tours', label: 'Tours: guided journeys & voyages', short: 'Tours', icon: 'voyage' },
]

/** The accordion cards of the Atlas tab. */
export type AtlasGroup = 'maritime' | 'voyages' | 'wonders' | 'astro'

export const ATLAS_GROUPS: { id: AtlasGroup; label: string; hint: string; icon: CatalogIcon }[] = [
  { id: 'maritime', label: 'Maritime & Beacons', hint: 'Lights, wrecks, straits, battles & coastal forts', icon: 'light' },
  { id: 'voyages', label: 'Voyages & Pirates', hint: 'Historic voyages, pirate lore & sea legends', icon: 'voyage' },
  { id: 'wonders', label: 'Wonders & Sacred Sites', hint: 'Wonders of the world, biblical sites, islands & capes', icon: 'wonder' },
  { id: 'astro', label: 'Astronomy & Cams', hint: 'Observatories & meridians, harbour livestreams', icon: 'observatory' },
]

/**
 * The icon a layer is drawn with: an engraved map glyph (lib/markerGlyphs) or one
 * of the drawer's line icons. The drawer maps the name to the artwork.
 */
export type CatalogIcon =
  | 'lighthouse'
  | 'wreck'
  | 'battle'
  | 'strait'
  | 'island'
  | 'observatory'
  | 'cable'
  | 'museum'
  | 'mystery'
  | 'myth'
  | 'wonder'
  | 'sacred'
  | 'light'
  | 'voyage'
  | 'pirate'
  | 'landmark'
  | 'stream'
  | 'heat'
  | 'osm'
  | 'current'
  | 'meridian'
  | 'river'
  | 'deep'
  | 'quarantine'

/** How the drawer draws the layer's control. */
export type CatalogControl =
  /** A plain switch on `layerKey`. */
  | 'toggle'
  /** A switch on `layerKey` whose hint follows an OpenStreetMap loader (`osm`). */
  | 'osm'
  /** Every historic voyage at once, with a list to choose from. */
  | 'voyages'
  /** Pirate Lore & Routes: the app's pirate mode, with the era pills. */
  | 'pirate'
  /** Wartime Frontlines & Campaigns: the campaign pills (Time & Maps), driving the Campaign Phase Scrubber. */
  | 'campaign'
  /** Indigenous Nations & Ancestral Territories (Time & Maps), beneath Historic Borders; its switch is utils/indigenousNations indigenousOn. */
  | 'indigenous'

/** The AtlasLayerState switches that are plain booleans. */
export type BooleanLayerKey = { [K in keyof AtlasLayerState]: AtlasLayerState[K] extends boolean ? K : never }[keyof AtlasLayerState]

export interface CatalogEntry {
  id: string
  tab: ExploreTab
  /** The Atlas tab's accordion card (Atlas entries only). */
  group?: AtlasGroup
  label: string
  hint: string
  icon: CatalogIcon
  /** Curated items in the layer (OpenStreetMap layers stream theirs, so have none). */
  count?: number
  defaultVisible: boolean
  control: CatalogControl
  /** The switch in AtlasLayerState, for 'toggle' and 'osm'. */
  layerKey?: BooleanLayerKey
  /** The OpenStreetMap loader behind an 'osm' layer. */
  osm?: 'lighthouses' | 'wrecks' | 'islands' | 'landmarks'
  /** Bundled items an 'osm' layer draws before anything is fetched. */
  bundled?: number
  /** A sub-option shown under another entry while that one is on. Not counted, and not set by Show All. */
  subOf?: string
  /** Pin layers are switched together by Show / Hide All and the presets. */
  pin?: boolean
}

const wonders = WONDERS.filter((w) => w.category !== 'biblical-speculated' && w.category !== 'sky-monument' && w.category !== 'lost-city' && w.category !== 'norse-site').length
const norseSites = WONDERS.filter((w) => w.category === 'norse-site').length
const lostCities = WONDERS.filter((w) => w.category === 'lost-city').length
const biblical = WONDERS.filter((w) => w.category === 'biblical-speculated').length
const skyMonuments = WONDERS.filter((w) => w.category === 'sky-monument').length

/**
 * Calm opening: on first load only Featured Lighthouses, Featured Shipwrecks and
 * Historic Voyages are on (with Live Sunlight, set in App). Everything else,
 * curated pins, OpenStreetMap layers and live feeds, waits for a tap, so the
 * globe opens fast and uncluttered.
 */
export const CATALOG: CatalogEntry[] = [
  // --- 1. Maritime & Beacons --------------------------------------------------------
  { id: 'lighthouses', tab: 'atlas', group: 'maritime', label: 'Featured Lighthouses', hint: 'Brass lights flashing at their true cadence', icon: 'lighthouse', count: LIGHTHOUSES.length, defaultVisible: true, control: 'toggle', layerKey: 'lighthouses', pin: true },
  { id: 'shipwrecks', tab: 'atlas', group: 'maritime', label: 'Featured Shipwrecks', hint: 'Iconic wrecks, with vessel tables', icon: 'wreck', count: SHIPWRECKS.length, defaultVisible: true, control: 'toggle', layerKey: 'shipwrecks', pin: true },
  { id: 'straits', tab: 'atlas', group: 'maritime', label: 'Historic Straits & Canals', hint: 'Gibraltar, Bosporus, Suez, Cape Horn…', icon: 'strait', count: MARITIME_COUNTS.strait, defaultVisible: false, control: 'toggle', layerKey: 'straits', pin: true },
  { id: 'landmarks', tab: 'atlas', group: 'maritime', label: 'Coastal Forts & Harbours', hint: 'forts, harbours, locks & reefs', icon: 'landmark', count: COASTAL_LANDMARKS.length, defaultVisible: false, control: 'osm', layerKey: 'landmarks', osm: 'landmarks', bundled: COASTAL_LANDMARKS.length, pin: true },
  { id: 'osmLighthouses', tab: 'atlas', group: 'maritime', label: 'World Lighthouses (OSM)', hint: 'lights', icon: 'osm', defaultVisible: false, control: 'osm', layerKey: 'osmLighthouses', osm: 'lighthouses' },
  { id: 'osmWrecks', tab: 'atlas', group: 'maritime', label: 'Charted Wrecks (OSM)', hint: 'wrecks', icon: 'osm', defaultVisible: false, control: 'osm', layerKey: 'osmWrecks', osm: 'wrecks' },
  { id: 'osmWrecksNamedOnly', tab: 'atlas', group: 'maritime', label: 'Named Only', hint: 'Hides unnamed charted obstructions', icon: 'osm', defaultVisible: true, control: 'toggle', layerKey: 'osmWrecksNamedOnly', subOf: 'osmWrecks' },
  { id: 'battles', tab: 'atlas', group: 'maritime', label: 'Naval Battles', hint: 'Salamis and Actium to the Philippine Sea · sky on the day', icon: 'battle', count: MARITIME_COUNTS.battle, defaultVisible: false, control: 'toggle', layerKey: 'battles', pin: true },
  { id: 'cables', tab: 'atlas', group: 'maritime', label: 'Telegraph Cables & Wireless', hint: 'Valentia, Heart’s Content, Signal Hill · cable routes', icon: 'cable', count: MARITIME_COUNTS.cable, defaultVisible: false, control: 'toggle', layerKey: 'cables', pin: true },
  { id: 'museums', tab: 'atlas', group: 'maritime', label: 'Maritime Museums & Tall Ships', hint: 'Victory, Vasa, Cutty Sark, Constitution…', icon: 'museum', count: MARITIME_COUNTS.museum, defaultVisible: false, control: 'toggle', layerKey: 'museums', pin: true },
  { id: 'deepOcean', tab: 'atlas', group: 'maritime', label: 'Deep-Ocean Landmarks & Vents', hint: 'Challenger Deep, Lost City, the Great Blue Hole… with a depth & sunlight-zone profile', icon: 'deep', count: MARITIME_COUNTS['deep-ocean'], defaultVisible: false, control: 'toggle', layerKey: 'deepOcean', pin: true },
  { id: 'quarantine', tab: 'atlas', group: 'maritime', label: 'Quarantine Stations & Migration Gateways', hint: 'Lazzaretto Vecchio, Ellis Island, Angel Island, Grosse Île, North Head', icon: 'quarantine', count: MARITIME_COUNTS.quarantine, defaultVisible: false, control: 'toggle', layerKey: 'quarantine', pin: true },
  { id: 'mysteries', tab: 'atlas', group: 'maritime', label: 'Sea Mysteries & Ghost Ships', hint: 'Mary Celeste, Waratah, Joyita · drift lines', icon: 'mystery', count: MARITIME_COUNTS.mystery, defaultVisible: false, control: 'toggle', layerKey: 'mysteries', pin: true },
  { id: 'noaaWrecks', tab: 'atlas', group: 'maritime', label: 'Official NOAA Charted Wrecks (US Coasts & Great Lakes)', hint: 'NOAA Office of Coast Survey wrecks & obstructions · names, depths, years sunk · zoom 7+', icon: 'wreck', defaultVisible: false, control: 'toggle', layerKey: 'noaaWrecks' },
  { id: 'hurricanes', tab: 'atlas', group: 'maritime', label: 'Historic Hurricanes & Tempests', hint: `Sea Venture 1609 to the Perfect Storm 1991 · ${HISTORIC_STORMS.length} storm tracks by category, era-synced`, icon: 'mystery', count: STORM_ENTRIES.length, defaultVisible: false, control: 'toggle', layerKey: 'hurricanes', pin: true },
  { id: 'wreckHeatmap', tab: 'atlas', group: 'maritime', label: 'Seafloor Graveyard Heatmap', hint: 'Outer Banks, Goodwin Sands, Cape Horn…', icon: 'heat', defaultVisible: false, control: 'toggle', layerKey: 'wreckHeatmap' },

  // --- 2. Voyages & Pirates ---------------------------------------------------------
  { id: 'voyages', tab: 'atlas', group: 'voyages', label: 'Historic Voyages', hint: 'Numbered, dated stops', icon: 'voyage', count: VOYAGES.length, defaultVisible: true, control: 'voyages', pin: true },
  { id: 'pirates', tab: 'atlas', group: 'voyages', label: 'Pirate Lore & Treasure Routes', hint: 'Havens, battles, treasure lanes · pirate wrecks', icon: 'pirate', count: PIRATE_SITES.length, defaultVisible: false, control: 'pirate' },
  { id: 'myths', tab: 'atlas', group: 'voyages', label: 'Myths & Sea Legends', hint: 'Scylla, the Maelstrom, Pele, Sinbad, the Flying Dutchman, the Daedalus serpent', icon: 'myth', count: MARITIME_COUNTS.myth, defaultVisible: false, control: 'toggle', layerKey: 'myths', pin: true },
  { id: 'tradeRoutes', tab: 'atlas', group: 'voyages', label: 'Historic Trade & Spice Routes', hint: `Silk & spice, Phoenician tin, Viking Atlantic, incense · ${TRADE_ROUTES.length} routes, era-synced`, icon: 'voyage', count: TRADE_STOPS.length, defaultVisible: false, control: 'toggle', layerKey: 'tradeRoutes', pin: true },
  { id: 'rivers', tab: 'atlas', group: 'voyages', label: 'Great Rivers & Deltas', hint: `Nile, Amazon, Yangtze, Danube, Mississippi, Mekong, Rhine · ${RIVER_SYSTEMS.length} river lines with delta & port stops`, icon: 'river', count: RIVER_STOPS.length, defaultVisible: false, control: 'toggle', layerKey: 'rivers', pin: true },
  { id: 'aviation', tab: 'atlas', group: 'voyages', label: 'Historic Aviation Crossings', hint: `Alcock & Brown, Lindbergh, the Norge, Graf Zeppelin, China Clipper, Earhart · ${AVIATION_FLIGHTS.length} flights, great-circle arcs`, icon: 'voyage', count: AVIATION_STOPS.length, defaultVisible: false, control: 'toggle', layerKey: 'aviation', pin: true },
  { id: 'mythVoyages', tab: 'atlas', group: 'voyages', label: 'Mythic Voyages', hint: 'Odysseus’ homecoming · the Argo to Colchis · dashed', icon: 'voyage', count: MYTHIC_VOYAGES.length, defaultVisible: false, control: 'toggle', layerKey: 'mythVoyages', subOf: 'myths' },

  // --- 3. Wonders & Sacred Sites ----------------------------------------------------
  { id: 'wonders', tab: 'atlas', group: 'wonders', label: 'Seven Wonders & Modern Landmarks', hint: 'Giza, Petra, Machu Picchu… lost sites in dotted, hatched zones', icon: 'wonder', count: wonders, defaultVisible: false, control: 'toggle', layerKey: 'wonders', pin: true },
  { id: 'biblical', tab: 'atlas', group: 'wonders', label: 'Speculated Biblical & Ancient Sites', hint: 'Sinai, Solomon’s Temple, Ararat, Babel… candidate zones', icon: 'sacred', count: biblical, defaultVisible: false, control: 'toggle', layerKey: 'biblical', pin: true },
  { id: 'skyMonuments', tab: 'atlas', group: 'wonders', label: 'Archaeoastronomy & Sky Monuments', hint: 'Newgrange, Carnac, Karnak, Chaco… sky on the alignment day', icon: 'observatory', count: skyMonuments, defaultVisible: false, control: 'toggle', layerKey: 'skyMonuments', pin: true },
  { id: 'lostCities', tab: 'atlas', group: 'wonders', label: 'Lost Cities & Silk Road Oases', hint: 'Pompeii, Troy, Persepolis, Tikal, Samarkand, Timbuktu… sky on the day', icon: 'wonder', count: lostCities, defaultVisible: false, control: 'toggle', layerKey: 'lostCities', pin: true },
  { id: 'norseSites', tab: 'atlas', group: 'wonders', label: 'Norse & Viking Sites', hint: 'Þingvellir, Birka, Hedeby, Jelling, Trelleborg, Rök… and the search for Jomsborg', icon: 'wonder', count: norseSites, defaultVisible: false, control: 'toggle', layerKey: 'norseSites', pin: true },
  { id: 'islands', tab: 'atlas', group: 'wonders', label: 'Remote Islands & Capes', hint: 'Tristan da Cunha, Pitcairn, South Georgia…', icon: 'island', count: MARITIME_COUNTS.island, defaultVisible: false, control: 'toggle', layerKey: 'islands', pin: true },
  { id: 'osmIslands', tab: 'atlas', group: 'wonders', label: 'Islands & Capes (OSM)', hint: 'islands & capes', icon: 'osm', defaultVisible: false, control: 'osm', layerKey: 'osmIslands', osm: 'islands' },

  // --- 4. Astronomy & Cams ----------------------------------------------------------
  { id: 'observatories', tab: 'atlas', group: 'astro', label: 'Maritime Observatories & Meridians', hint: 'Greenwich, Paris, San Fernando, Sydney…', icon: 'observatory', count: MARITIME_COUNTS.observatory, defaultVisible: false, control: 'toggle', layerKey: 'observatories', pin: true },
  { id: 'livestreams', tab: 'atlas', group: 'astro', label: 'Harbour & Expedition Livestreams', hint: 'Harbour, lighthouse & shipboard cameras', icon: 'stream', count: LIVESTREAMS.length, defaultVisible: false, control: 'toggle', layerKey: 'livestreams', pin: true },

  // --- Time & Maps ----------------------------------------------------------------------
  { id: 'indigenous', tab: 'time', label: 'Indigenous Nations & Ancestral Territories', hint: 'Homelands, treaties & languages · Chickahominy, Powhatan, Haudenosaunee, Māori… with Native Land Digital', icon: 'landmark', count: INDIGENOUS_NATIONS.length, defaultVisible: false, control: 'indigenous' },
  { id: 'wartime', tab: 'time', label: 'Wartime Frontlines & Campaigns', hint: 'Zones of control, frontlines and offensives, phase by phase · Rome to 1945', icon: 'battle', count: WARTIME_CAMPAIGNS.length, defaultVisible: false, control: 'campaign' },
]

/** The entries of one Atlas card, sub-options left out. */
export const groupEntries = (g: AtlasGroup) => CATALOG.filter((e) => e.group === g && !e.subOf)

/** The sub-options shown under an entry. */
export const subEntries = (id: string) => CATALOG.filter((e) => e.subOf === id)

/**
 * The curated items a card holds: bundled entries only. Streamed OpenStreetMap
 * layers have no fixed count, so they are never in this total; the card labels it
 * "curated" to keep the two apart.
 */
export const groupCount = (g: AtlasGroup) => groupEntries(g).reduce((n, e) => n + (e.count ?? 0), 0)

/** The starting value of every boolean layer switch. */
export function defaultLayerSwitches(): Pick<AtlasLayerState, BooleanLayerKey> {
  const out = {} as Pick<AtlasLayerState, BooleanLayerKey>
  for (const e of CATALOG) if (e.layerKey) out[e.layerKey] = e.defaultVisible
  return out
}

/** The pin layers switched by Show / Hide All and the presets. */
export const PIN_LAYER_KEYS: BooleanLayerKey[] = CATALOG.filter((e) => e.pin && e.layerKey).map((e) => e.layerKey!)
