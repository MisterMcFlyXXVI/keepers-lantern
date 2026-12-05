import { Map as MLMapCtor, Marker, setWorkerUrl, type GeoJSONSource, type Map as MLMap } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { useEffect, useLayoutEffect, useRef } from 'react'
import {
  BASE_MAPS,
  SEAMARK_LAYER_ID,
  TERMINATOR_ANCHOR,
  WIREFRAME_ONLY_LAYERS,
  WIREFRAME_SOURCES,
  buildAtlasStyle,
  type BaseMapId,
} from '../lib/basemaps'
import { TWILIGHT_BANDS, terminatorBands } from '../lib/terminator'
import { loadWireframe } from '../lib/wireframe'
import { osmAt } from '../lib/osmHit'
import { shipAt } from '../lib/vessels'
import type { WeatherState } from '../state'
import type { Theme } from '../App'

// MapLibre 6 loads its worker by URL; let Vite emit and fingerprint the file.
setWorkerUrl(maplibreWorkerUrl)

export interface LngLat {
  lng: number
  lat: number
}

interface Props {
  baseMap: BaseMapId
  sepia: boolean
  weather: WeatherState
  terminator: boolean
  theme: Theme
  selected: LngLat | null
  onSelect: (point: LngLat) => void
  onReady?: (map: MLMap | null) => void
  /** Called when the active raster base map keeps failing and has loaded nothing. */
  onBaseTrouble?: (base: BaseMapId) => void
}

const TERMINATOR_SOURCE = 'terminator'
const bandLayerId = (id: string) => `terminator-${id}`

const DUSK = {
  night: { color: '#030812', opacity: 0.15 },
  vellum: { color: '#1C232B', opacity: 0.12 },
} as const

export function Globe(props: Props) {
  const { baseMap, sepia, weather, terminator, theme, selected } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MLMap | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const readyRef = useRef(false)
  const health = useRef({ base: baseMap as BaseMapId, errors: 0, loads: 0, reported: false })

  // Keep the latest props available to the long-lived map event handlers.
  const latest = useRef(props)
  useLayoutEffect(() => {
    latest.current = props
  })

  // --- create map once ---------------------------------------------------
  useEffect(() => {
    if (!containerRef.current) return

    const map = new MLMapCtor({
      container: containerRef.current,
      // A complete inline style: tiles start loading on first paint.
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
            TERMINATOR_ANCHOR,
          )
        }
      }

      // Bundled coastlines: the wireframe globe and an always-there fallback.
      loadWireframe()
        .then((w) => {
          ;(map.getSource(WIREFRAME_SOURCES.land) as GeoJSONSource | undefined)?.setData(w.land)
          ;(map.getSource(WIREFRAME_SOURCES.coast) as GeoJSONSource | undefined)?.setData(w.coastlines)
          ;(map.getSource(WIREFRAME_SOURCES.borders) as GeoJSONSource | undefined)?.setData(w.borders)
        })
        .catch(() => {})

      readyRef.current = true
      applyAll(map)
      latest.current.onReady?.(map)
    })

    // Watch the active base map's tiles; report a base that never loads.
    map.on('error', (e) => {
      const sourceId = (e as { sourceId?: string }).sourceId
      const h = health.current
      if (sourceId !== `src-${h.base}`) return
      h.errors++
      if (!h.reported && h.loads === 0 && h.errors >= 6) {
        h.reported = true
        latest.current.onBaseTrouble?.(h.base)
      }
    })
    map.on('sourcedata', (e) => {
      if (e.sourceId === `src-${health.current.base}` && e.tile) health.current.loads++
    })

    // Development only: lets the browser tests drive the globe. Stripped from production builds.
    if (import.meta.env.DEV) Reflect.set(window, '__klMap', map)

    map.on('click', (e) => {
      // Ships are drawn on the map canvas; their own click handler opens them.
      if (shipAt(map, e.point) || osmAt(map, e.point)) return
      latest.current.onSelect({ lng: e.lngLat.lng, lat: e.lngLat.lat })
    })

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

  useEffect(() => {
    health.current = { base: baseMap, errors: 0, loads: 0, reported: false }
  }, [baseMap])

  // --- apply prop changes ------------------------------------------------
  useEffect(() => {
    const map = mapRef.current
    if (map && readyRef.current) applyAll(map)
  }, [baseMap, sepia, weather, terminator, theme])

  function applyAll(map: MLMap) {
    const { baseMap, sepia, weather, terminator, theme } = latest.current
    const active = BASE_MAPS.find((b) => b.id === baseMap)!

    for (const option of BASE_MAPS) {
      if (!option.raster) continue
      const on = option.id === baseMap
      map.setLayoutProperty(option.raster, 'visibility', on ? 'visible' : 'none')
      if (on) {
        // Archival plate: drain colour and lift contrast, then wash with sepia below.
        map.setPaintProperty(option.raster, 'raster-saturation', sepia ? -0.85 : option.id === 'voyager' ? -0.12 : 0)
        map.setPaintProperty(option.raster, 'raster-contrast', sepia ? 0.12 : 0)
        map.setPaintProperty(option.raster, 'raster-brightness-max', sepia ? 0.94 : 1)
      }
    }
    for (const id of WIREFRAME_ONLY_LAYERS) {
      map.setLayoutProperty(id, 'visibility', baseMap === 'wireframe' ? 'visible' : 'none')
    }

    const tint = !active.raster ? null : sepia ? { c: '#704A1E', o: 0.3 } : baseMap === 'voyager' ? { c: '#E8D3A6', o: 0.2 } : null
    map.setLayoutProperty('base-tint', 'visibility', tint ? 'visible' : 'none')
    if (tint) {
      map.setPaintProperty('base-tint', 'fill-color', tint.c)
      map.setPaintProperty('base-tint', 'fill-opacity', tint.o)
    }

    map.setLayoutProperty(SEAMARK_LAYER_ID, 'visibility', weather.seamarks.on ? 'visible' : 'none')
    map.setPaintProperty(SEAMARK_LAYER_ID, 'raster-opacity', weather.seamarks.opacity)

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
