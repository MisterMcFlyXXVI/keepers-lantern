/** Shared shapes for the curated atlas datasets. Coordinates are WGS84 degrees. */

/** A verbatim line from a period source: a log, letter, signal or chronicle. */
export interface PrimaryQuote {
  text: string
  /** Who said or wrote it, and where it is recorded. */
  attribution: string
  /** When, as written ("1805", "472 BC"). */
  year?: string
}

export interface Lighthouse {
  /** An authentic period quotation, shown as the reading's epigraph. */
  primaryQuote?: PrimaryQuote
  id: string
  name: string
  place: string
  lat: number
  lon: number
  /** Year the present tower was first lit (earlier towers are told in the story). */
  built: number | string
  /** Tower height in metres. */
  heightM?: number
  /** Focal plane (height of the light above mean high water) in metres. */
  focalPlaneM?: number
  /** Light characteristic in standard chart notation, e.g. "Fl (2) W 10s". Left out where it could not be confirmed. */
  character?: string
  /** Set when the light is no longer an active aid to navigation. */
  status?: string
  /** The light's history. Paragraphs are separated by a blank line. */
  story: string
  wreckLore: string
  /** Keepers' lives and rescues at the station, where there is more to tell. */
  keepers?: string
  /** Set on retired lights kept as historical monuments: no flash pattern is shown. */
  extinguished?: boolean
  /** The optic, e.g. "First-order Fresnel lens". Only where it is known. */
  lensOrder?: string
  /** What first burned in the lantern, e.g. "Sixteen whale-oil lamps". */
  originalIlluminant?: string
  /** The station's fog signal, past or present. */
  fogSignal?: string
  /** A keeper whose name is tied to the station. */
  notableKeeper?: string
  /** The loss that led to the light being built. */
  triggeringWreck?: string
  /** A verified 3D scan of the tower or station. */
  model3d?: Model3D
}

export interface Waypoint {
  name: string
  lat: number
  lon: number
  date: string
  /** A short paraphrased précis of the log or journal for this leg — not a verbatim quotation. */
  log: string
  /** The wind or current that ruled this leg (season-typical climatology unless the story says otherwise). */
  prevailingWindOrCurrent?: string
  /** Nautical miles from the previous numbered stop, measured along the drawn track. */
  legDistanceNm?: number
  /** How the ship found her position on this leg. */
  navigationMethod?: string
  /** A verbatim line from a journal or account of this leg, with its source. */
  primaryQuote?: { text: string; source: string }
  /** A wreck (data/wrecks/shipwrecks) made at this stop, for a link to it. */
  wreckId?: string
  /**
   * 'overland' when the leg that ends at this stop runs up a river, across a lake
   * or over a portage (the Varangian roads). Its land crossing is meant, so the
   * sea-route rule that keeps every course off land does not apply to that leg.
   */
  routeType?: 'sea' | 'overland'
}

/** A bare [lon, lat] steers the drawn line around land without becoming a numbered stop. */
export type RoutePoint = Waypoint | [number, number]

export interface Voyage {
  /** An authentic period quotation, shown as the reading's epigraph. */
  primaryQuote?: PrimaryQuote
  id: string
  /**
   * 'overland' for a deliberate journey across land (an expedition, a caravan
   * road, a railway): its land legs are meant, and the sea-route rule that keeps
   * every course off land does not apply to them. Unset means an ocean voyage.
   */
  routeType?: 'sea' | 'overland'
  name: string
  ship: string
  years: string
  commander: string
  color: string
  summary: string
  route: RoutePoint[]
  /** Wrecks (data/wrecks/shipwrecks ids) this voyage ended in, linked from every stop's reading. */
  relatedIds?: string[]
}

/** The ship as built and on her last voyage. Only confirmed figures are given. */
export interface WreckSpecs {
  launched?: string
  builder?: string
  /** Tonnage with its measure, e.g. "46,328 GRT" or "41,700 t displacement". */
  tonnage?: string
  lengthM?: number
  captain?: string
  /** Who was aboard on the last voyage, e.g. "1,959 passengers and crew". */
  aboard?: string
  cargo?: string
  armament?: string
  /** Sail, steam or oar, e.g. "Steam turbines, twin screws". */
  propulsion?: string
}

/** The silhouette drawn on a wreck's badge. */
export type VesselRigType = 'Galleon' | 'Brigantine' | 'Sloop' | 'Clipper' | 'Steamship' | 'Warship' | 'Ironclad' | 'Submarine' | 'Ancient'

/** A curated link to an expedition, museum or archive's own page. */
export interface CuratedLink {
  label: string
  /** Who runs the page, e.g. "Vasa Museum". */
  host: string
  url: string
}

/** Footage from an expedition or ROV dive on the wreck. */
export interface ExpeditionVideo {
  title: string
  /** Who filmed it and when, e.g. "Falklands Maritime Heritage Trust, 2022". */
  source: string
  /**
   * A YouTube video ID for this footage, played only on click from youtube-nocookie.com.
   * The four IDs set so far were supplied by the project owner; they could not be
   * checked from the build environment, so the search link always stays beside the player.
   */
  youtubeId?: string
  /** A YouTube search or archive page for the footage. */
  searchUrl: string
}

/**
 * A curated 3D scan for a reading: a museum or archaeological Sketchfab model.
 * Shown in the 3D card (scan or reconstruction); the player
 * (https://sketchfab.com/models/{modelId}/embed) loads only when the reader asks.
 */
export interface Model3D {
  title: string
  /** The institution or creator credited for the scan. */
  source: string
  /** The Sketchfab model ID (32 hex characters). */
  modelId: string
  /** The model's own page on Sketchfab. */
  viewerUrl: string
  /**
   * 'scan' (the default): photogrammetry or laser scan of the real site or object.
   * 'reconstruction': a vetted modelled reconstruction, labelled as such.
   */
  kind?: 'scan' | 'reconstruction'
}

export interface Shipwreck {
  /** An authentic period quotation, shown as the reading's epigraph. */
  primaryQuote?: PrimaryQuote
  id: string
  name: string
  vessel: string
  lat: number
  lon: number
  /** True when the published position is approximate or the site is protected. */
  approx?: boolean
  date: string
  depthM?: number
  cause: string
  narrative: string
  isPirate?: boolean
  specs?: WreckSpecs
  /** How and when the wreck was found. Paragraphs are separated by a blank line. */
  discovery?: string
  expeditionVideo?: ExpeditionVideo
  /** The expedition, museum and archive pages that hold the wreck's record. */
  links?: CuratedLink[]
  /** What has been raised from the wreck and where it can be seen. */
  notableArtifacts?: string[]
  vesselRigType?: VesselRigType
  /** The voyage (data/voyages/voyages) this ship was making, for a link to it. */
  voyageId?: string
  /** A verified 3D scan of the wreck or the raised ship. */
  model3d?: Model3D
}

/** The encyclopedia's chapters of pirate and privateer history. */
export type PirateChapter =
  | 'sea-dogs'
  | 'buccaneers'
  | 'golden-age'
  | 'pirate-round'
  | 'barbary'
  | 'eastern-seas'
  | 'treasure-lanes'
  | 'gulf-privateers'

export type PirateKind = 'haven' | 'battle' | 'treasure' | 'route' | 'justice'

/** Where in the world a pirate history belongs. */
export type PirateRegion = 'caribbean' | 'atlantic' | 'mediterranean' | 'indian' | 'eastern' | 'pacific'

export interface PirateSite {
  id: string
  name: string
  kind: PirateKind
  era: string
  lat: number
  lon: number
  figures: string
  narrative: string
  /** First and last year the entry covers, for the era filter. */
  years: [number, number]
  region: PirateRegion
  /** For routes: the course as [lon, lat] pairs (longitudes may run past ±180 to cross the Pacific). */
  path?: [number, number][]
  /** Treasure-fleet lanes are drawn in silver; pirate courses in brass. */
  routeStyle?: 'treasure' | 'pirate'
  /** Set where the chapter cannot be told from the era and sea alone (see pirateChapter). */
  chapter?: PirateChapter
  /** The flagship or ship that matters most in the story, with what is known of her. */
  flagship?: string
  expeditionVideo?: ExpeditionVideo
  /** The marker stands for a broad sea, coast or route, not one surveyed spot. */
  approximateLocation?: boolean
  /** A period document quoted in the reading. */
  periodExcerpt?: { title: string; source: string; text: string }
  /** The Wikipedia article and Commons search that hold its engravings and charts. */
  wikiQuery?: { title: string; search?: string }
}

export type StreamGroup = 'fixed' | 'shipboard'

export interface Livestream {
  id: string
  name: string
  group: StreamGroup
  place: string
  lat: number
  lon: number
  /** Shipboard cams move: the pin marks the vessel's home waters or current season, not a live fix. */
  roaming?: boolean
  provider: string
  /** The broadcaster's own page, opened in a new tab. */
  pageUrl: string
  /** The expedition or institution behind the stream: their own pages. */
  links?: CuratedLink[]
  /**
   * An iframe-embeddable player URL, only where the broadcaster allows framing
   * (for YouTube: https://www.youtube.com/embed/<VIDEO_ID> or
   * https://www.youtube.com/embed/live_stream?channel=<CHANNEL_ID>).
   */
  embedUrl?: string
  /**
   * The broadcaster's YouTube channel ID (starts with UC). When set, the drawer
   * offers YouTube's channel-level live player, which always shows whatever the
   * channel is broadcasting now, so it survives a stream being restarted under a
   * new video ID. See liveEmbedUrl().
   */
  youtubeChannelId?: string
  /**
   * A recorded highlights video (YouTube video ID) to offer when the channel is
   * between broadcasts. Played from youtube-nocookie.com only on request, with a
   * direct watch link beside it.
   */
  highlightsYoutubeId?: string
  view: string
  note: string
  /** "What You're Watching & Nearby Maritime Lore": the history around the camera. */
  lore?: string
}
