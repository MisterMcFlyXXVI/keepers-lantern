import { Marker, type Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import { LIGHTHOUSES } from '../data/lighthouses'
import { LIVESTREAMS } from '../data/livestreams'
import { MARITIME_LANDMARKS, type MaritimeCategory } from '../data/maritimeLandmarks'
import { PIRATE_SITES, pirateChapter } from '../data/pirates'
import type { PirateChapter } from '../data/types'
import { SHIPWRECKS } from '../data/shipwrecks'
import { VOYAGES } from '../data/voyages'
import { isWaypoint, routeLine, smoothLine } from '../lib/curves'
import { lighthousePin, maritimePin, pirateSitePin, streamPin, waypointPin, wreckPin } from '../lib/markerElements'
import { inPirateEra, pirateSiteInEra, selectionKey, type AtlasLayerState, type PirateEra, type Selection } from '../state'

interface Props {
  map: MLMap
  layers: AtlasLayerState
  pirateMode: boolean
  pirateEra: PirateEra
  selection: Selection | null
  onSelect: (s: Selection) => void
}

interface PinEntry {
  marker: Marker
  lngLat: [number, number]
  el: HTMLElement
  group: 'lighthouse' | 'wreck' | 'pirate' | 'waypoint' | 'stream' | 'maritime'
  category?: MaritimeCategory
  voyageId?: string
  isPirate?: boolean
  /** Years covered, for the Pirate Era filter. */
  years?: [number, number]
  chapter?: PirateChapter
}

const VOYAGE_SOURCE = 'atlas-voyages'
const PIRATE_ROUTE_SOURCE = 'atlas-pirate-routes'

/** Owns every curated pin and line on the globe; renders no React DOM itself. */
export function AtlasLayers({ map, layers, pirateMode, pirateEra, selection, onSelect }: Props) {
  const pins = useRef(new Map<string, PinEntry>())
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  })

  // ---- build once per map --------------------------------------------------
  useEffect(() => {
    const select = (s: Selection) => onSelectRef.current(s)
    const add = (key: string, entry: Omit<PinEntry, 'marker' | 'lngLat'>, lngLat: [number, number], anchor: 'center' | 'bottom' = 'center') => {
      const marker = new Marker({ element: entry.el, anchor, opacityWhenCovered: 0 }).setLngLat(lngLat).addTo(map)
      pins.current.set(key, { ...entry, marker, lngLat })
    }

    for (const l of LIGHTHOUSES) {
      add(`lighthouse:${l.id}`, { el: lighthousePin(l.name, l.character, () => select({ kind: 'lighthouse', id: l.id })), group: 'lighthouse' }, [l.lon, l.lat], 'bottom')
    }
    for (const w of SHIPWRECKS) {
      const y = Number(String(w.date).match(/\d{4}/)?.[0])
      add(
        `wreck:${w.id}`,
        { el: wreckPin(w.name, !!w.isPirate, () => select({ kind: 'wreck', id: w.id })), group: 'wreck', isPirate: w.isPirate, years: y ? [y, y] : undefined },
        [w.lon, w.lat],
      )
    }
    for (const p of PIRATE_SITES) {
      add(`pirate:${p.id}`, { el: pirateSitePin(p.name, () => select({ kind: 'pirate', id: p.id })), group: 'pirate', years: p.years, chapter: pirateChapter(p) }, [p.lon, p.lat])
    }
    for (const m of MARITIME_LANDMARKS) {
      add(`maritime:${m.id}`, { el: maritimePin(m.name, m.category, () => select({ kind: 'maritime', id: m.id })), group: 'maritime', category: m.category }, [m.lon, m.lat])
    }
    for (const c of LIVESTREAMS) {
      add(`stream:${c.id}`, { el: streamPin(c.name, () => select({ kind: 'stream', id: c.id })), group: 'stream' }, [c.lon, c.lat])
    }
    for (const v of VOYAGES) {
      v.route.filter(isWaypoint).forEach((wp, i) => {
        const el = waypointPin(i + 1, `${v.ship}, stop ${i + 1}: ${wp.name}, ${wp.date}`, v.color, () =>
          select({ kind: 'waypoint', voyageId: v.id, index: i }),
        )
        add(`waypoint:${v.id}:${i}`, { el, group: 'waypoint', voyageId: v.id }, [wp.lon, wp.lat])
      })
    }

    map.addSource(VOYAGE_SOURCE, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: VOYAGES.map((v) => ({
          type: 'Feature',
          properties: { id: v.id, color: v.color },
          geometry: { type: 'LineString', coordinates: routeLine(v.route) },
        })),
      },
    })
    map.addLayer({
      id: 'voyage-glow',
      type: 'line',
      source: VOYAGE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 7, 'line-blur': 6, 'line-opacity': 0.35 },
    })
    map.addLayer({
      id: 'voyage-line',
      type: 'line',
      source: VOYAGE_SOURCE,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': ['get', 'color'], 'line-width': 2, 'line-dasharray': [3, 2] },
    })

    map.addSource(PIRATE_ROUTE_SOURCE, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: PIRATE_SITES.filter((p) => p.path).map((p) => ({
          type: 'Feature',
          properties: { id: p.id, treasure: p.routeStyle === 'treasure' },
          geometry: { type: 'LineString', coordinates: smoothLine(p.path!) },
        })),
      },
    })
    map.addLayer({
      id: 'pirate-route-glow',
      type: 'line',
      source: PIRATE_ROUTE_SOURCE,
      layout: { visibility: 'none', 'line-cap': 'round' },
      paint: { 'line-color': ['case', ['get', 'treasure'], '#C9D6E3', '#D9B062'], 'line-width': 8, 'line-blur': 7, 'line-opacity': 0.35 },
    })
    map.addLayer({
      id: 'pirate-route-line',
      type: 'line',
      source: PIRATE_ROUTE_SOURCE,
      layout: { visibility: 'none', 'line-cap': 'round' },
      paint: {
        'line-color': ['case', ['get', 'treasure'], '#C9D6E3', '#D9B062'],
        'line-width': ['case', ['get', 'treasure'], 1.8, 2.2],
        'line-dasharray': [1, 2.2],
      },
    })

    // Hide pins on the far side of the globe. A point that projects to the screen
    // and unprojects back to somewhere else is behind the visible hemisphere.
    let frame = 0
    const occlude = () => {
      frame = 0
      for (const p of pins.current.values()) {
        const [lon, lat] = p.lngLat
        const back = map.unproject(map.project(p.lngLat))
        const φ1 = (lat * Math.PI) / 180
        const φ2 = (back.lat * Math.PI) / 180
        const Δλ = ((back.lng - lon) * Math.PI) / 180
        const cos = Math.sin(φ1) * Math.sin(φ2) + Math.cos(φ1) * Math.cos(φ2) * Math.cos(Δλ)
        const angle = (Math.acos(Math.min(1, Math.max(-1, cos))) * 180) / Math.PI
        p.el.classList.toggle('kl-occluded', angle > 1.5)
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(occlude)
    }
    map.on('move', schedule)
    map.on('resize', schedule)
    schedule()

    const current = pins.current
    return () => {
      map.off('move', schedule)
      map.off('resize', schedule)
      cancelAnimationFrame(frame)
      for (const p of current.values()) p.marker.remove()
      current.clear()
      for (const id of ['voyage-glow', 'voyage-line', 'pirate-route-glow', 'pirate-route-line']) {
        if (map.getLayer(id)) map.removeLayer(id)
      }
      for (const id of [VOYAGE_SOURCE, PIRATE_ROUTE_SOURCE]) {
        if (map.getSource(id)) map.removeSource(id)
      }
    }
  }, [map])

  // ---- apply visibility, filter emphasis and selection ------------------------
  useEffect(() => {
    const selected = selectionKey(selection)
    map.getContainer().classList.toggle('kl-pirate-mode', pirateMode)

    for (const [key, p] of pins.current) {
      let visible = true
      let dim = false
      switch (p.group) {
        case 'lighthouse':
          visible = layers.lighthouses
          dim = pirateMode
          break
        case 'wreck':
          visible = layers.shipwrecks || (pirateMode && !!p.isPirate && inPirateEra(p.years, pirateEra))
          dim = pirateMode && !p.isPirate
          break
        case 'pirate':
          visible = pirateMode && pirateSiteInEra(p.chapter!, p.years!, pirateEra)
          break
        case 'waypoint':
          visible = !!layers.voyages[p.voyageId!]
          dim = pirateMode
          break
        case 'stream':
          visible = layers.livestreams
          dim = pirateMode
          break
        case 'maritime':
          visible =
            p.category === 'battle'
              ? layers.battles
              : p.category === 'strait'
                ? layers.straits
                : p.category === 'island'
                  ? layers.islands
                  : layers.observatories
          dim = pirateMode
          break
      }
      p.el.classList.toggle('kl-hidden', !visible)
      p.el.classList.toggle('kl-dim', visible && dim)
      p.el.classList.toggle('is-selected', key === selected)
      p.el.setAttribute('tabindex', visible ? '0' : '-1')
    }

    const shown = Object.entries(layers.voyages).filter(([, on]) => on).map(([id]) => id)
    for (const id of ['voyage-glow', 'voyage-line']) {
      map.setFilter(id, ['in', ['get', 'id'], ['literal', shown]])
    }
    map.setPaintProperty('voyage-line', 'line-opacity', pirateMode ? 0.3 : 0.95)
    map.setPaintProperty('voyage-glow', 'line-opacity', pirateMode ? 0.08 : 0.35)
    const routes = PIRATE_SITES.filter((r) => r.path && pirateSiteInEra(pirateChapter(r), r.years, pirateEra)).map((r) => r.id)
    for (const id of ['pirate-route-glow', 'pirate-route-line']) {
      map.setLayoutProperty(id, 'visibility', pirateMode ? 'visible' : 'none')
      map.setFilter(id, ['in', ['get', 'id'], ['literal', routes]])
    }
  }, [map, layers, pirateMode, pirateEra, selection])

  return null
}
