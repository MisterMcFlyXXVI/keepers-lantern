import type { ExpressionSpecification, GeoJSONSource, Map as MLMap, MapMouseEvent } from 'maplibre-gl'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { SHIP_TRAPS } from '../data/shipTraps'
import { SHIPWRECKS } from '../data/shipwrecks'
import { lightLevelAt, parseCharacter } from '../lib/lightCharacter'
import { OSM_ISLAND_DOT, OSM_LIGHT_DOT, OSM_LIGHT_HALO, OSM_WRECK_DOT, osmAt, registerOsmLoader } from '../lib/osmHit'
import type { OsmFeature, OverpassLoader, ViewState } from '../lib/overpass'
import type { AtlasLayerState, Selection } from '../state'
import { composeCharacter, worldLighthouses } from '../utils/globalLighthouses'
import { islandKind, worldIslands } from '../utils/globalIslands'
import { worldWrecks } from '../utils/globalShipwrecks'

registerOsmLoader('lighthouse', worldLighthouses)
registerOsmLoader('wreck', worldWrecks)
registerOsmLoader('island', worldIslands)

interface Props {
  map: MLMap
  layers: AtlasLayerState
  selection: Selection | null
  onSelect: (s: Selection) => void
}

const LIGHT_SRC = 'osm-lights'
const WRECK_SRC = 'osm-wrecks'
const ISLAND_SRC = 'osm-islands'
const TRAP_SRC = 'ship-traps'
const TRAP_LAYER = 'ship-traps-heat'
const SELECTED = 'osm-selected'

const empty = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] })

function point(f: OsmFeature, props: Record<string, string | number | boolean>): GeoJSON.Feature {
  return { type: 'Feature', properties: { id: f.id, ...props }, geometry: { type: 'Point', coordinates: [f.lon, f.lat] } }
}

/** Real lights are not synchronised: each pattern runs in four staggered phases. */
const OFFSETS = 4
function offsetOf(id: string) {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) | 0
  return Math.abs(h) % OFFSETS
}

function lightData(list: OsmFeature[]) {
  const keys = new Map<string, { character: string; offset: number }>()
  const features = list.map((f) => {
    const character = composeCharacter(f.tags)
    if (!character) return point(f, { fk: '', col: '#FFE7A3' })
    const p = parseCharacter(character)
    const offset = offsetOf(f.id)
    const fk = `${p.key}|${offset}`
    keys.set(fk, { character, offset })
    return point(f, { fk, col: p.color })
  })
  return { data: { type: 'FeatureCollection', features } as GeoJSON.FeatureCollection, keys }
}

function viewOf(map: MLMap): ViewState {
  const b = map.getBounds()
  const c = map.getCenter()
  return { bounds: [b.getWest(), b.getSouth(), b.getEast(), b.getNorth()], center: [c.lng, c.lat], zoom: map.getZoom() }
}

function useLoader(l: OverpassLoader) {
  return useSyncExternalStore(l.subscribe, l.version)
}

/** OpenStreetMap lights, wrecks and islands for the coast in view, plus the graveyard heatmap. */
export function OsmLayers({ map, layers, selection, onSelect }: Props) {
  const onSelectRef = useRef(onSelect)
  useEffect(() => {
    onSelectRef.current = onSelect
  })
  const lightsV = useLoader(worldLighthouses)
  const wrecksV = useLoader(worldWrecks)
  const islandsV = useLoader(worldIslands)
  const wreckVariant = layers.osmWrecksNamedOnly ? 'named' : 'all'
  const flashKeys = useRef(new Map<string, { character: string; offset: number }>())

  // ---- sources and layers, once per map ----------------------------------------
  useEffect(() => {
    map.addSource(TRAP_SRC, {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: [
          ...SHIP_TRAPS.flatMap((t) =>
            t.points.map(([lon, lat, w]) => ({
              type: 'Feature' as const,
              properties: { w },
              geometry: { type: 'Point' as const, coordinates: [lon, lat] },
            })),
          ),
          // The featured wrecks add a fainter ember of their own.
          ...SHIPWRECKS.map((w) => ({
            type: 'Feature' as const,
            properties: { w: 0.25 },
            geometry: { type: 'Point' as const, coordinates: [w.lon, w.lat] },
          })),
        ],
      },
    })
    map.addLayer({
      id: TRAP_LAYER,
      type: 'heatmap',
      source: TRAP_SRC,
      layout: { visibility: 'none' },
      paint: {
        'heatmap-weight': ['get', 'w'],
        'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 1, 0.9, 6, 1.6, 9, 2.2],
        'heatmap-radius': ['interpolate', ['exponential', 2], ['zoom'], 1, 10, 5, 34, 9, 120],
        'heatmap-color': [
          'interpolate',
          ['linear'],
          ['heatmap-density'],
          0,
          'rgba(0,0,0,0)',
          0.15,
          'rgba(40,70,90,0.35)',
          0.4,
          'rgba(150,110,60,0.55)',
          0.7,
          'rgba(217,150,70,0.75)',
          1,
          'rgba(255,95,70,0.9)',
        ],
        'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 7, 0.85, 10, 0.35],
      },
    })

    map.addSource(WRECK_SRC, { type: 'geojson', data: empty() })
    map.addLayer({
      id: OSM_WRECK_DOT,
      type: 'circle',
      source: WRECK_SRC,
      minzoom: 5,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, ['case', ['get', 'named'], 3, 2], 10, ['case', ['get', 'named'], 6.5, 4]],
        'circle-color': '#121A26',
        'circle-stroke-color': ['case', ['get', 'named'], '#C9D3DF', '#6F7C8C'],
        'circle-stroke-width': ['case', ['get', 'named'], 1.6, 1],
        'circle-opacity': 0.92,
        'circle-pitch-alignment': 'map',
      },
    })

    map.addSource(ISLAND_SRC, { type: 'geojson', data: empty() })
    map.addLayer({
      id: OSM_ISLAND_DOT,
      type: 'circle',
      source: ISLAND_SRC,
      minzoom: 4.5,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 4.5, 3, 10, 7],
        'circle-color': ['match', ['get', 'k'], 'cape', '#B9A3E3', '#7FC8B8'],
        'circle-opacity': 0.25,
        'circle-stroke-color': ['match', ['get', 'k'], 'cape', '#B9A3E3', '#7FC8B8'],
        'circle-stroke-width': 1.6,
        'circle-pitch-alignment': 'map',
      },
    })

    map.addSource(LIGHT_SRC, { type: 'geojson', data: empty() })
    map.addLayer({
      id: OSM_LIGHT_HALO,
      type: 'circle',
      source: LIGHT_SRC,
      minzoom: 5,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 6, 10, 16],
        'circle-color': ['get', 'col'],
        'circle-blur': 0.85,
        'circle-opacity': 0.25,
        'circle-pitch-alignment': 'map',
      },
    })
    map.addLayer({
      id: OSM_LIGHT_DOT,
      type: 'circle',
      source: LIGHT_SRC,
      minzoom: 5,
      paint: {
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 5, 2.4, 10, 4.5],
        'circle-color': '#F4EBD0',
        'circle-stroke-color': '#8A9BB0',
        'circle-stroke-width': 1,
        'circle-pitch-alignment': 'map',
      },
    })

    map.addSource(SELECTED, { type: 'geojson', data: empty() })
    map.addLayer({
      id: SELECTED,
      type: 'circle',
      source: SELECTED,
      paint: {
        'circle-radius': 13,
        'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': '#E9C46A',
        'circle-stroke-width': 2,
        'circle-pitch-alignment': 'map',
      },
    })

    const click = (e: MapMouseEvent) => {
      const hit = osmAt(map, e.point)
      if (hit) onSelectRef.current(hit)
    }
    const enter = () => (map.getCanvas().style.cursor = 'pointer')
    const leave = () => (map.getCanvas().style.cursor = '')
    const hoverLayers = [OSM_LIGHT_DOT, OSM_WRECK_DOT, OSM_ISLAND_DOT]
    map.on('click', click)
    for (const id of hoverLayers) {
      map.on('mouseenter', id, enter)
      map.on('mouseleave', id, leave)
    }

    return () => {
      map.off('click', click)
      for (const id of hoverLayers) {
        map.off('mouseenter', id, enter)
        map.off('mouseleave', id, leave)
      }
      leave()
      for (const id of [SELECTED, OSM_LIGHT_DOT, OSM_LIGHT_HALO, OSM_ISLAND_DOT, OSM_WRECK_DOT, TRAP_LAYER]) {
        if (map.getLayer(id)) map.removeLayer(id)
      }
      for (const id of [SELECTED, LIGHT_SRC, ISLAND_SRC, WRECK_SRC, TRAP_SRC]) if (map.getSource(id)) map.removeSource(id)
    }
  }, [map])

  // ---- which layers ask for data, and when ---------------------------------------
  useEffect(() => {
    worldLighthouses.setEnabled(layers.osmLighthouses)
    worldWrecks.setEnabled(layers.osmWrecks)
    worldIslands.setEnabled(layers.osmIslands)
    const ask = () => {
      const view = viewOf(map)
      if (layers.osmLighthouses) worldLighthouses.request(view)
      if (layers.osmWrecks) worldWrecks.request(view, wreckVariant)
      if (layers.osmIslands) worldIslands.request(view)
    }
    ask()
    map.on('moveend', ask)
    return () => {
      map.off('moveend', ask)
    }
  }, [map, layers.osmLighthouses, layers.osmWrecks, layers.osmIslands, wreckVariant])

  // ---- push loaded features to the globe --------------------------------------------
  useEffect(() => {
    const { data, keys } = lightData(layers.osmLighthouses ? worldLighthouses.features() : [])
    flashKeys.current = keys
    ;(map.getSource(LIGHT_SRC) as GeoJSONSource | undefined)?.setData(data)
  }, [map, layers.osmLighthouses, lightsV])

  useEffect(() => {
    const list = layers.osmWrecks ? worldWrecks.features(wreckVariant) : []
    const shown = layers.osmWrecksNamedOnly ? list.filter((f) => f.name) : list
    ;(map.getSource(WRECK_SRC) as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: shown.map((f) => point(f, { named: !!f.name })),
    })
  }, [map, layers.osmWrecks, layers.osmWrecksNamedOnly, wreckVariant, wrecksV])

  useEffect(() => {
    const list = layers.osmIslands ? worldIslands.features() : []
    ;(map.getSource(ISLAND_SRC) as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: list.map((f) => point(f, { k: islandKind(f.tags) })),
    })
  }, [map, layers.osmIslands, islandsV])

  useEffect(() => {
    if (map.getLayer(TRAP_LAYER)) map.setLayoutProperty(TRAP_LAYER, 'visibility', layers.wreckHeatmap ? 'visible' : 'none')
  }, [map, layers.wreckHeatmap])

  useEffect(() => {
    const src = map.getSource(SELECTED) as GeoJSONSource | undefined
    src?.setData(
      selection?.kind === 'osm'
        ? { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [selection.lng, selection.lat] } }] }
        : empty(),
    )
  }, [map, selection])

  // ---- every light at its own cadence ----------------------------------------------
  useEffect(() => {
    if (!layers.osmLighthouses) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const tick = () => {
      if (!map.getLayer(OSM_LIGHT_HALO) || document.hidden) return
      const keys = flashKeys.current
      if (!keys.size) {
        map.setPaintProperty(OSM_LIGHT_HALO, 'circle-opacity', 0.25)
        return
      }
      const t = performance.now() / 1000
      const opacity: (string | number)[] = []
      const colour: string[] = []
      for (const [fk, { character, offset }] of keys) {
        const p = parseCharacter(character)
        const { level, color } = reduce ? { level: 0.6, color: p.color } : lightLevelAt(p, t + (offset * p.period) / OFFSETS)
        opacity.push(fk, 0.12 + level * 0.88)
        colour.push(fk, color)
      }
      map.setPaintProperty(OSM_LIGHT_HALO, 'circle-opacity', ['match', ['get', 'fk'], ...opacity, 0.25] as unknown as ExpressionSpecification)
      map.setPaintProperty(OSM_LIGHT_HALO, 'circle-color', ['match', ['get', 'fk'], ...colour, ['get', 'col']] as unknown as ExpressionSpecification)
    }
    tick()
    const timer = window.setInterval(tick, reduce ? 2000 : 100)
    return () => window.clearInterval(timer)
  }, [map, layers.osmLighthouses])

  return null
}
