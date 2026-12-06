import { allmapsChart, chartYear } from '../data/historicCharts'
import { fetchAllmapsMeta } from './allmaps'
import { checkChart } from './chartHealth'
import { fetchWithTimeout } from './net'
import { memoryStore } from './persisted'

/**
 * Historic World Charts: 16th–19th century world maps georeferenced on Allmaps,
 * wrapped round the whole 3D globe as a Vintage Globe Skin.
 *
 * The visitor's browser asks Allmaps for world maps, then keeps only those that
 * pass every check: the annotation loads, the map spans most of the world, its
 * title carries a date from 1500 to 1899, and one real tile comes back as an
 * image. Anything else is left off the list.
 */

export const WORLD_SKIN_QUERIES = [
  'https://annotations.allmaps.org/maps?q=world+map',
  'https://annotations.allmaps.org/maps?q=nova+totius+terrarum',
]

export const skinTiles = (id: string) => `https://allmaps.xyz/maps/${id}/{z}/{x}/{y}.png`

export interface WorldSkin {
  /** Allmaps map id (16 hex digits). */
  id: string
  title: string
  year: string
  archive: string
  tiles: string
  bounds: [number, number, number, number]
  /** Native zoom of the scan: tiles are asked for up to here and overzoomed beyond. */
  maxzoom?: number
  /** Set for a Vintage Globe Gallery skin. */
  gallery?: { id: string; cartographer: string; palette: { sea: string; land: string; ink: string } }
}

export type SkinSearch =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'done'; skins: WorldSkin[]; found: number }
  | { state: 'error' }

export const skinSearch = memoryStore<SkinSearch>({ state: 'idle' })
/** The Historic World Chart wrapped round the globe now, if any. */
export const worldSkin = memoryStore<WorldSkin | null>(null)

/** A map counts as a world map if it spans at least this many degrees of longitude and latitude. */
const MIN_LON_SPAN = 200
const MIN_LAT_SPAN = 90

/** Map ids in an Allmaps reply, read defensively: any annotations.allmaps.org/maps/<id> URL. */
export function mapIds(text: string, max = 24): string[] {
  const ids: string[] = []
  for (const m of text.matchAll(/allmaps\.org\/maps\/([0-9a-f]{16})\b/g)) {
    if (!ids.includes(m[1])) ids.push(m[1])
    if (ids.length >= max) break
  }
  return ids
}

/** The first year in a title, if it falls in the 16th to 19th centuries. */
export function periodYear(title: string): string | undefined {
  const y = chartYear(title)
  if (!y) return undefined
  const first = parseInt(y, 10)
  return first >= 1500 && first <= 1899 ? y : undefined
}

export function isWorldSpan(b: [number, number, number, number] | undefined): b is [number, number, number, number] {
  if (!b || !b.every(Number.isFinite)) return false
  return b[2] - b[0] >= MIN_LON_SPAN && b[3] - b[1] >= MIN_LAT_SPAN
}

let running: Promise<void> | null = null

/** Ask Allmaps once per visit (again only after an error). */
export function searchWorldSkins(): Promise<void> {
  if (running) return running
  const s = skinSearch.get().state
  if (s === 'done' || s === 'loading') return Promise.resolve()
  skinSearch.set({ state: 'loading' })
  running = (async () => {
    try {
      await search()
    } catch {
      skinSearch.set({ state: 'error' })
    }
  })().finally(() => {
    running = null
  })
  return running
}

async function search() {
  {
    const replies = await Promise.allSettled(
      WORLD_SKIN_QUERIES.map(async (url) => {
        const r = await fetchWithTimeout(url, { timeout: 15_000 })
        if (!r.ok) throw new Error(`Allmaps answered ${r.status}`)
        return mapIds(await r.text())
      }),
    )
    if (replies.every((r) => r.status === 'rejected')) {
      skinSearch.set({ state: 'error' })
      return
    }
    const ids = [...new Set(replies.flatMap((r) => (r.status === 'fulfilled' ? r.value : [])))].slice(0, 30)
    const checked = await Promise.all(
      ids.map(async (id): Promise<WorldSkin | null> => {
        const meta = await fetchAllmapsMeta(id)
        const year = meta.title ? periodYear(meta.title) : undefined
        if (!meta.title || !year || !isWorldSpan(meta.bounds)) return null
        if ((await checkChart({ ...allmapsChart(id), bounds: meta.bounds })) !== 'ok') return null
        return { id, title: meta.title, year, archive: meta.archive ?? 'Allmaps · IIIF image', tiles: skinTiles(id), bounds: meta.bounds }
      }),
    )
    const skins = checked.filter((s): s is WorldSkin => !!s).sort((a, b) => parseInt(a.year, 10) - parseInt(b.year, 10))
    skinSearch.set({ state: 'done', skins, found: ids.length })
  }
}

/** Take a skin off the list for this visit (its tiles stopped loading on the globe). */
export function dropSkin(id: string) {
  const s = skinSearch.get()
  if (s.state === 'done') skinSearch.set({ ...s, skins: s.skins.filter((k) => k.id !== id) })
  if (worldSkin.get()?.id === id) worldSkin.set(null)
}
