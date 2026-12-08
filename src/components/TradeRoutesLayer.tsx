import type { FilterSpecification, Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import { routeInEra, TRADE_ROUTES, TRADE_STOPS } from '../data/voyages/tradeRoutes'
import { eraOn, eraYear } from '../lib/historicEra'
import { useStore } from '../lib/persisted'
import { TRADE_LAYER as LAYER, tradeAt } from '../lib/tradeRoutes'
import type { Selection } from '../state'
import { addAtlasLayer } from '../lib/basemaps'
import { registerMapClick } from '../lib/mapClick'
import { sharesPlace } from '../lib/sharedStops'

/**
 * Historic Trade & Spice Routes on the globe: sea legs in dashed antique gold,
 * caravan legs in dashed terracotta, and a small engraved waystation marker at
 * each stop. A route shows under the Historic Era Slider only in the years it
 * was in use; a waystation reached by search or Surprise Me still shows its
 * route while it is open. A tap on a marker opens its reading; a tap on a line
 * opens the route's first waystation.
 */

const GOLD = '#C9A24A'
const TERRACOTTA = '#C0673E'
const GROUND = '#0B131E'

const SRC = { lines: 'trade-lines', stops: 'trade-stops' } as const
const ALL_LAYERS = [LAYER.casing, LAYER.sea, LAYER.land, LAYER.hit, LAYER.selected, LAYER.stop, LAYER.name]
const STOP_ICON = 'trade-waystation'
const nameId = (id: string) => `trade-n-${id}`

/** A waystation: a brass compass-rose bead with a tiny amphora. */
function stopSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.6" fill="${GROUND}" fill-opacity=".9" stroke="${GOLD}" stroke-width="1.5"/>
    <circle cx="12" cy="12" r="8.6" fill="none" stroke="${TERRACOTTA}" stroke-width=".7" stroke-dasharray="1.6 1.2"/>
    <path d="M10.4 6.6h3.2M11 6.6v1.6c-2.4.9-3.2 3-2.6 5.4.4 1.8 1.6 3.2 3.6 4.2 2-1 3.2-2.4 3.6-4.2.6-2.4-.2-4.5-2.6-5.4V6.6" fill="${GOLD}" stroke="${GOLD}" stroke-width=".8" stroke-linejoin="round"/>
    <path d="M9.2 11.4h5.6" stroke="${GROUND}" stroke-width=".8"/>
  </svg>`
}

function textImage(text: string) {
  const ratio = 2
  const font = `italic 600 ${10.5 * ratio}px Georgia, 'Times New Roman', serif`
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = font
  const width = Math.ceil(g.measureText(text).width) + 10 * ratio
  const height = 17 * ratio
  c.width = width
  c.height = height
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 3 * ratio
  g.strokeStyle = 'rgba(8, 14, 24, 0.78)'
  g.strokeText(text, width / 2, 8.5 * ratio)
  g.fillStyle = '#EAD7A4'
  g.fillText(text, width / 2, 8.5 * ratio)
  return { image: g.getImageData(0, 0, width, height), ratio }
}

function lines(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: TRADE_ROUTES.flatMap((r) =>
      r.legs.map((leg) => ({
        type: 'Feature' as const,
        properties: { route: r.id, mode: leg.mode, first: r.stops[0] },
        geometry: { type: 'LineString' as const, coordinates: leg.path },
      })),
    ),
  }
}

function stops(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: TRADE_STOPS.map((s) => ({
      type: 'Feature' as const,
      properties: { id: s.id, route: s.routeId, name: nameId(s.id), shared: sharesPlace(s.id) },
      geometry: { type: 'Point' as const, coordinates: [s.lon, s.lat] },
    })),
  }
}

interface Props {
  map: MLMap
  on: boolean
  selection: Selection | null
  onSelect: (s: Selection) => void
}

export function TradeRoutesLayer({ map, on, selection, onSelect }: Props) {
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const ready = useRef(false)
  const apply = useRef<() => void>(() => {})
  const selected = selection?.kind === 'maritime' ? TRADE_STOPS.find((s) => s.id === selection.id) : undefined

  // ---- sources, artwork and layers, once per map ------------------------------
  useEffect(() => {
    let disposed = false
    for (const s of TRADE_STOPS) {
      if (map.hasImage(nameId(s.id))) continue
      const { image, ratio } = textImage(s.name)
      map.addImage(nameId(s.id), image, { pixelRatio: ratio })
    }
    map.addSource(SRC.lines, { type: 'geojson', data: lines() })
    map.addSource(SRC.stops, { type: 'geojson', data: stops() })
    addAtlasLayer(map, {
      id: LAYER.casing,
      type: 'line',
      source: SRC.lines,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': 'rgba(8, 14, 24, 0.5)', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 3, 8, 5.5] },
    })
    addAtlasLayer(map, {
      id: LAYER.sea,
      type: 'line',
      source: SRC.lines,
      filter: ['==', ['get', 'mode'], 'sea'],
      layout: { 'line-join': 'round' },
      paint: { 'line-color': GOLD, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 8, 2.6], 'line-dasharray': [3, 2] },
    })
    addAtlasLayer(map, {
      id: LAYER.land,
      type: 'line',
      source: SRC.lines,
      filter: ['==', ['get', 'mode'], 'land'],
      layout: { 'line-join': 'round' },
      paint: { 'line-color': TERRACOTTA, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.6, 8, 2.8], 'line-dasharray': [1.2, 1.6] },
    })
    // A wide, invisible line so a finger can tap a route.
    addAtlasLayer(map, { id: LAYER.hit, type: 'line', source: SRC.lines, paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 14 } })
    addAtlasLayer(map, {
      id: LAYER.selected,
      type: 'circle',
      source: SRC.stops,
      filter: ['==', ['get', 'id'], ''],
      paint: { 'circle-radius': 15, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#E9C46A', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'map' },
    })

    const img = new Image(48, 48)
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(stopSvg())}`
    void img.decode().then(() => {
      if (disposed || map.getLayer(LAYER.stop)) return
      if (!map.hasImage(STOP_ICON)) map.addImage(STOP_ICON, img, { pixelRatio: 2 })
      addAtlasLayer(map, {
        id: LAYER.stop,
        type: 'symbol',
        source: SRC.stops,
        // A stop on the same spot as another atlas pin hangs just beneath it, so the two don't stack.
        layout: { 'icon-image': STOP_ICON, 'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 5, 0.8, 10, 1], 'icon-allow-overlap': true, 'icon-anchor': ['case', ['get', 'shared'], 'top', 'center'] },
      })
      addAtlasLayer(map, {
        id: LAYER.name,
        type: 'symbol',
        source: SRC.stops,
        minzoom: 3.5,
        layout: { 'icon-image': ['get', 'name'], 'icon-anchor': 'left', 'icon-offset': ['case', ['get', 'shared'], ['literal', [13, 12]], ['literal', [13, 0]]], 'icon-allow-overlap': false, 'icon-padding': 2 },
        paint: { 'icon-opacity': ['interpolate', ['linear'], ['zoom'], 3.5, 0, 4, 0.95] },
      })
      ready.current = true
      apply.current()
    })

    return () => {
      disposed = true
      ready.current = false
      if (!map.style) return
      for (const id of ALL_LAYERS) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of Object.values(SRC)) if (map.getSource(id)) map.removeSource(id)
    }
  }, [map])

  // ---- what shows: the switch, the Era Slider, and what is open -------------------
  const selectedId = selected?.id ?? null
  const selectedRoute = selected?.routeId ?? null
  useEffect(() => {
    apply.current = () => {
      const routes = TRADE_ROUTES.filter((r) => r.id === selectedRoute || (on && routeInEra(r, era, year))).map((r) => r.id)
      const show: FilterSpecification = ['in', ['get', 'route'], ['literal', routes]]
      for (const id of ALL_LAYERS) {
        if (!map.getLayer(id)) continue
        if (id === LAYER.selected) map.setFilter(id, ['==', ['get', 'id'], selectedId ?? ''])
        else if (id === LAYER.sea || id === LAYER.land) map.setFilter(id, ['all', ['==', ['get', 'mode'], id === LAYER.sea ? 'sea' : 'land'], show])
        else map.setFilter(id, show)
      }
    }
    apply.current()
  }, [map, on, era, year, selectedId, selectedRoute])

  // ---- taps --------------------------------------------------------------------
  useEffect(() => {
    let pointing = false
    const move = (e: { point: { x: number; y: number } }) => {
      if (!ready.current) return
      const over = !!tradeAt(map, e.point)
      if (over === pointing) return
      pointing = over
      map.getCanvas().style.cursor = over ? 'pointer' : ''
    }
    // Clicks come through Globe's single hit pass (lib/mapClick).
    const unregister = registerMapClick([LAYER.stop, LAYER.hit], 4, (f) => {
      const id = (f.layer.id === LAYER.stop ? f.properties?.id : f.properties?.first) as string | undefined
      if (id) onSelect({ kind: 'maritime', id })
    })
    map.on('mousemove', move)
    return () => {
      unregister()
      map.off('mousemove', move)
      if (pointing) map.getCanvas().style.cursor = ''
    }
  }, [map, onSelect])

  return null
}
