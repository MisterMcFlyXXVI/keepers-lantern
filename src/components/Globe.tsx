import { Map as MLMapCtor, Marker, setWorkerUrl, type GeoJSONSource, type Map as MLMap } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { BASE_MAPS, SEAMARK_LAYER_ID, buildAtlasStyle, type BaseMapId } from '../lib/basemaps'
import { TWILIGHT_BANDS, terminatorBands } from '../lib/terminator'
import type { Theme } from '../App'

export interface LngLat {
  lng: number
  lat: number
}

interface Props {
  baseMap: BaseMapId
  seamarks: boolean
  terminator: boolean
  theme: Theme
  selected: LngLat | null
  onSelect: (point: LngLat) => void
  onReady?: (map: MLMap | null) => void
}

// MapLibre 6 loads its worker by URL; let Vite emit and fingerprint the file.
setWorkerUrl(maplibreWorkerUrl)

const TERMINATOR_SOURCE = 'terminator'
const bandLayerId = (id: string) => `terminator-${id}`

const DUSK = {
  night: { color: '#030812', opacity: 0.15 },
  vellum: { color: '#1C232B', opacity: 0.12 },
} as const

export function Globe({ baseMap, seamarks, terminator, theme, selected, onSelect, onReady }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MLMap | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const readyRef = useRef(false)

  // Keep the latest props available to the one-time style.load handler.
  const latest = useRef({ baseMap, seamarks, terminator, theme, onSelect, onReady })
  useLayoutEffect(() => {
    latest.current = { baseMap, seamarks, terminator, theme, onSelect, onReady }
  })

  // --- create map once ---------------------------------------------------
  useEffect(() => {
    if (!containerRef.current) return

    const map = new MLMapCtor({
      container: containerRef.current,
      style: buildAtlasStyle(latest.current.baseMap),
      center: [-28, 30],
      zoom: 1.6,
      minZoom: 0.8,
      maxPitch: 70,
      attributionControl: { compact: true },
      canvasContextAttributes: { antialias: true },
    })
    mapRef.current = map

    map.on('style.load', () => {
      map.setProjection({ type: 'globe' })

      if (!map.getSource(TERMINATOR_SOURCE)) {
        map.addSource(TERMINATOR_SOURCE, { type: 'geojson', data: terminatorBands(new Date()) })
        for (const band of TWILIGHT_BANDS) {
          map.addLayer(
            {
              id: bandLayerId(band.id),
              type: 'fill',
              source: TERMINATOR_SOURCE,
              filter: ['==', ['get', 'band'], band.id],
              paint: { 'fill-antialias': false },
            },
            SEAMARK_LAYER_ID,
          )
        }
      }
      readyRef.current = true
      applyAll(map)
      latest.current.onReady?.(map)
    })

    map.on('click', (e) => latest.current.onSelect({ lng: e.lngLat.lng, lat: e.lngLat.lat }))

    // Refresh the solar terminator once a minute.
    const timer = window.setInterval(() => {
      const src = map.getSource(TERMINATOR_SOURCE) as GeoJSONSource | undefined
      src?.setData(terminatorBands(new Date()))
    }, 60_000)

    return () => {
      window.clearInterval(timer)
      readyRef.current = false
      latest.current.onReady?.(null)
      markerRef.current = null
      map.remove()
      mapRef.current = null
    }
  }, [])

  // --- apply prop changes ------------------------------------------------
  useEffect(() => {
    const map = mapRef.current
    if (map && readyRef.current) applyAll(map)
  }, [baseMap, seamarks, terminator, theme])

  function applyAll(map: MLMap) {
    const { baseMap, seamarks, terminator, theme } = latest.current
    for (const option of BASE_MAPS) {
      map.setLayoutProperty(option.id, 'visibility', option.id === baseMap ? 'visible' : 'none')
    }
    map.setLayoutProperty(SEAMARK_LAYER_ID, 'visibility', seamarks ? 'visible' : 'none')
    const dusk = DUSK[theme]
    for (const band of TWILIGHT_BANDS) {
      const id = bandLayerId(band.id)
      map.setLayoutProperty(id, 'visibility', terminator ? 'visible' : 'none')
      map.setPaintProperty(id, 'fill-color', dusk.color)
      map.setPaintProperty(id, 'fill-opacity', dusk.opacity)
    }
  }

  // --- selection marker --------------------------------------------------
  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    if (!selected) {
      markerRef.current?.remove()
      markerRef.current = null
      return
    }
    if (!markerRef.current) {
      const el = document.createElement('div')
      el.className = 'kl-marker'
      markerRef.current = new Marker({ element: el })
    }
    markerRef.current.setLngLat([selected.lng, selected.lat]).addTo(map)
  }, [selected])

  return (
    <div className="kl-starfield absolute inset-0">
      <div
        ref={containerRef}
        // Inline style: MapLibre's own CSS sets position: relative on this node.
        style={{ position: 'absolute', inset: 0 }}
        role="application"
        aria-label="Interactive 3D globe. Select any point to open its reading."
      />
    </div>
  )
}
