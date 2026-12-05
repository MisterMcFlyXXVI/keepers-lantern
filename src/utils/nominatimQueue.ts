/**
 * Reverse geocoding through OpenStreetMap's Nominatim service, politely.
 *
 * Nominatim's usage policy (operations.osmfoundation.org/policies/nominatim/)
 * asks for at most one request a second, results cached, and an identifiable
 * client. So:
 *  - one request at a time, each starting at least 1.1 s after the previous one;
 *  - every request is abandoned after 10 s;
 *  - answers (including "nothing here") are kept in a least-recently-used cache,
 *    rounded to about 100 m, and identical requests already waiting are shared;
 *  - the page's origin is sent as the Referer, which identifies the app (a
 *    browser may not set its own User-Agent), with Accept-Language: en.
 */

const ENDPOINT = 'https://nominatim.openstreetmap.org/reverse'
const SPACING_MS = 1100
const TIMEOUT_MS = 10_000
const CACHE_MAX = 200

export interface NominatimAddress {
  country?: string
  country_code?: string
  state?: string
  region?: string
  province?: string
  county?: string
  city?: string
  town?: string
  village?: string
  municipality?: string
  hamlet?: string
  island?: string
  archipelago?: string
  [k: string]: string | undefined
}

export interface NominatimResult {
  name?: string
  display_name?: string
  category?: string
  type?: string
  addresstype?: string
  lat?: string
  lon?: string
  address?: NominatimAddress
  extratags?: Record<string, string> | null
}

interface Job {
  url: string
  signal?: AbortSignal
  resolve: (r: NominatimResult | null) => void
  reject: (e: unknown) => void
}

const queue: Job[] = []
const cache = new Map<string, NominatimResult | null>()
const waiting = new Map<string, Promise<NominatimResult | null>>()
let running = false
let lastStart = 0

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

async function request(url: string, outer?: AbortSignal): Promise<NominatimResult | null> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(new DOMException('Timed out', 'TimeoutError')), TIMEOUT_MS)
  const onAbort = () => ctrl.abort(outer?.reason)
  outer?.addEventListener('abort', onAbort, { once: true })
  try {
    const res = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json', 'Accept-Language': 'en' },
      referrerPolicy: 'strict-origin-when-cross-origin',
    })
    if (!res.ok) throw new Error(`Nominatim ${res.status}`)
    const json = (await res.json()) as NominatimResult & { error?: string }
    // Open sea and other unaddressed places come back as { error: "Unable to geocode" }.
    return json.error ? null : json
  } finally {
    clearTimeout(timer)
    outer?.removeEventListener('abort', onAbort)
  }
}

async function pump() {
  if (running) return
  running = true
  try {
    while (queue.length) {
      const job = queue.shift()!
      if (job.signal?.aborted) {
        job.reject(job.signal.reason)
        continue
      }
      const wait = lastStart + SPACING_MS - Date.now()
      if (wait > 0) await sleep(wait)
      lastStart = Date.now()
      try {
        const result = await request(job.url, job.signal)
        cache.set(job.url, result)
        while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!)
        job.resolve(result)
      } catch (e) {
        job.reject(e)
      }
    }
  } finally {
    running = false
  }
}

/** Nominatim's reverse lookup for a point (null where there is no address, such as open sea). */
export function nominatimReverse(lat: number, lon: number, signal?: AbortSignal): Promise<NominatimResult | null> {
  const url =
    `${ENDPOINT}?format=jsonv2&lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&zoom=10` + `&addressdetails=1&extratags=1&accept-language=en`
  if (cache.has(url)) {
    const hit = cache.get(url)!
    cache.delete(url)
    cache.set(url, hit)
    return Promise.resolve(hit)
  }
  const shared = !signal && waiting.get(url)
  if (shared) return shared
  const p = new Promise<NominatimResult | null>((resolve, reject) => {
    queue.push({ url, signal, resolve, reject })
    void pump()
  })
  if (!signal) {
    waiting.set(url, p)
    p.finally(() => waiting.delete(url)).catch(() => {})
  }
  return p
}

/** For tests and diagnostics. */
export const nominatimQueueState = () => ({ queued: queue.length, cached: cache.size, running })
