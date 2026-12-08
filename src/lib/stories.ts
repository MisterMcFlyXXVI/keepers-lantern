/**
 * Stories on demand (see storySplit in vite.config.ts). In a build, the long
 * reading texts of src/data are fetched as one file after the globe appears and
 * put back into the entries here. Anything that shows a story, narrative, log,
 * reality, discovery or wreckLore field waits for storiesReady() first; the
 * readings, myth cards and printed dossiers already do.
 */

const TOKEN = '\u0001kl:'

let ready: Promise<void> | null = null
let done = false

/** True once every story is in place (always true in `npm run dev`). */
export const storiesLoaded = () => done || !storiesUrl()

function storiesUrl(): string | null {
  if (typeof document === 'undefined') return null
  return document.querySelector<HTMLMetaElement>('meta[name="kl-stories"]')?.content ?? null
}

function hydrate(texts: Record<string, string[]>, modules: Record<string, unknown>) {
  const seen = new WeakSet<object>()
  const fix = (s: string) => {
    const [file, n] = s.slice(TOKEN.length).split('#')
    return texts[file]?.[Number(n)] ?? 'This passage could not be loaded. Reconnect and reload the page to read it.'
  }
  const walk = (v: unknown, depth: number) => {
    if (!v || typeof v !== 'object' || seen.has(v) || depth > 10) return
    seen.add(v)
    const o = v as Record<string, unknown>
    for (const k of Object.keys(o)) {
      const x = o[k]
      if (typeof x === 'string') {
        if (x.startsWith(TOKEN)) o[k] = fix(x)
      } else if (x && typeof x === 'object') walk(x, depth + 1)
    }
  }
  for (const mod of Object.values(modules)) for (const exp of Object.values(mod as object)) walk(exp, 0)
}

/** Resolves when the reading texts are in place (or, after three failed tries, replaced by a short apology). Never rejects. */
export function storiesReady(): Promise<void> {
  const url = storiesUrl()
  if (!url || done) return Promise.resolve()
  ready ??= (async () => {
    // Retry a couple of times on a flaky connection; the service worker serves it offline.
    let last: unknown
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const res = await fetch(url)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const texts = (await res.json()) as Record<string, string[]>
        const modules = import.meta.glob('../data/**/*.ts', { eager: true })
        hydrate(texts, modules)
        done = true
        return
      } catch (err) {
        last = err
        await new Promise((r) => setTimeout(r, 800 * (attempt + 1)))
      }
    }
    // Give up gracefully: every passage says why it is missing, and nothing breaks.
    console.warn('Keeper’s Lantern: the reading texts could not be loaded', last)
    hydrate({}, import.meta.glob('../data/**/*.ts', { eager: true }))
    done = true
  })()
  return ready
}

/** Starts loading the stories once the page is idle, so a first tap rarely waits. */
export function prefetchStories() {
  const go = () => void storiesReady()
  if ('requestIdleCallback' in window) window.requestIdleCallback(go, { timeout: 3000 })
  else setTimeout(go, 1500)
}
