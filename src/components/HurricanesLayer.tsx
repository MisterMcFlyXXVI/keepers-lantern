import type { FilterSpecification, Map as MLMap } from 'maplibre-gl'
import { useEffect, useRef } from 'react'
import { HISTORIC_STORMS, STORM_COLORS, STORM_ENTRIES, stormInEra, type StormCategory } from '../data/wrecks/historicHurricanes'
import { addAtlasLayer } from '../lib/basemaps'
import { eraOn, eraYear } from '../lib/historicEra'
import { registerMapClick } from '../lib/mapClick'
import { useStore } from '../lib/persisted'
import type { Selection } from '../state'

/**
 * Historic Hurricanes & Tempests on the globe: each storm's track in segments
 * coloured by Saffir-Simpson category (dashed where the track is schematic),
 * a dot at each dated position, and a storm emblem at the place the story is
 * told. Under the Era Slider a storm shows once its year has come; an open
 * storm always shows. A tap on the emblem, a dot or the line opens its reading.
 */

const SRC = { lines: 'storm-lines', fixes: 'storm-fixes', pins: 'storm-pins' } as const
const LAYER = {
  casing: 'storm-casing',
  line: 'storm-line',
  dashed: 'storm-dashed',
  hit: 'storm-hit',
  fix: 'storm-fix',
  selected: 'storm-selected',
  pin: 'storm-pin',
} as const
const ALL_LAYERS = Object.values(LAYER)
const PIN_ICON = 'storm-emblem'

const colorExpr = ['match', ['get', 'cat'], ...(Object.entries(STORM_COLORS) as [StormCategory, string][]).flat(), '#D9A55B'] as unknown as string

/** A storm emblem: the spiral of a cyclone in a dark bead. */
function pinSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="10.6" fill="#0B131E" fill-opacity=".9" stroke="#E0453A" stroke-width="1.5"/>
    <path d="M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 12c0-3.5-2.5-5.5-6-5M10 12c0 3.5 2.5 5.5 6 5" fill="none" stroke="#F4E07A" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`
}

function lines(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: HISTORIC_STORMS.flatMap((s) =>
      s.track.slice(0, -1).map((f, i) => ({
        type: 'Feature' as const,
        properties: { storm: s.id, cat: f.cat, schematic: !!s.schematic },
        geometry: { type: 'LineString' as const, coordinates: [[f.lon, f.lat], [s.track[i + 1].lon, s.track[i + 1].lat]] },
      })),
    ),
  }
}

function fixes(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: HISTORIC_STORMS.flatMap((s) =>
      s.track.map((f) => ({
        type: 'Feature' as const,
        properties: { storm: s.id, cat: f.cat },
        geometry: { type: 'Point' as const, coordinates: [f.lon, f.lat] },
      })),
    ),
  }
}

function pins(): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: STORM_ENTRIES.map((e) => ({
      type: 'Feature' as const,
      properties: { id: e.id, storm: e.stormId },
      geometry: { type: 'Point' as const, coordinates: [e.lon, e.lat] },
    })),
  }
}

interface Props {
  map: MLMap
  on: boolean
  selection: Selection | null
  onSelect: (s: Selection) => void
}

const entryFor = (stormId: string) => STORM_ENTRIES.find((e) => e.stormId === stormId)

export function HurricanesLayer({ map, on, selection, onSelect }: Props) {
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const ready = useRef(false)
  const apply = useRef<() => void>(() => {})
  const selected = selection?.kind === 'maritime' ? STORM_ENTRIES.find((e) => e.id === selection.id) : undefined

  useEffect(() => {
    let disposed = false
    map.addSource(SRC.lines, { type: 'geojson', data: lines() })
    map.addSource(SRC.fixes, { type: 'geojson', data: fixes() })
    map.addSource(SRC.pins, { type: 'geojson', data: pins() })
    const width = ['interpolate', ['linear'], ['zoom'], 1, 2, 6, 4] as unknown as number
    addAtlasLayer(map, {
      id: LAYER.casing,
      type: 'line',
      source: SRC.lines,
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': 'rgba(8, 14, 24, 0.55)', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 4, 6, 7] },
    })
    addAtlasLayer(map, {
      id: LAYER.line,
      type: 'line',
      source: SRC.lines,
      filter: ['!', ['get', 'schematic']],
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': colorExpr, 'line-width': width },
    })
    addAtlasLayer(map, {
      id: LAYER.dashed,
      type: 'line',
      source: SRC.lines,
      filter: ['get', 'schematic'],
      layout: { 'line-join': 'round' },
      paint: { 'line-color': colorExpr, 'line-width': width, 'line-dasharray': [2, 1.6] },
    })
    addAtlasLayer(map, { id: LAYER.hit, type: 'line', source: SRC.lines, paint: { 'line-color': '#000', 'line-opacity': 0, 'line-width': 14 } })
    addAtlasLayer(map, {
      id: LAYER.fix,
      type: 'circle',
      source: SRC.fixes,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 2.2, 6, 4.5],
        'circle-color': colorExpr,
        'circle-stroke-color': '#0B131E',
        'circle-stroke-width': 1,
        'circle-pitch-alignment': 'map',
      },
    })
    addAtlasLayer(map, {
      id: LAYER.selected,
      type: 'circle',
      source: SRC.pins,
      filter: ['==', ['get', 'id'], ''],
      paint: { 'circle-radius': 15, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#E9C46A', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'map' },
    })
    const img = new Image(48, 48)
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pinSvg())}`
    void img.decode().then(() => {
      if (disposed || map.getLayer(LAYER.pin)) return
      if (!map.hasImage(PIN_ICON)) map.addImage(PIN_ICON, img, { pixelRatio: 2 })
      addAtlasLayer(map, {
        id: LAYER.pin,
        type: 'symbol',
        source: SRC.pins,
        layout: { 'icon-image': PIN_ICON, 'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.65, 5, 0.85, 10, 1], 'icon-allow-overlap': true },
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

  const selectedId = selected?.id ?? null
  const selectedStorm = selected?.stormId ?? null
  useEffect(() => {
    apply.current = () => {
      const storms = HISTORIC_STORMS.filter((s) => s.id === selectedStorm || (on && stormInEra(s, era, year))).map((s) => s.id)
      const show: FilterSpecification = ['in', ['get', 'storm'], ['literal', storms]]
      for (const id of ALL_LAYERS) {
        if (!map.getLayer(id)) continue
        if (id === LAYER.selected) map.setFilter(id, ['==', ['get', 'id'], selectedId ?? ''])
        else if (id === LAYER.line) map.setFilter(id, ['all', ['!', ['get', 'schematic']], show])
        else if (id === LAYER.dashed) map.setFilter(id, ['all', ['get', 'schematic'], show])
        else map.setFilter(id, show)
      }
    }
    apply.current()
  }, [map, on, era, year, selectedId, selectedStorm])

  useEffect(() => {
    const unregister = registerMapClick([LAYER.pin, LAYER.fix, LAYER.hit], 4, (f) => {
      const id = f.layer.id === LAYER.pin ? (f.properties?.id as string | undefined) : entryFor(f.properties?.storm as string)?.id
      if (id) onSelect({ kind: 'maritime', id })
    })
    return unregister
  }, [map, onSelect])

  return null
}
