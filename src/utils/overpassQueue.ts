import type { OsmElement } from '../lib/overpass'

/**
 * Every Overpass request in the atlas goes through this one queue.
 *
 * Overpass is a free, volunteer-run service with per-IP rate limits (HTTP 429)
 * and slot limits. The queue keeps the atlas a polite client:
 *  - one request at a time, each starting at least 1.2 s after the previous one;
 *  - every attempt is abandoned after 10 s;
 *  - a refused (HTTP 429), gateway-timed-out (504), failed or timed-out attempt
 *    moves on to the next of three public mirrors, and a mirror that has just
 *    failed is rested for a minute;
 *  - answers are kept in a small least-recently-used cache, so zooming back and
 *    forth over the same coast never asks twice, and identical requests already
 *    waiting are shared;
 *  - a reader's own tap (the place card) goes ahead of background map loading.
 */

export const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  // maps.mail.ru was dropped: it answered too rarely to be worth a turn.
] as const

const SPACING_MS = 1200
const ATTEMPT_TIMEOUT_MS = 10_000
const MIRROR_REST_MS = 60_000
const CACHE_MAX = 80
const CACHE_TTL_MS = 30 * 60_000

export interface OverpassResult {
  elements: OsmElement[]
  remark?: string
  mirror: string
}

interface Job {
  query: string
  priority: number
  signal?: AbortSignal
  resolve: (r: OverpassResult) => void
  reject: (e: unknown) => void
}

const queue: Job[] = []
const cache = new Map<string, { at: number; result: OverpassResult }>()
const waiting = new Map<string, Promise<OverpassResult>>()
const restedUntil = new Map<string, number>()
let running = false
let lastStart = 0

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

function cached(query: string): OverpassResult | undefined {
  const hit = cache.get(query)
  if (!hit) return undefined
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(query)
    return undefined
  }
  // Re-insert to mark it as most recently used.
  cache.delete(query)
  cache.set(query, hit)
  return hit.result
}

function remember(query: string, result: OverpassResult) {
  cache.set(query, { at: Date.now(), result })
  while (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value!)
}

/** Mirrors in order of preference, rested ones last. */
function mirrorOrder(): string[] {
  const now = Date.now()
  return [...OVERPASS_MIRRORS].sort((a, b) => Number((restedUntil.get(a) ?? 0) > now) - Number((restedUntil.get(b) ?? 0) > now))
}

async function attempt(url: string, query: string, outer?: AbortSignal): Promise<OverpassResult> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(new DOMException('Timed out', 'TimeoutError')), ATTEMPT_TIMEOUT_MS)
  const onAbort = () => ctrl.abort(outer?.reason)
  outer?.addEventListener('abort', onAbort, { once: true })
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
      signal: ctrl.signal,
    })
    if (!res.ok) throw new Error(`Overpass ${res.status}`)
    const json = (await res.json()) as { elements?: OsmElement[]; remark?: string }
    // A server-side timeout comes back as 200 with a remark and partial data.
    if (json.remark && /timed out|out of memory|rate_limited/i.test(json.remark)) throw new Error(json.remark)
    return { elements: json.elements ?? [], remark: json.remark, mirror: url }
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
      queue.sort((a, b) => b.priority - a.priority)
      const job = queue.shift()!
      if (job.signal?.aborted) {
        job.reject(job.signal.reason)
        continue
      }
      let lastError: unknown = new Error('Overpass unavailable')
      let done = false
      for (const url of mirrorOrder()) {
        const wait = lastStart + SPACING_MS - Date.now()
        if (wait > 0) await sleep(wait)
        if (job.signal?.aborted) {
          lastError = job.signal.reason
          break
        }
        lastStart = Date.now()
        try {
          const result = await attempt(url, job.query, job.signal)
          remember(job.query, result)
          job.resolve(result)
          done = true
          break
        } catch (e) {
          lastError = e
          if (job.signal?.aborted) break
          restedUntil.set(url, Date.now() + MIRROR_REST_MS)
        }
      }
      if (!done) job.reject(lastError)
    }
  } finally {
    running = false
  }
}

/**
 * Runs an Overpass QL query through the shared queue.
 * `priority`: higher goes first (a reader's tap is 10, background map loading 0).
 */
export function overpassQuery(query: string, opts: { signal?: AbortSignal; priority?: number } = {}): Promise<OverpassResult> {
  const hit = cached(query)
  if (hit) return Promise.resolve(hit)
  // The same question already in line: share its answer (unless this caller can cancel).
  const shared = !opts.signal && waiting.get(query)
  if (shared) return shared
  const p = new Promise<OverpassResult>((resolve, reject) => {
    queue.push({ query, priority: opts.priority ?? 0, signal: opts.signal, resolve, reject })
    void pump()
  })
  if (!opts.signal) {
    waiting.set(query, p)
    p.finally(() => waiting.delete(query)).catch(() => {})
  }
  return p
}

/** For tests and diagnostics. */
export const overpassQueueState = () => ({ queued: queue.length, cached: cache.size, running })
