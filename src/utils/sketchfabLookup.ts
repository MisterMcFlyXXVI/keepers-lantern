import type { Model3D } from '../data/types'

/** A 3D model the card can show: curated or found by search. */
export type Model3DInfo = Model3D

/**
 * Keyless 3D scan lookup for readings that have no curated `model3d`.
 *
 * Runs in the visitor's browser against Sketchfab's public search endpoint
 * (no API key). Sci-fi, game and low-poly hits are dropped, the model's
 * title must name the subject, and of what is left the most-liked embeddable
 * model with at least 3 likes is shown. Every failure (offline, blocked,
 * slow, nothing good) resolves to null so the card simply stays hidden.
 *
 * Answers, including "nothing found", are cached in memory (and in
 * sessionStorage for the visit), so a reading opened twice asks Sketchfab only once.
 */

const MIN_LIKES = 3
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
  isEmbeddable?: boolean
  isAgeRestricted?: boolean
  viewerUrl?: string
  tags?: SketchfabTag[]
  user?: { username?: string; displayName?: string }
}

/** Titles that are never cultural-heritage scans. */
const BLOCKED_TITLE_RE = /star\s*trek|interstellar|world of tanks|minecraft|roblox/i
/** Game kits, low-poly props and fan models: not scans of the real thing. */
const GAME_RE = /low-?poly|game-?(asset|ready|art)|cartoon|\btoon\b|stylized|sci-?fi|futuristic|cyberpunk|fortnite|minecraft|roblox|\blego\b|half-?life|\bhl2\b|\baaa\b|starship|startrek/i
/** Words that say nothing about which place or ship is meant. */
const STOPWORDS = new Set([
  'the', 'and', 'of', 'at', 'in', 'on', 'de', 'la', 'le', 'el', 'del', 'du', 'des', 'von', 'van',
  'uss', 'hms', 'rms', 'ss', 'sms', 'hmas', 'hmcs', 'mv', 'ms',
  'lighthouse', 'light', 'museum', 'ship', 'wreck', 'shipwreck', 'temple', 'city', 'ancient', 'great', 'old', 'new',
  'site', 'station', 'tower', 'fort', 'castle', 'island', 'sea', 'bay', 'cape', 'point', 'harbour', 'harbor',
])

const memory = new Map<string, Model3DInfo | null>()
const pending = new Map<string, Promise<Model3DInfo | null>>()

function fold(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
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

/** Whether a search result can stand for this subject. */
function acceptable(r: SketchfabResult, words: string[]): boolean {
  if (!r.uid || !/^[0-9a-f]{32}$/.test(r.uid) || !r.name) return false
  if (r.isEmbeddable === false || r.isAgeRestricted) return false
  if ((r.likeCount ?? 0) < MIN_LIKES) return false
  if (BLOCKED_TITLE_RE.test(r.name) || GAME_RE.test(r.name) || GAME_RE.test(tagText(r))) return false
  // The model must be of this subject: one of its naming words in the title.
  const title = fold(r.name)
  return !words.length || words.some((w) => title.includes(w))
}

function toModel(r: SketchfabResult): Model3DInfo {
  const uid = r.uid!
  const viewer = r.viewerUrl && r.viewerUrl.startsWith('https://sketchfab.com/') ? r.viewerUrl : `https://sketchfab.com/3d-models/${uid}`
  return {
    title: r.name!,
    source: r.user?.displayName || r.user?.username || 'Sketchfab',
    modelId: uid,
    viewerUrl: viewer,
  }
}

function readCache(key: string): Model3DInfo | null | undefined {
  if (memory.has(key)) return memory.get(key)
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key)
    if (raw === null) return undefined
    const v = JSON.parse(raw) as Model3DInfo | null
    memory.set(key, v)
    return v
  } catch {
    return undefined
  }
}

function writeCache(key: string, v: Model3DInfo | null) {
  memory.set(key, v)
  try {
    sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify(v))
  } catch {
    /* private mode or full storage: the memory copy is enough */
  }
}

async function search(query: string): Promise<Model3DInfo | null> {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS)
  try {
    const res = await fetch(
      `https://api.sketchfab.com/v3/search?type=models&q=${encodeURIComponent(query)}&categories=cultural-heritage-history&sort_by=-likeCount&count=5`,
      { signal: ctrl.signal },
    )
    if (!res.ok) return null
    const body = (await res.json()) as { results?: SketchfabResult[] }
    const words = keyWords(query)
    const best = (body.results ?? [])
      .filter((r) => acceptable(r, words))
      .sort((a, b) => (b.likeCount ?? 0) - (a.likeCount ?? 0))[0]
    return best ? toModel(best) : null
  } finally {
    clearTimeout(timer)
  }
}

/**
 * The best public 3D scan for a place or ship, or null. Never throws.
 * `query` is the subject's name, e.g. "Skerryvore Lighthouse" or "Tikal".
 */
export function lookupSketchfab(query: string): Promise<Model3DInfo | null> {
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

/** The Sketchfab player for a model ID, or null if the ID is not a Sketchfab ID. */
export function sketchfabEmbedUrl(modelId: string): string | null {
  return /^[0-9a-f]{32}$/.test(modelId) ? `https://sketchfab.com/models/${modelId}/embed?autostart=1&ui_theme=dark&ui_infos=0` : null
}
