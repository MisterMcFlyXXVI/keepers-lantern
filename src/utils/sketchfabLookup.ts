import type { Model3D } from '../data/types'

/**
 * Keyless 3D scan lookup for readings that have no curated `model3d`.
 *
 * Runs in the visitor's browser against Sketchfab's public search endpoint
 * (no API key). Only a result that looks like a real scan of the subject is
 * kept: game and low-poly assets are dropped, scans, museum and heritage
 * accounts are preferred, and anything with fewer than 5 likes or marked
 * not embeddable is skipped. Every failure (offline, blocked, slow, nothing
 * good) resolves to null so the card simply stays hidden.
 *
 * Answers, including "nothing found", are cached in memory and in
 * sessionStorage, so a reading opened twice asks Sketchfab only once.
 */

const MIN_LIKES = 5
const TIMEOUT_MS = 8000
const CACHE_PREFIX = 'kl-3dscan:'

interface SketchfabTag {
  name?: string
  slug?: string
}

interface SketchfabResult {
  uid?: string
  name?: string
  likeCount?: number
  isDownloadable?: boolean
  isEmbeddable?: boolean
  isAgeRestricted?: boolean
  viewerUrl?: string
  tags?: SketchfabTag[]
  user?: { username?: string; displayName?: string }
}

/** Game kits, low-poly props and fan models: not scans of the real thing. */
const GAME_RE = /low-?poly|game-?(asset|ready|art)|cartoon|\btoon\b|stylized|sci-?fi|futuristic|cyberpunk|fortnite|minecraft|roblox|\blego\b|half-?life|\bhl2\b|\baaa\b|starship|startrek/i
/** Signs of a photogrammetry, laser or museum scan. */
const SCAN_RE = /photogrammetry|3d-?scan|\bscan|lidar|laser|realitycapture|reality-capture|metashape|agisoft|photoscan|archaeolog|archeolog|heritage|museum|unesco|cyark|sanctuary/i
/** Accounts of museums, heritage bodies, universities and agencies. */
const INSTITUTION_RE = /museum|museo|musée|heritage|archae|archeo|cyark|noaa|sanctuary|university|universit|smithsonian|historic|national|trust|institute|council/i

/** Words that say nothing about which place or ship is meant. */
const STOPWORDS = new Set([
  'the', 'and', 'of', 'at', 'in', 'on', 'de', 'la', 'le', 'el', 'del', 'du', 'des', 'von', 'van',
  'uss', 'hms', 'rms', 'ss', 'sms', 'hmas', 'hmcs', 'mv', 'ms',
  'lighthouse', 'light', 'museum', 'ship', 'wreck', 'shipwreck', 'temple', 'city', 'ancient', 'great', 'old', 'new',
  'site', 'station', 'tower', 'fort', 'castle', 'island', 'sea', 'bay', 'cape', 'point', 'harbour', 'harbor',
])

const memory = new Map<string, Model3D | null>()
const pending = new Map<string, Promise<Model3D | null>>()

function fold(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}

/** The words of the query that name the subject ("Skerryvore", "Monitor"). */
function keyWords(query: string): string[] {
  return fold(query)
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w))
}

function tagText(r: SketchfabResult): string {
  return (r.tags ?? []).map((t) => `${t.name ?? ''} ${t.slug ?? ''}`).join(' ')
}

/** How good a search result is for this query, or -1 to drop it. */
function score(r: SketchfabResult, words: string[]): number {
  if (!r.uid || !/^[0-9a-f]{32}$/.test(r.uid) || !r.name) return -1
  if (r.isEmbeddable === false || r.isAgeRestricted) return -1
  if ((r.likeCount ?? 0) < MIN_LIKES) return -1
  const tags = tagText(r)
  const who = `${r.user?.username ?? ''} ${r.user?.displayName ?? ''}`
  if (GAME_RE.test(r.name) || GAME_RE.test(tags)) return -1
  // The model must be of this subject: one of its naming words in the title.
  const title = fold(r.name)
  if (words.length && !words.some((w) => title.includes(w))) return -1
  const scan = SCAN_RE.test(r.name) || SCAN_RE.test(tags)
  const institution = INSTITUTION_RE.test(who)
  // A downloadable model with no sign of a scan or museum is most often a game asset.
  if (r.isDownloadable && !scan && !institution) return -1
  return (scan ? 2 : 0) + (institution ? 3 : 0) + Math.min(1, (r.likeCount ?? 0) / 1000)
}

function toModel(r: SketchfabResult): Model3D {
  const uid = r.uid!
  const credit = r.user?.displayName || r.user?.username
  const viewer = r.viewerUrl && r.viewerUrl.startsWith('https://sketchfab.com/') ? r.viewerUrl : `https://sketchfab.com/3d-models/${uid}`
  return {
    title: r.name!,
    source: credit ? `${credit} · Sketchfab` : 'Sketchfab',
    embedUrl: `https://sketchfab.com/models/${uid}/embed?autostart=1&ui_theme=dark`,
    viewerUrl: viewer,
  }
}

function readCache(key: string): Model3D | null | undefined {
  if (memory.has(key)) return memory.get(key)
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key)
    if (raw === null) return undefined
    const v = JSON.parse(raw) as Model3D | null
    memory.set(key, v)
    return v
  } catch {
    return undefined
  }
}

function writeCache(key: string, v: Model3D | null) {
  memory.set(key, v)
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(v))
  } catch {
    /* private mode or full storage: the memory copy is enough */
  }
}

async function search(query: string): Promise<Model3D | null> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(
      `https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(query)}&categories=cultural-heritage-history&sort_by=-likeCount&count=3`,
      { signal: ctrl.signal },
    )
    if (!res.ok) return null
    const body = (await res.json()) as { results?: SketchfabResult[] }
    const words = keyWords(query)
    let best: SketchfabResult | null = null
    let bestScore = -1
    for (const r of body.results ?? []) {
      const s = score(r, words)
      if (s > bestScore) {
        best = r
        bestScore = s
      }
    }
    return best && bestScore >= 0 ? toModel(best) : null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The best public 3D scan for a place or ship, or null. Never throws.
 * `query` is the subject's name, e.g. "Skerryvore Lighthouse" or "Tikal".
 */
export function lookupSketchfab(query: string): Promise<Model3D | null> {
  const key = query.trim().toLowerCase()
  if (!key) return Promise.resolve(null)
  const cached = readCache(key)
  if (cached !== undefined) return Promise.resolve(cached)
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(null)
  const inFlight = pending.get(key)
  if (inFlight) return inFlight
  const p = search(query)
    .then((m) => {
      writeCache(key, m)
      return m
    })
    // Offline, blocked or slow: say nothing now, but don't remember it, so a later visit can try again.
    .catch(() => null)
    .finally(() => pending.delete(key))
  pending.set(key, p)
  return p
}

/** Only players from these hosts are ever framed. */
export function isTrustedModelUrl(url: string): boolean {
  return url.startsWith('https://sketchfab.com/') || url.startsWith('https://3d.si.edu/')
}
