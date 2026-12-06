import type { ShipStatus } from '../components/LiveShipsLayer'
import { persistedStore } from './persisted'

/**
 * The reader's own AIS feed settings, kept only in this browser's
 * localStorage. A key entered here takes the place of any token built into
 * the site (`VITE_OPENWATERS_TOKEN`). Nothing here is sent anywhere except to
 * the AIS service it belongs to.
 */

export type AisProvider = 'auto' | 'openwaters' | 'aisstream'

export interface AisSettings {
  /** Which stream to open: 'auto' uses AISStream when its key is saved, else OpenWaters. */
  provider: AisProvider
  openwatersToken: string
  aisstreamKey: string
}

const FALLBACK: AisSettings = { provider: 'auto', openwatersToken: '', aisstreamKey: '' }

const valid = (v: unknown): v is AisSettings => {
  if (!v || typeof v !== 'object') return false
  const s = v as AisSettings
  return ['auto', 'openwaters', 'aisstream'].includes(s.provider) && typeof s.openwatersToken === 'string' && typeof s.aisstreamKey === 'string'
}

export const aisSettings = persistedStore<AisSettings>('kl.aisFeed', FALLBACK, valid)

/** Zoom at which the OpenWaters stream opens (AISStream: 3). */
export const OPENWATERS_MIN_ZOOM = 3.5

/** Shown when no real ship is in view once the feeds have had their say. */
export const NO_COVERAGE_TEXT = 'No coastal AIS receiver coverage in this ocean sector — zoom into a coastline or major strait'

/** A token built into the site at deploy time (may be empty). */
export const BUILT_IN_OPENWATERS_TOKEN: string = import.meta.env.VITE_OPENWATERS_TOKEN || ''

export interface StreamPlan {
  provider: 'openwaters' | 'aisstream'
  key: string
  /** Where the key came from, for the status line. */
  keySource: 'browser' | 'site' | 'none'
}

/** Which AIS stream to open with the settings as they are. */
export function streamPlan(s: AisSettings): StreamPlan {
  const ais = s.aisstreamKey.trim()
  const ow = s.openwatersToken.trim()
  if (s.provider === 'aisstream' || (s.provider === 'auto' && ais)) {
    return { provider: 'aisstream', key: ais, keySource: ais ? 'browser' : 'none' }
  }
  if (ow) return { provider: 'openwaters', key: ow, keySource: 'browser' }
  return { provider: 'openwaters', key: BUILT_IN_OPENWATERS_TOKEN, keySource: BUILT_IN_OPENWATERS_TOKEN ? 'site' : 'none' }
}

/** The real feeds supplying ships right now, in plain names. */
export function activeFeeds(s: ShipStatus | null): string[] {
  if (!s?.on) return []
  const out: string[] = []
  if (s.counts.openwaters > 0) out.push('OpenWaters Live')
  if (s.counts.aisstream > 0) out.push('AISStream Live')
  if (s.counts.digitraffic > 0) out.push('Digitraffic')
  return out
}

/**
 * The badge for the radar: which genuine feeds are carrying the picture and how
 * many real ships they hold, e.g. "OpenWaters Live + Digitraffic · 412 real ships".
 */
export function feedBadge(s: ShipStatus | null): string {
  if (!s?.on) return 'Radar off'
  const feeds = activeFeeds(s)
  if (!feeds.length) return s.stream === 'connecting' || s.digitraffic === 'idle' ? 'Connecting to live AIS…' : 'No live AIS feed answering'
  const n = s.total
  return `${feeds.join(' + ')} · ${n.toLocaleString('en-GB')} real ship${n === 1 ? '' : 's'}`
}

/** Distinct real ships on the radar. */
export const realCount = (s: ShipStatus | null) => (s ? s.total : 0)

