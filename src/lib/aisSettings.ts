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

/** The badge for the radar: which real feed is carrying the picture. */
export function feedBadge(s: ShipStatus | null): string {
  if (!s?.on) return 'Radar off'
  if (s.stream === 'live') return s.provider === 'aisstream' ? 'Live AISStream' : 'Live OpenWaters Stream'
  if (s.digitraffic === 'ok' && s.counts.digitraffic > 0) return 'Live Digitraffic Baltic/North Sea'
  return 'Simulated Shipping Lanes'
}

export const realCount = (s: ShipStatus | null) => (s ? s.counts.openwaters + s.counts.aisstream + s.counts.digitraffic : 0)

