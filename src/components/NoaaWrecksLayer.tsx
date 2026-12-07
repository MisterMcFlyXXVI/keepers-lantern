import type { Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import { addAtlasLayer } from '../lib/basemaps'
import { registerMapClick } from '../lib/mapClick'
import { cellsFor, cellWrecks, NOAA_MIN_ZOOM, noaaWrecksRetry, noaaWrecksStatus, wreckTags, type NoaaWreck } from '../lib/noaaWrecks'
import { useStore } from '../lib/persisted'
import type { Selection } from '../state'

/**
 * Official NOAA Charted Wrecks: the Office of Coast Survey's wrecks and
 * obstructions for U.S. coasts and the Great Lakes, loaded for the view from
 * zoom 7. Named wrecks are drawn larger than unnamed ones and obstructions.
 * A tap opens the wreck's reading, with NOAA's own history notes.
 *
 * The switch carries a plain status line: too far out, loading, how many are
 * in this view (and when a busy square was cut at NOAA's 1,000-record page),
 * or a failure with a Try again button.
 */

const SRC = 'noaa-wrecks'
const LAYER = { dot: 'noaa-wreck-dot', selected: 'noaa-wreck-selected' } as const
const COLOR = '#7FC4D9'

interface Props {
  map: MLMap
  on: boolean
  selection: Selection | null
  onSelect: (s: Selection) => void
}

const empty: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] }

export function NoaaWrecksLayer({ map, on, selection, onSelect }: Props) {
  const wrecks = useRef(new Map<string, NoaaWreck>())
  const retry = useStore(noaaWrecksRetry)

  useEffect(() => {
    if (!on) {
      noaaWrecksStatus.set({ state: 'off' })
      return
    }
    wrecks.current.clear()
    map.addSource(SRC, { type: 'geojson', data: empty })
    addAtlasLayer(map, {
      id: LAYER.dot,
      type: 'circle',
      source: SRC,
      minzoom: NOAA_MIN_ZOOM,
      paint: {
        'circle-radius': ['case', ['get', 'named'], ['interpolate', ['linear'], ['zoom'], 7, 3.5, 12, 6], ['interpolate', ['linear'], ['zoom'], 7, 2, 12, 3.5]],
        'circle-color': ['case', ['get', 'named'], COLOR, 'rgba(127,196,217,0.55)'],
        'circle-stroke-color': '#0B131E',
        'circle-stroke-width': 1,
        'circle-pitch-alignment': 'map',
      },
    })
    addAtlasLayer(map, {
      id: LAYER.selected,
      type: 'circle',
      source: SRC,
      filter: ['==', ['get', 'id'], ''],
      paint: { 'circle-radius': 10, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#E9C46A', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'map' },
    })

    let live = true
    let timer = 0
    const draw = () => {
      const src = map.getSource(SRC) as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined
      src?.setData?.({
        type: 'FeatureCollection',
        features: [...wrecks.current.values()].map((w) => ({
          type: 'Feature' as const,
          properties: { id: `noaa/${w.id}`, named: !!w.name },
          geometry: { type: 'Point' as const, coordinates: [w.lon, w.lat] },
        })),
      })
    }
    const load = () => {
      if (!live) return
      if (map.getZoom() < NOAA_MIN_ZOOM) {
        noaaWrecksStatus.set({ state: 'ready', detail: `Zoom in past ${NOAA_MIN_ZOOM}× to see NOAA’s wrecks.` })
        return
      }
      const b = map.getBounds()
      const view = cellsFor([b.getWest(), b.getSouth(), b.getEast(), b.getNorth()])
      noaaWrecksStatus.set({ state: 'loading' })
      let added = 0
      let failed = 0
      let truncated = false
      let pending = view.length
      for (const [w, s] of view) {
        void cellWrecks(w, s).then((cell) => {
          if (!live) return
          if (cell.failed) failed += 1
          if (cell.truncated) truncated = true
          for (const x of cell.wrecks) wrecks.current.set(x.id, x)
          added += cell.wrecks.length
          // Keep the map light: forget the oldest beyond a few thousand.
          while (wrecks.current.size > 4000) wrecks.current.delete(wrecks.current.keys().next().value as string)
          pending -= 1
          if (pending > 0) return
          draw()
          if (added === 0 && failed === view.length) {
            noaaWrecksStatus.set({ state: 'unavailable', detail: 'NOAA’s wreck service isn’t answering just now.' })
            return
          }
          noaaWrecksStatus.set({
            state: 'ready',
            detail:
              added === 0
                ? 'No NOAA wrecks in this view — pan along the coast or zoom in.'
                : `${added.toLocaleString()} wrecks in this view${truncated ? ' · a busy square was cut at 1,000, so zoom in for the rest' : ''} · NOAA Office of Coast Survey`,
          })
        })
      }
    }
    const onMove = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(load, 400)
    }
    draw()
    load()
    map.on('moveend', onMove)
    const unregister = registerMapClick([LAYER.dot], 3, (f) => {
      const id = String(f.properties?.id ?? '').slice(5)
      const w = wrecks.current.get(id)
      if (w) onSelect({ kind: 'osm', layer: 'wreck', id: `noaa/${w.id}`, lng: w.lon, lat: w.lat, name: w.name ?? undefined, tags: wreckTags(w) })
    })
    return () => {
      live = false
      window.clearTimeout(timer)
      unregister()
      map.off('moveend', onMove)
      if (!map.style) return
      for (const id of Object.values(LAYER)) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SRC)) map.removeSource(SRC)
    }
  }, [map, on, onSelect, retry])

  const selectedId = selection?.kind === 'osm' && selection.id.startsWith('noaa/') ? selection.id : ''
  useEffect(() => {
    if (map.getLayer(LAYER.selected)) map.setFilter(LAYER.selected, ['==', ['get', 'id'], selectedId])
  }, [map, on, selectedId])

  return null
}
