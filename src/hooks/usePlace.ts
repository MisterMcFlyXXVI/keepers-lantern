import { useEffect, useState } from 'react'
import type { WikiSummary } from '../lib/wikipedia'
import {
  fetchNearbyFeatures,
  fetchPlace,
  fetchPlaceHistory,
  fetchSovereignty,
  sovereigntySubject,
  type NearbyFeature,
  type PlaceFacts,
  type SovereignEntry,
} from '../utils/placeContext'

export type Loadable<T> = { state: 'loading' } | { state: 'ready'; value: T } | { state: 'failed' }

export interface PlaceContext {
  place: Loadable<PlaceFacts>
  nearby: Loadable<NearbyFeature[]>
  history: Loadable<WikiSummary | null>
  sovereignty: Loadable<SovereignEntry[]>
}

const LOADING: PlaceContext = {
  place: { state: 'loading' },
  nearby: { state: 'loading' },
  history: { state: 'loading' },
  sovereignty: { state: 'loading' },
}

const cache = new Map<string, PlaceContext>()

/** Everything the place card shows for a coordinate, each part arriving as it loads. */
export function usePlace(lat: number, lon: number): PlaceContext {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`
  const [ctx, setCtx] = useState<{ key: string; value: PlaceContext }>(() => ({ key, value: cache.get(key) ?? LOADING }))

  useEffect(() => {
    const done = cache.get(key)
    // Already read in full on an earlier tap: the render below serves it from the cache.
    // Anything that failed (a busy server) is asked for again.
    if (done && [done.place, done.nearby, done.history, done.sovereignty].every((p) => p.state === 'ready')) return
    const ctrl = new AbortController()
    let value: PlaceContext = { ...LOADING }
    const set = (patch: Partial<PlaceContext>) => {
      if (ctrl.signal.aborted) return
      value = { ...value, ...patch }
      cache.set(key, value)
      setCtx({ key, value })
    }
    fetchPlace(lat, lon, ctrl.signal)
      .then(async (place) => {
        set({ place: { state: 'ready', value: place } })
        fetchPlaceHistory(place)
          .then((h) => set({ history: { state: 'ready', value: h } }))
          .catch(() => set({ history: { state: 'failed' } }))
        const subject = sovereigntySubject(place)
        if (!subject?.wikidataId) return set({ sovereignty: { state: 'ready', value: [] } })
        fetchSovereignty(subject.wikidataId, ctrl.signal)
          .then((s) => set({ sovereignty: { state: 'ready', value: s } }))
          .catch(() => set({ sovereignty: { state: 'failed' } }))
      })
      .catch(() => set({ place: { state: 'failed' }, history: { state: 'failed' }, sovereignty: { state: 'failed' } }))
    fetchNearbyFeatures(lat, lon, ctrl.signal)
      .then((n) => set({ nearby: { state: 'ready', value: n } }))
      .catch(() => set({ nearby: { state: 'failed' } }))
    return () => ctrl.abort()
  }, [key, lat, lon])

  return ctx.key === key ? ctx.value : (cache.get(key) ?? LOADING)
}

/** A short title for a point from its place facts. */
export function placeTitle(p: PlaceFacts | undefined): string | undefined {
  if (!p) return undefined
  if (p.island) return p.island.name
  if (p.country) return p.locality && p.locality !== p.country.name ? `${p.locality}, ${p.country.name}` : (p.region?.name ?? p.country.name)
  return p.waters[0]?.name
}
