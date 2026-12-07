import { Map as MLMapCtor, Marker, setWorkerUrl, type GeoJSONSource, type Map as MLMap } from 'maplibre-gl'
import maplibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { NO_OP, pickAt, registerMapClick } from '../lib/mapClick'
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
import { ANTIQUE_LABEL_PREFIX, ANTIQUE_LAYERS, antiqueLabelImage } from '../lib/antique'
import { TWILIGHT_BANDS, terminatorBands } from '../lib/terminator'
import { ensureVectorBase, showVectorBase, vectorBaseReady } from '../lib/vectorBase'
import { loadWireframe } from '../lib/wireframe'
import { OSM_HIT_LAYERS } from '../lib/osmHit'
import { SHIP_LAYER } from '../lib/vessels'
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

/**
 * Keeps the map credits out of the compass rose's way. On a phone MapLibre opens the
 * compact credits box at first load and only folds it on the first drag; here it is
 * folded as soon as the map has settled, and while it is open its height is published
 * as --kl-attrib-h so the compass (and the install banner) rise above it.
 */
function watchAttribution(map: MLMap): () => void {
  const root = document.documentElement.style
  const box = () => map.getContainer().querySelector<HTMLElement>('.maplibregl-ctrl-attrib')
  const publish = () => {
    const el = box()
    const r = el?.getBoundingClientRect()
    // Only a box that reaches the left-hand corner, where the compass stands, matters.
    const h = el && r && r.height > 30 && r.left < 90 ? Math.ceil(r.height) + 10 : 0
    if (h) root.setProperty('--kl-attrib-h', `${h}px`)
    else root.removeProperty('--kl-attrib-h')
  }
  const fold = () => {
    const el = box()
    if (el && el.classList.contains('maplibregl-compact')) el.classList.remove('maplibregl-compact-show')
    publish()
  }
  map.once('idle', fold)
  const ro = new ResizeObserver(publish)
  const mo = new MutationObserver(publish)
  const attach = () => {
    const el = box()
    if (!el) return
    ro.observe(el)
    mo.observe(el, { attributes: true, attributeFilter: ['class', 'open'] })
  }
  map.once('load', attach)
  attach()
  window.addEventListener('resize', publish)
  return () => {
    ro.disconnect()
    mo.disconnect()
    window.removeEventListener('resize', publish)
    root.removeProperty('--kl-attrib-h')
  }
}

export function Globe(props: Props) {
  const { baseMap, sepia, weather, terminator, theme, selected } = props
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MLMap | null>(null)
  const markerRef = useRef<Marker | null>(null)
  const readyRef = useRef(false)
  const health = useRef({ base: baseMap as BaseMapId, errors: 0, loads: 0, reported: false })
  /** Vector bases that could not be drawn this session: their fallback shows instead. */
  const vectorFailed = useRef(new Set<BaseMapId>())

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
      maxPitch: 75,
      attributionControl: { compact: true },
      canvasContextAttributes: { antialias: true },
    })
    mapRef.current = map
    const stopAttribution = watchAttribution(map)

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

    // Engraved sea names on the Antiquarian globe are drawn the first time they are needed.
    map.on('styleimagemissing', (e) => {
      if (!e.id.startsWith(ANTIQUE_LABEL_PREFIX) || map.hasImage(e.id)) return
      const { image, ratio } = antiqueLabelImage(e.id.slice(ANTIQUE_LABEL_PREFIX.length))
      map.addImage(e.id, image, { pixelRatio: ratio })
    })

    // Watch the active base map's tiles. A vector base whose tiles never arrive falls
    // back; a raster base (or fallback) that never loads is reported.
    const watched = (sourceId: string | undefined) => {
      const base = BASE_MAPS.find((b) => b.id === health.current.base)!
      if (!sourceId) return false
      if (base.vector && !vectorFailed.current.has(base.id)) return sourceId.startsWith('ofm-')
      if (base.vector) return base.fallbackRaster ? sourceId === 'src-lightgray' : false
      return sourceId === `src-${base.id}`
    }
    map.on('error', (e) => {
      const sourceId = (e as { sourceId?: string }).sourceId
      const h = health.current
      if (!watched(sourceId)) return
      h.errors++
      const base = BASE_MAPS.find((b) => b.id === h.base)!
      // A zoomed-out globe asks for only a handful of vector tiles; three failures with none drawn is enough.
      const limit = base.vector && !vectorFailed.current.has(base.id) ? 3 : 6
      if (h.reported || h.loads > 0 || h.errors < limit) return
      if (base.vector && !vectorFailed.current.has(base.id)) {
        // OpenFreeMap's tiles are not arriving: switch to the fallback and watch that.
        vectorFailed.current.add(base.id)
        health.current = { base: base.id, errors: 0, loads: 0, reported: false }
        applyAll(map)
        if (!base.fallbackRaster) {
          health.current.reported = true
          latest.current.onBaseTrouble?.(base.id)
        }
        return
      }
      h.reported = true
      latest.current.onBaseTrouble?.(h.base)
    })
    map.on('sourcedata', (e) => {
      if (e.tile && watched(e.sourceId)) health.current.loads++
    })

    // Development only: lets the browser tests drive the globe. Stripped from production builds.
    if (import.meta.env.DEV) Reflect.set(window, '__klMap', map)

    // One hit pass per click for every clickable layer (lib/mapClick). Ships and OSM features
    // open through their own layers, so here they only keep the tap from reaching the sea.
    const unregisterOwn = [registerMapClick([SHIP_LAYER], 0, NO_OP), registerMapClick(OSM_HIT_LAYERS, 1, NO_OP)]
    map.on('click', (e) => {
      const hit = pickAt(map, e.point)
      if (hit) hit.target.handle(hit.feature, e)
      else latest.current.onSelect({ lng: e.lngLat.lng, lat: e.lngLat.lat })
    })

    // LiveSunlightLayer keeps the terminator bands current (live, or a scrubbed time).
    return () => {
      readyRef.current = false
      latest.current.onReady?.(null)
      markerRef.current = null
      for (const off of unregisterOwn) off()
      stopAttribution()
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

    // A vector base draws its OpenFreeMap layers once they are in; until then, or if
    // OpenFreeMap cannot be reached, its fallback shows (Esri Light Gray for Vellum
    // Chart; the bundled Natural Earth globe underneath everything for Night Watch).
    const vector = active.vector && !vectorFailed.current.has(active.id) ? active.vector : null
    const vectorShown = !!vector && vectorBaseReady(map, vector)
    showVectorBase(map, vectorShown ? vector : null)
    if (vector && !vectorShown) {
      void ensureVectorBase(map, vector).then((ok) => {
        if (!ok) vectorFailed.current.add(active.id)
        if (latest.current.baseMap === active.id) {
          if (!ok && !active.fallbackRaster) latest.current.onBaseTrouble?.(active.id)
          applyAll(map)
        }
      })
    }
    const fallback = active.fallbackRaster && vectorFailed.current.has(active.id) ? active.fallbackRaster : null
    const rasterOn = active.raster ?? fallback

    for (const id of new Set(BASE_MAPS.flatMap((b) => [b.raster, b.fallbackRaster]).filter((x): x is string => !!x))) {
      const on = id === rasterOn
      map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none')
      if (on) {
        // Archival plate: drain colour and lift contrast, then wash with sepia below.
        map.setPaintProperty(id, 'raster-saturation', sepia ? -0.85 : fallback ? -0.3 : 0)
        map.setPaintProperty(id, 'raster-contrast', sepia ? 0.12 : 0)
        map.setPaintProperty(id, 'raster-brightness-max', sepia ? 0.94 : 1)
      }
    }
    for (const id of WIREFRAME_ONLY_LAYERS) {
      map.setLayoutProperty(id, 'visibility', baseMap === 'wireframe' ? 'visible' : 'none')
    }
    for (const id of ANTIQUE_LAYERS) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', baseMap === 'antique' ? 'visible' : 'none')
    }

    const tint = !rasterOn ? null : sepia ? { c: '#704A1E', o: 0.3 } : fallback ? { c: '#E8D3A6', o: 0.28 } : null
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
