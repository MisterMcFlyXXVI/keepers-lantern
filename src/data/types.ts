/** Shared shapes for the curated atlas datasets. Coordinates are WGS84 degrees. */

export interface Lighthouse {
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
  /** Light characteristic in standard chart notation, e.g. "Fl (2) W 10s". */
  character: string
  /** Set when the light is no longer an active aid to navigation. */
  status?: string
  story: string
  wreckLore: string
}

export interface Waypoint {
  name: string
  lat: number
  lon: number
  date: string
  /** A short paraphrased précis of the log or journal for this leg — not a verbatim quotation. */
  log: string
}

/** A bare [lon, lat] steers the drawn line around land without becoming a numbered stop. */
export type RoutePoint = Waypoint | [number, number]

export interface Voyage {
  id: string
  name: string
  ship: string
  years: string
  commander: string
  color: string
  summary: string
  route: RoutePoint[]
}

export interface Shipwreck {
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
}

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
  view: string
  note: string
}
