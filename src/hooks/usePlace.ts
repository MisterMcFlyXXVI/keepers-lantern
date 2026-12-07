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
// A place read without Nominatim (it was unreachable) is usable but worth asking for again.
const complete = (p: Loadable<unknown>) => p.state === 'ready' && !(p.value as PlaceFacts | null)?.partial
const ready = (c: PlaceContext) => [c.place, c.nearby, c.history, c.sovereignty].every(complete)

/**
 * Everything the place card shows for a coordinate, each part arriving as it
 * loads. Parts that were read are kept for the visit; parts that failed (a busy
 * server) are asked for again on the next tap, or at once with `retry()`.
 */
export function usePlace(lat: number, lon: number): PlaceContext & { retry: () => void } {
  const key = `${lat.toFixed(3)},${lon.toFixed(3)}`
  const [ctx, setCtx] = useState<{ key: string; value: PlaceContext }>(() => ({ key, value: cache.get(key) ?? LOADING }))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const done = cache.get(key)
    if (done && ready(done)) return
    const ctrl = new AbortController()
    // Keep what is already known; ask again only for what is missing.
    const keep = <T,>(p: Loadable<T> | undefined): Loadable<T> => (p && complete(p) ? p : { state: 'loading' })
    let value: PlaceContext = {
      place: keep(done?.place),
      nearby: keep(done?.nearby),
      history: keep(done?.history),
      sovereignty: keep(done?.sovereignty),
    }
    const set = (patch: Partial<PlaceContext>) => {
      if (ctrl.signal.aborted) return
      value = { ...value, ...patch }
      cache.set(key, value)
      setCtx({ key, value })
    }
    set({})
    const onPlace = (place: PlaceFacts) => {
      if (value.history.state !== 'ready')
        fetchPlaceHistory(place)
          .then((h) => set({ history: { state: 'ready', value: h } }))
          .catch(() => set({ history: { state: 'failed' } }))
      if (value.sovereignty.state === 'ready') return
      const subject = sovereigntySubject(place)
      if (!subject?.wikidataId) return set({ sovereignty: { state: 'ready', value: [] } })
      fetchSovereignty(subject.wikidataId, ctrl.signal)
        .then((s) => set({ sovereignty: { state: 'ready', value: s } }))
        .catch(() => set({ sovereignty: { state: 'failed' } }))
    }
    if (value.place.state === 'ready') onPlace(value.place.value)
    else
      fetchPlace(lat, lon, ctrl.signal)
        .then((place) => {
          set({ place: { state: 'ready', value: place } })
          onPlace(place)
        })
        .catch(() => set({ place: { state: 'failed' }, history: { state: 'failed' }, sovereignty: { state: 'failed' } }))
    if (value.nearby.state !== 'ready')
      fetchNearbyFeatures(lat, lon, ctrl.signal)
        .then((n) => set({ nearby: { state: 'ready', value: n } }))
        .catch(() => set({ nearby: { state: 'ready', value: [] } }))
    return () => ctrl.abort()
  }, [key, lat, lon, attempt])

  const value = ctx.key === key ? ctx.value : (cache.get(key) ?? LOADING)
  return { ...value, retry: () => setAttempt((n) => n + 1) }
}

/** A short title for a point from its place facts. */
export function placeTitle(p: PlaceFacts | undefined): string | undefined {
  if (!p) return undefined
  if (p.island) return p.island.name
  if (p.country) return p.locality && p.locality !== p.country.name ? `${p.locality}, ${p.country.name}` : (p.region?.name ?? p.country.name)
  return p.waters[0]?.name
}
