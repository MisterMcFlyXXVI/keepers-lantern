import type { GeoJSONSource, Map as MlMap } from 'maplibre-gl'
import { useEffect, useSyncExternalStore } from 'react'
import { SIGHTLINE_RANGE_NM, destination, sightlinePath, sightlineStore } from '../lib/sightline'

const SRC = 'sightline'
const NEAR = 'sightline-near'
const FAR = 'sightline-far'
const MARKS = 'sightline-marks'

const empty = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] })

/**
 * The Horizon Sightline drawn on the globe: a great-circle ray from the observer,
 * solid out to the visible horizon and dashed beyond it, with a tick where the
 * sea meets the sky and a ring on everything charted along the bearing.
 */
export function SightlineLayer({ map }: { map: MlMap }) {
  const s = useSyncExternalStore(sightlineStore.subscribe, sightlineStore.get)

  useEffect(() => {
    map.addSource(SRC, { type: 'geojson', data: empty() })
    map.addLayer({
      id: FAR,
      type: 'line',
      source: SRC,
      filter: ['==', ['get', 'part'], 'far'],
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': '#E8C77A', 'line-width': 1.6, 'line-opacity': 0.55, 'line-dasharray': [1.5, 2.5] },
    })
    map.addLayer({
      id: NEAR,
      type: 'line',
      source: SRC,
      filter: ['==', ['get', 'part'], 'near'],
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': '#F4D58D', 'line-width': 2.6, 'line-opacity': 0.95, 'line-blur': 0.4 },
    })
    map.addLayer({
      id: MARKS,
      type: 'circle',
      source: SRC,
      filter: ['==', ['geometry-type'], 'Point'],
      paint: {
        'circle-radius': ['match', ['get', 'part'], 'horizon', 5, 'origin', 4, 7],
        'circle-color': ['match', ['get', 'part'], 'horizon', '#F4D58D', 'origin', '#F4D58D', 'rgba(0,0,0,0)'],
        'circle-stroke-color': ['match', ['get', 'part'], 'hidden', 'rgba(232,199,122,0.5)', '#F4D58D'],
        'circle-stroke-width': ['match', ['get', 'part'], 'horizon', 1.5, 'origin', 1.5, 1.8],
        'circle-pitch-alignment': 'map',
      },
    })
    return () => {
      for (const id of [MARKS, NEAR, FAR]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SRC)) map.removeSource(SRC)
    }
  }, [map])

  useEffect(() => {
    const src = map.getSource(SRC) as GeoJSONSource | undefined
    if (!src) return
    if (!s) {
      src.setData(empty())
      return
    }
    const o = { lat: s.lat, lon: s.lon }
    const h = Math.min(s.horizonNm, SIGHTLINE_RANGE_NM)
    const near = sightlinePath(o, s.bearing, 0, h, Math.max(0.25, h / 60))
    const far = sightlinePath(o, s.bearing, h, SIGHTLINE_RANGE_NM)
    // Keep the far leg continuous with the near one across the antimeridian.
    const shift = near.length && far.length ? Math.round((near[near.length - 1][0] - far[0][0]) / 360) * 360 : 0
    const hp = destination(o, s.bearing, h)
    const feature = (part: string, geometry: GeoJSON.Geometry): GeoJSON.Feature => ({ type: 'Feature', properties: { part }, geometry })
    src.setData({
      type: 'FeatureCollection',
      features: [
        feature('near', { type: 'LineString', coordinates: near.length > 1 ? near : [[s.lon, s.lat], [s.lon, s.lat]] }),
        feature('far', { type: 'LineString', coordinates: far.map(([x, y]) => [x + shift, y]) }),
        feature('origin', { type: 'Point', coordinates: [s.lon, s.lat] }),
        ...(h > 0.2 ? [feature('horizon', { type: 'Point', coordinates: [hp.lon, hp.lat] })] : []),
        ...s.targets.map((t) => feature(t.hidden ? 'hidden' : 'target', { type: 'Point', coordinates: [t.lng, t.lat] })),
      ],
    })
  }, [map, s])

  return null
}
