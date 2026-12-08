import type { FilterSpecification, Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import { AVIATION_FLIGHTS, AVIATION_STOPS, flightInEra } from '../data/voyages/aviationRoutes'
import { AVIATION_LAYER as LAYER, aviationAt, flightLines } from '../lib/aviation'
import { eraOn, eraYear } from '../lib/historicEra'
import { useStore } from '../lib/persisted'
import type { Selection } from '../state'
import { addAtlasLayer } from '../lib/basemaps'
import { registerMapClick } from '../lib/mapClick'
import { sharesPlace } from '../lib/sharedStops'

/**
 * Historic Aviation Crossings on the globe: each flight as dashed silver-gold
 * great-circle arcs, lifted off the chart by a soft offset shadow so they read
 * as flown above it, with an engraved airfield pin at each named stop. A leg
 * never completed (Earhart's last) is drawn as a fainter dotted course, and
 * the Howland and Nikumaroro search zones as dotted, hatched areas. A flight
 * shows under the Historic Era Slider only in its own year; a stop reached by
 * search or a tour still shows its flight while it is open.
 */

const SILVER = '#D9D4C7'
const GOLD = '#D8B25A'
const GROUND = '#0B131E'

const SRC = { lines: 'aviation-lines', stops: 'aviation-stops', zones: 'aviation-zones' } as const
const ALL_LAYERS = [LAYER.zoneFill, LAYER.zoneLine, LAYER.shadow, LAYER.casing, LAYER.flown, LAYER.lost, LAYER.hit, LAYER.selected, LAYER.stop, LAYER.name]
const STOP_ICON = 'aviation-airfield'
const HATCH = 'aviation-hatch'
const nameId = (id: string) => `aviation-n-${id}`

/** An airfield: a silver ring on a dark bead with a small gold aeroplane. */
function stopSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.6" fill="${GROUND}" fill-opacity=".9" stroke="${SILVER}" stroke-width="1.5"/>
    <circle cx="12" cy="12" r="8.6" fill="none" stroke="${GOLD}" stroke-width=".7" stroke-dasharray="2.4 1.4"/>
    <path d="M12 5.4c.6 0 .9.6.9 1.3v3.4l4.9 2.9v1.4l-4.9-1.5v3.1l1.4 1.1v1.1L12 17.6l-2.3.6v-1.1l1.4-1.1v-3.1l-4.9 1.5v-1.4l4.9-2.9V6.7c0-.7.3-1.3.9-1.3z" fill="${GOLD}" stroke="${GOLD}" stroke-width=".3" stroke-linejoin="round"/>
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
  g.fillStyle = '#ECE6D6'
  g.fillText(text, width / 2, 8.5 * ratio)
  return { image: g.getImageData(0, 0, width, height), ratio }
}

/** A light diagonal hatch in silver and gold, for the search zones. */
function hatchPattern() {
  const ratio = 2
  const size = 12 * ratio
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const g = c.getContext('2d')!
  const stroke = (color: string, alpha: number, dir: 1 | -1) => {
    g.globalAlpha = alpha
    g.strokeStyle = color
    g.lineWidth = 1 * ratio
    g.beginPath()
    for (const o of [-size, 0, size]) {
      if (dir === 1) {
        g.moveTo(o, size)
        g.lineTo(o + size, 0)
      } else {
        g.moveTo(o, 0)
        g.lineTo(o + size, size)
      }
    }
    g.stroke()
  }
  stroke(SILVER, 0.26, 1)
  stroke(GOLD, 0.2, -1)
  return { image: g.getImageData(0, 0, size, size), ratio }
}

function lines(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: AVIATION_FLIGHTS.flatMap((f) => {
      const { flown, lost } = flightLines(f)
      const first = f.path.find((p): p is string => typeof p === 'string')
      const out = [{ type: 'Feature' as const, properties: { flight: f.id, part: 'flown', first }, geometry: { type: 'LineString' as const, coordinates: flown } }]
      if (lost.length > 1) out.push({ type: 'Feature' as const, properties: { flight: f.id, part: 'lost', first: f.lostAfter ?? first }, geometry: { type: 'LineString' as const, coordinates: lost } })
      return out
    }),
  }
}

function stops(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: AVIATION_STOPS.map((s) => ({
      type: 'Feature' as const,
      properties: { id: s.id, flight: s.flightId, name: nameId(s.id), shared: sharesPlace(s.id) },
      geometry: { type: 'Point' as const, coordinates: [s.lon, s.lat] },
    })),
  }
}

function zones(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: AVIATION_FLIGHTS.flatMap((f) =>
      (f.zones ?? []).map((z) => ({
        type: 'Feature' as const,
        // A tap inside a zone opens the flight's last named stop.
        properties: { flight: f.id, label: z.label, stop: [...f.path].reverse().find((p): p is string => typeof p === 'string') },
        geometry: { type: 'Polygon' as const, coordinates: z.coordinates },
      })),
    ),
  }
}

interface Props {
  map: MLMap
  on: boolean
  selection: Selection | null
  onSelect: (s: Selection) => void
}

export function AviationLayer({ map, on, selection, onSelect }: Props) {
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const ready = useRef(false)
  const apply = useRef<() => void>(() => {})
  const selected = selection?.kind === 'maritime' ? AVIATION_STOPS.find((s) => s.id === selection.id) : undefined

  // ---- sources, artwork and layers, once per map ------------------------------
  useEffect(() => {
    let disposed = false
    for (const s of AVIATION_STOPS) {
      if (map.hasImage(nameId(s.id))) continue
      const { image, ratio } = textImage(s.name)
      map.addImage(nameId(s.id), image, { pixelRatio: ratio })
    }
    if (!map.hasImage(HATCH)) {
      const { image, ratio } = hatchPattern()
      map.addImage(HATCH, image, { pixelRatio: ratio })
    }
    map.addSource(SRC.zones, { type: 'geojson', data: zones() })
    map.addSource(SRC.lines, { type: 'geojson', data: lines() })
    map.addSource(SRC.stops, { type: 'geojson', data: stops() })
    addAtlasLayer(map, { id: LAYER.zoneFill, type: 'fill', source: SRC.zones, paint: { 'fill-pattern': HATCH, 'fill-opacity': 1, 'fill-antialias': false } })
    addAtlasLayer(map, {
      id: LAYER.zoneLine,
      type: 'line',
      source: SRC.zones,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': SILVER, 'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.2, 10, 2], 'line-dasharray': [1.2, 2.4] },
    })
    // The arc's shadow on the chart below, offset down and to the right: the flight reads as above the map.
    addAtlasLayer(map, {
      id: LAYER.shadow,
      type: 'line',
      source: SRC.lines,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: {
        'line-color': 'rgba(4, 8, 14, 0.42)',
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2.4, 8, 4],
        'line-blur': 2.5,
        'line-translate': [3, 5],
      },
    })
    addAtlasLayer(map, {
      id: LAYER.casing,
      type: 'line',
      source: SRC.lines,
      filter: ['==', ['get', 'part'], 'flown'],
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': 'rgba(8, 14, 24, 0.5)', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 3, 8, 5] },
    })
    addAtlasLayer(map, {
      id: LAYER.flown,
      type: 'line',
      source: SRC.lines,
      filter: ['==', ['get', 'part'], 'flown'],
      layout: { 'line-join': 'round' },
      paint: {
        'line-color': ['interpolate', ['linear'], ['zoom'], 1, GOLD, 6, SILVER],
        'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 8, 2.4],
        'line-dasharray': [4, 2.2],
      },
    })
    addAtlasLayer(map, {
      id: LAYER.lost,
      type: 'line',
      source: SRC.lines,
      filter: ['==', ['get', 'part'], 'lost'],
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': SILVER, 'line-opacity': 0.7, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.2, 8, 2], 'line-dasharray': [0.6, 2.2] },
    })
    // A wide, invisible line so a finger can tap a flight.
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
  const selectedFlight = selected?.flightId ?? null
  useEffect(() => {
    apply.current = () => {
      const flights = AVIATION_FLIGHTS.filter((f) => f.id === selectedFlight || (on && flightInEra(f, era, year))).map((f) => f.id)
      const show: FilterSpecification = ['in', ['get', 'flight'], ['literal', flights]]
      for (const id of ALL_LAYERS) {
        if (!map.getLayer(id)) continue
        if (id === LAYER.selected) map.setFilter(id, ['==', ['get', 'id'], selectedId ?? ''])
        else if (id === LAYER.casing || id === LAYER.flown) map.setFilter(id, ['all', ['==', ['get', 'part'], 'flown'], show])
        else if (id === LAYER.lost) map.setFilter(id, ['all', ['==', ['get', 'part'], 'lost'], show])
        else map.setFilter(id, show)
      }
    }
    apply.current()
  }, [map, on, era, year, selectedId, selectedFlight])

  // ---- taps --------------------------------------------------------------------
  useEffect(() => {
    let pointing = false
    const move = (e: { point: { x: number; y: number } }) => {
      if (!ready.current) return
      const over = !!aviationAt(map, e.point)
      if (over === pointing) return
      pointing = over
      map.getCanvas().style.cursor = over ? 'pointer' : ''
    }
    // Clicks come through Globe's single hit pass (lib/mapClick).
    const unregister = registerMapClick([LAYER.stop, LAYER.hit, LAYER.zoneFill], 5, (f) => {
      const p = f.properties ?? {}
      const id = (f.layer.id === LAYER.stop ? p.id : f.layer.id === LAYER.hit ? p.first : p.stop) as string | undefined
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
