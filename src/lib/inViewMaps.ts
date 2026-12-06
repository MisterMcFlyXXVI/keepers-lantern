import { fetchMapsAt, resolveMapDetails, sortForZoom, type AllmapsHit } from '../utils/allmapsDiscovery'
import { memoryStore, persistedStore } from './persisted'

/**
 * "Historical Maps in View (Allmaps)": the georeferenced maps whose footprint
 * covers the centre of the view, asked of Allmaps' live database with
 * `?intersects=` and sorted for the zoom (local maps first when zoomed in).
 */

export const inViewOn = persistedStore<boolean>('kl_allmaps_in_view_v1', false, (v): v is boolean => typeof v === 'boolean')

export type InViewState =
  | { state: 'idle' }
  | { state: 'loading'; hits: AllmapsHit[] }
  | { state: 'done'; hits: AllmapsHit[]; lon: number; lat: number; zoom: number }
  | { state: 'error'; hits: AllmapsHit[] }

export const inViewMaps = memoryStore<InViewState>({ state: 'idle' })

const hitsOf = (s: InViewState) => (s.state === 'idle' ? [] : s.hits)

let seq = 0

/** Asks Allmaps for the maps over a point; only the latest scan's answer is kept. */
export async function scanInView(lon: number, lat: number, zoom: number) {
  const n = ++seq
  const before = hitsOf(inViewMaps.get())
  inViewMaps.set({ state: 'loading', hits: before })
  try {
    const hits = sortForZoom(await fetchMapsAt(lon, lat, 30), zoom)
    if (n === seq) {
      inViewMaps.set({ state: 'done', hits, lon, lat, zoom })
      // Real titles and dates, read from each map's IIIF manifest four at a time.
      resolveMapDetails(hits)
    }
  } catch {
    if (n === seq) inViewMaps.set({ state: 'error', hits: before })
  }
}

/** A map whose tiles would not load: taken off the list. */
export function dropInView(id: string) {
  const s = inViewMaps.get()
  if (s.state !== 'idle') inViewMaps.set({ ...s, hits: s.hits.filter((h) => h.id !== id) } as InViewState)
}
