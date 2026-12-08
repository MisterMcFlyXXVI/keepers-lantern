import type { Map as MLMap } from 'maplibre-gl'
import { useEffect } from 'react'
import { FLOW_COLOR, OCEAN_FLOWS } from '../data/earth/oceanCurrents'
import { DASHES, FLOW_HIT_LAYER, FLOW_SOURCE, currentAt } from '../lib/currents'
import { registerMapClick } from '../lib/mapClick'

/**
 * Trade Winds & Currents: the great currents as animated dashed streamlines
 * (warm in amber and coral, cold in cyan and slate) and the wind belts as fine
 * brass lines with arrows. Tapping one opens its reading. Everything is bundled:
 * no tiles or network.
 */

const LINE = 'ocean-flow-line'
const GLOW = 'ocean-flow-glow'
const ARROWS = 'ocean-flow-arrows'
const ARROW_IMAGE = 'kl-flow-arrow'
const LAYERS = [GLOW, LINE, ARROWS, FLOW_HIT_LAYER]


/** A small brass chevron, drawn on a canvas so no sprite sheet is needed. */
function arrowImage(): ImageData {
  const size = 24
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  g.strokeStyle = 'rgba(11,19,30,0.75)'
  g.lineWidth = 4.2
  g.lineCap = 'round'
  g.lineJoin = 'round'
  const chevron = () => {
    g.beginPath()
    g.moveTo(8, 6)
    g.lineTo(16, 12)
    g.lineTo(8, 18)
    g.stroke()
  }
  chevron()
  g.strokeStyle = FLOW_COLOR.wind
  g.lineWidth = 2.2
  chevron()
  return g.getImageData(0, 0, size, size)
}

const COLOR = ['match', ['get', 'kind'], 'warm', FLOW_COLOR.warm, 'cold', FLOW_COLOR.cold, 'wind', FLOW_COLOR.wind, FLOW_COLOR.calm] as unknown as string

export function OceanCurrentsLayer({
  map,
  on,
  opacity = 1,
  selectedId,
  onSelect,
}: {
  map: MLMap
  on: boolean
  /** 0–1, from the Live Scientific Overlays slider. */
  opacity?: number
  selectedId: string | null
  onSelect: (id: string, lng: number, lat: number) => void
}) {
  // Add the source and layers once.
  useEffect(() => {
    if (!map.getSource(FLOW_SOURCE)) {
      map.addSource(FLOW_SOURCE, {
        type: 'geojson',
        data: {
          type: 'FeatureCollection',
          features: OCEAN_FLOWS.flatMap((f) =>
            f.lines.map((line) => ({
              type: 'Feature' as const,
              properties: { id: f.id, kind: f.kind, name: f.name },
              geometry: { type: 'LineString' as const, coordinates: line },
            })),
          ),
        },
      })
    }
    if (!map.hasImage(ARROW_IMAGE)) map.addImage(ARROW_IMAGE, arrowImage(), { pixelRatio: 2 })
    const hidden = { visibility: 'none' as const }
    if (!map.getLayer(GLOW))
      map.addLayer({
        id: GLOW,
        type: 'line',
        source: FLOW_SOURCE,
        layout: { ...hidden, 'line-cap': 'round', 'line-join': 'round' },
        paint: { 'line-color': COLOR, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 8, 6, 16], 'line-blur': 8, 'line-opacity': 0 },
      })
    if (!map.getLayer(LINE))
      map.addLayer({
        id: LINE,
        type: 'line',
        source: FLOW_SOURCE,
        layout: { ...hidden, 'line-cap': 'butt', 'line-join': 'round' },
        paint: {
          'line-color': COLOR,
          'line-width': [
            'interpolate',
            ['linear'],
            ['zoom'],
            1,
            ['match', ['get', 'kind'], 'wind', 1.2, 'calm', 1.4, 2.2],
            6,
            ['match', ['get', 'kind'], 'wind', 2, 'calm', 2.2, 4],
          ],
          'line-opacity': ['match', ['get', 'kind'], 'calm', 0.55, 'wind', 0.7, 0.85],
          'line-dasharray': DASHES[0],
        },
      })
    if (!map.getLayer(ARROWS))
      map.addLayer({
        id: ARROWS,
        type: 'symbol',
        source: FLOW_SOURCE,
        filter: ['==', ['get', 'kind'], 'wind'],
        layout: {
          ...hidden,
          'symbol-placement': 'line',
          'symbol-spacing': 90,
          'icon-image': ARROW_IMAGE,
          'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.8, 6, 1.2],
          'icon-rotation-alignment': 'map',
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
        },
        paint: { 'icon-opacity': 0.9 },
      })
    if (!map.getLayer(FLOW_HIT_LAYER))
      map.addLayer({
        id: FLOW_HIT_LAYER,
        type: 'line',
        source: FLOW_SOURCE,
        layout: hidden,
        paint: { 'line-color': '#000', 'line-width': 18, 'line-opacity': 0.01 },
      })
  }, [map])

  // Show or hide, and run the streamlines while shown.
  useEffect(() => {
    for (const id of LAYERS) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', on ? 'visible' : 'none')
    if (!on) return
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (still) {
      map.setPaintProperty(LINE, 'line-dasharray', [3, 2])
      return
    }
    let step = 0
    let last = 0
    let frame = requestAnimationFrame(function tick(t) {
      if (t - last > 70) {
        last = t
        step = (step + 1) % DASHES.length
        if (map.getLayer(LINE)) map.setPaintProperty(LINE, 'line-dasharray', DASHES[step])
      }
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [map, on])

  // The opacity slider scales every line and arrow.
  useEffect(() => {
    if (!map.getLayer(LINE)) return
    map.setPaintProperty(LINE, 'line-opacity', ['*', opacity, ['match', ['get', 'kind'], 'calm', 0.55, 'wind', 0.7, 0.85]])
    map.setPaintProperty(ARROWS, 'icon-opacity', 0.9 * opacity)
  }, [map, opacity])

  // The flow being read glows.
  useEffect(() => {
    if (!map.getLayer(GLOW)) return
    map.setFilter(GLOW, ['==', ['get', 'id'], selectedId ?? ''])
    map.setPaintProperty(GLOW, 'line-opacity', selectedId ? 0.45 : 0)
  }, [map, selectedId])

  // A tap on a flow opens its reading (the globe's own click handler steps aside).
  useEffect(() => {
    let pointing = false
    const move = (e: { point: { x: number; y: number } }) => {
      const over = !!currentAt(map, e.point)
      if (over === pointing) return
      pointing = over
      map.getCanvas().style.cursor = over ? 'pointer' : ''
    }
    // Clicks come through Globe's single hit pass (lib/mapClick).
    const unregister = registerMapClick([FLOW_HIT_LAYER], 2, (f, e) => {
      const id = f.properties?.id
      if (typeof id === 'string') onSelect(id, e.lngLat.lng, e.lngLat.lat)
    })
    if (on) map.on('mousemove', move)
    return () => {
      unregister()
      map.off('mousemove', move)
      if (pointing) map.getCanvas().style.cursor = ''
    }
  }, [map, on, onSelect])

  return null
}
