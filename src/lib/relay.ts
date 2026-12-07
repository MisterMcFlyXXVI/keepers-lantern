import { memoryStore } from './persisted'

/**
 * The site's key relay (api/relay.ts). Metered keys stay on the server; the app
 * only asks whether they are set, and fetches through the relay. Where the relay
 * is missing (local development, another host) every answer is "not configured"
 * and the app keeps to its open, keyless feeds.
 */

export const RELAY = '/api/relay'

export interface RelayStatus {
  owm: boolean
  openwaters: boolean
  /** NASA_EARTHDATA_TOKEN is set: GIBS ocean tiles go through /api/nasa-tile. */
  nasa: boolean
}

const NONE: RelayStatus = { owm: false, openwaters: false, nasa: false }
let statusPromise: Promise<RelayStatus> | null = null

/**
 * Whether this address serves the /api routes at all. 'missing' is the normal
 * answer for a static host or a file opened from disk, where every live feed is
 * off; the banner explains it once instead of every layer failing silently.
 */
export type ServerRoutes = 'unknown' | 'ok' | 'missing'
export const serverRoutes = memoryStore<ServerRoutes>('unknown')

/** Which server keys are set. Asked once per visit. */
export function relayStatus(): Promise<RelayStatus> {
  statusPromise ??= fetch(`${RELAY}?op=status`, { signal: AbortSignal.timeout(8_000) })
    .then((r) => {
      serverRoutes.set(r.ok ? 'ok' : 'missing')
      return r.ok && (r.headers.get('content-type') ?? '').includes('json') ? r.json() : NONE
    })
    .then((j: unknown) => {
      const o = (j && typeof j === 'object' ? j : {}) as Partial<RelayStatus>
      return { owm: o.owm === true, openwaters: o.openwaters === true, nasa: o.nasa === true }
    })
    .catch(() => {
      serverRoutes.set('missing')
      return NONE
    })
  return statusPromise
}

/** The site's OpenWaters token for the AIS stream, once fetched; '' until then or when none is set. */
export const siteOpenWatersToken = memoryStore<string>('')
let tokenAsked = false

/** Fetches the site's OpenWaters token on first need (when the radar turns on). */
export function loadSiteOpenWatersToken() {
  if (tokenAsked) return
  tokenAsked = true
  void relayStatus().then(async (s) => {
    if (!s.openwaters) return
    try {
      const r = await fetch(`${RELAY}?op=openwaters-token`, { signal: AbortSignal.timeout(8_000) })
      const j: unknown = r.ok ? await r.json() : null
      const t = j && typeof j === 'object' && typeof (j as { token?: unknown }).token === 'string' ? (j as { token: string }).token : ''
      if (t) siteOpenWatersToken.set(t)
    } catch {
      // Relay unreachable: the radar keeps to the open feed.
    }
  })
}
