import type { Map as MLMap, MapGeoJSONFeature, MapMouseEvent } from 'maplibre-gl'
import { useEffect, useRef, useState } from 'react'
import { RADAR_ANCHOR } from '../lib/basemaps'
import { zoneAt } from '../lib/clock'
import { useStore } from '../lib/persisted'
import { timeZonesOn } from '../lib/sunlight'
import { loadTimeZones } from '../lib/timeZones'
import { LiveClock } from './LiveClock'

/**
 * World Time Zones: thin brass borders, a dashed International Date Line and
 * small UTC-offset labels, all bundled (Natural Earth) so it works offline.
 * Hover (desktop) or tap any zone for a HUD pill with its offset and the live
 * wall-clock time there, from the same tz-lookup clock as the reading header.
 */

const SRC = { zones: 'tz-zones', borders: 'tz-borders', dateline: 'tz-dateline', labels: 'tz-labels' } as const
const LAYER = { fill: 'tz-fill', borders: 'tz-borders', dateline: 'tz-dateline', labels: 'tz-labels' } as const
const BRASS = '#C8A252'

interface Hud {
  x: number
  y: number
  zone: string
  standard: string
  places: string
  pinned: boolean
}

/** Draw one offset label as a small image (the style carries no glyph fonts). */
function labelImage(text: string) {
  const ratio = 2
  const font = `600 ${10 * ratio}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`
  const c = document.createElement('canvas')
  const g = c.getContext('2d')!
  g.font = font
  const w = Math.ceil(g.measureText(text).width) + 10 * ratio
  const h = 16 * ratio
  c.width = w
  c.height = h
  g.font = font
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 3 * ratio
  g.strokeStyle = 'rgba(8, 14, 24, 0.78)'
  g.strokeText(text, w / 2, h / 2)
  g.fillStyle = '#E6CF97'
  g.fillText(text, w / 2, h / 2)
  return { image: g.getImageData(0, 0, w, h), ratio }
}

export function TimeZonesLayer({ map }: { map: MLMap }) {
  const on = useStore(timeZonesOn)
  const [hud, setHud] = useState<Hud | null>(null)
  const hovered = useRef<number | string | undefined>(undefined)

  // Sources and layers, added once on first use.
  useEffect(() => {
    if (!on) {
      for (const id of Object.values(LAYER)) if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none')
      return
    }
    let disposed = false
    void loadTimeZones().then((d) => {
      if (disposed) return
      if (!map.getSource(SRC.zones)) {
        map.addSource(SRC.zones, { type: 'geojson', data: d.zones, generateId: true })
        map.addSource(SRC.borders, { type: 'geojson', data: d.borders })
        map.addSource(SRC.dateline, { type: 'geojson', data: d.dateline })
        map.addSource(SRC.labels, { type: 'geojson', data: d.labels })
        for (const label of new Set(d.labels.features.map((f) => f.properties.label))) {
          const { image, ratio } = labelImage(label)
          if (!map.hasImage(`tz-${label}`)) map.addImage(`tz-${label}`, image, { pixelRatio: ratio })
        }
        map.addLayer(
          {
            id: LAYER.fill,
            type: 'fill',
            source: SRC.zones,
            paint: {
              'fill-color': BRASS,
              'fill-opacity': ['case', ['boolean', ['feature-state', 'hover'], false], 0.12, ['==', ['%', ['floor', ['abs', ['to-number', ['get', 'zone']]]], 2], 1], 0.03, 0.001],
            },
          },
          RADAR_ANCHOR,
        )
        map.addLayer(
          {
            id: LAYER.borders,
            type: 'line',
            source: SRC.borders,
            layout: { 'line-join': 'round' },
            paint: {
              'line-color': BRASS,
              'line-opacity': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 6, 0.75],
              'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.6, 6, 1.1],
            },
          },
          RADAR_ANCHOR,
        )
        map.addLayer(
          {
            id: LAYER.dateline,
            type: 'line',
            source: SRC.dateline,
            layout: { 'line-join': 'round', 'line-cap': 'butt' },
            paint: { 'line-color': '#F0D38A', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 6, 2.2], 'line-dasharray': [4, 3], 'line-opacity': 0.95 },
          },
          RADAR_ANCHOR,
        )
        map.addLayer(
          {
            id: LAYER.labels,
            type: 'symbol',
            source: SRC.labels,
            layout: {
              'icon-image': ['concat', 'tz-', ['get', 'label']],
              'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.85, 5, 1],
              'icon-allow-overlap': false,
              'icon-padding': 6,
            },
            paint: { 'icon-opacity': 0.9 },
          },
          RADAR_ANCHOR,
        )
      }
      for (const id of Object.values(LAYER)) map.setLayoutProperty(id, 'visibility', 'visible')
    })
    return () => {
      disposed = true
    }
  }, [map, on])

  // Hover and tap.
  useEffect(() => {
    if (!on) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const setHover = (id: number | string | undefined) => {
      if (hovered.current === id) return
      if (hovered.current !== undefined) map.setFeatureState({ source: SRC.zones, id: hovered.current }, { hover: false })
      hovered.current = id
      if (id !== undefined) map.setFeatureState({ source: SRC.zones, id }, { hover: true })
    }
    const show = (e: MapMouseEvent, pinned: boolean) => {
      if (!map.getLayer(LAYER.fill)) return
      const f: MapGeoJSONFeature | undefined = map.queryRenderedFeatures(e.point, { layers: [LAYER.fill] })[0]
      if (!f) {
        setHover(undefined)
        if (!pinned) setHud(null)
        return
      }
      setHover(f.id)
      const r = map.getContainer().getBoundingClientRect()
      const zone = zoneAt(e.lngLat.lat, e.lngLat.lng)
      const p = f.properties as { label?: string; places?: string }
      setHud({ x: r.left + e.point.x, y: r.top + e.point.y, zone, standard: p.label ?? '', places: p.places ?? '', pinned })
    }
    const move = (e: MapMouseEvent) => show(e, false)
    const click = (e: MapMouseEvent) => show(e, true)
    const leave = () => {
      setHover(undefined)
      setHud((h) => (h?.pinned ? h : null))
    }
    // A drag or pinch by the user puts a tapped pill away; the camera easing to a new reading does not.
    const moveStart = (e: { originalEvent?: Event }) => {
      if (e.originalEvent) setHud((h) => (h?.pinned ? null : h))
    }
    if (fine) map.on('mousemove', move)
    map.on('click', click)
    map.on('movestart', moveStart)
    map.getCanvas().addEventListener('mouseleave', leave)
    return () => {
      if (fine) map.off('mousemove', move)
      map.off('click', click)
      map.off('movestart', moveStart)
      map.getCanvas().removeEventListener('mouseleave', leave)
      setHover(undefined)
      setHud(null)
    }
  }, [map, on])

  // A tapped HUD fades after a while.
  useEffect(() => {
    if (!hud?.pinned) return
    const t = window.setTimeout(() => setHud(null), 9000)
    return () => window.clearTimeout(t)
  }, [hud])

  if (!on || !hud) return null
  // Keep the pill on screen, above and to the right of the pointer where there is room.
  const W = 248
  const left = Math.max(8, Math.min(window.innerWidth - W - 8, hud.x + 14))
  const top = hud.y - 78 < 64 ? hud.y + 18 : hud.y - 78
  return (
    <div
      role="status"
      aria-label="Time zone"
      data-tz-hud
      className="kl-glass pointer-events-none fixed z-30 flex flex-col gap-1 rounded-xl px-3 py-2"
      style={{ left, top, width: W }}
    >
      <span className="kl-eyebrow truncate">{hud.zone.startsWith('Etc/') ? 'Nautical time zone' : hud.zone.replace(/_/g, ' ').replace(/\//g, ' · ')}</span>
      <LiveClock zone={hud.zone} className="font-mono text-[0.86rem] text-ink" />
      {(hud.places || hud.standard) && (
        <span className="truncate font-mono text-[0.58rem] text-faint">
          Standard {hud.standard}
          {hud.places ? ` · ${hud.places}` : ''}
        </span>
      )}
    </div>
  )
}
