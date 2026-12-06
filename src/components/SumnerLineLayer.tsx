import { Marker, type GeoJSONSource, type Map as MlMap } from 'maplibre-gl'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { sumnerGeometry, sumnerSight } from '../lib/sightReduction'

/**
 * The Sumner line of position from the Polar Star Dome's worked sight: an arc
 * of the circle of equal altitude through the position, with the azimuth line
 * toward the star and a small plate naming the star.
 */

const SUMNER_SOURCE = 'sumner-lop'
const GLOW = 'sumner-lop-glow'
const LINE = 'sumner-lop-line'
const AZ = 'sumner-lop-azimuth'
const DOT = 'sumner-lop-position'

const empty = (): GeoJSON.FeatureCollection => ({ type: 'FeatureCollection', features: [] })

export function SumnerLineLayer({ map }: { map: MlMap }) {
  const sight = useSyncExternalStore(sumnerSight.subscribe, sumnerSight.get)
  const plate = useRef<Marker | null>(null)

  useEffect(() => {
    map.addSource(SUMNER_SOURCE, { type: 'geojson', data: empty() })
    map.addLayer({
      id: GLOW,
      type: 'line',
      source: SUMNER_SOURCE,
      filter: ['==', ['get', 'part'], 'lop'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#E9C46A', 'line-width': 9, 'line-opacity': 0.22, 'line-blur': 4 },
    })
    map.addLayer({
      id: LINE,
      type: 'line',
      source: SUMNER_SOURCE,
      filter: ['==', ['get', 'part'], 'lop'],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': '#F4D58D', 'line-width': 2.6 },
    })
    map.addLayer({
      id: AZ,
      type: 'line',
      source: SUMNER_SOURCE,
      filter: ['==', ['get', 'part'], 'azimuth'],
      layout: { 'line-cap': 'round' },
      paint: { 'line-color': '#C8A252', 'line-width': 1.4, 'line-opacity': 0.85, 'line-dasharray': [2, 2.5] },
    })
    map.addLayer({
      id: DOT,
      type: 'circle',
      source: SUMNER_SOURCE,
      filter: ['==', ['geometry-type'], 'Point'],
      paint: { 'circle-radius': 4, 'circle-color': '#0B131E', 'circle-stroke-color': '#F4D58D', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'map' },
    })
    return () => {
      plate.current?.remove()
      plate.current = null
      for (const id of [DOT, AZ, LINE, GLOW]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SUMNER_SOURCE)) map.removeSource(SUMNER_SOURCE)
    }
  }, [map])

  useEffect(() => {
    const src = map.getSource(SUMNER_SOURCE) as GeoJSONSource | undefined
    if (!src) return
    if (!sight) {
      src.setData(empty())
      plate.current?.remove()
      return
    }
    const g = sumnerGeometry(sight)
    const feature = (part: string, geometry: GeoJSON.Geometry): GeoJSON.Feature => ({ type: 'Feature', properties: { part, star: sight.star }, geometry })
    src.setData({
      type: 'FeatureCollection',
      features: [
        feature('lop', { type: 'LineString', coordinates: g.lop }),
        feature('azimuth', { type: 'LineString', coordinates: g.azimuth }),
        feature('position', { type: 'Point', coordinates: [sight.lon, sight.lat] }),
      ],
    })
    if (!plate.current) {
      const el = document.createElement('div')
      el.className = 'kl-sumner-plate'
      el.setAttribute('aria-hidden', 'true')
      plate.current = new Marker({ element: el, anchor: 'left', offset: [8, 0] })
    }
    plate.current.getElement().textContent = `LOP · ${sight.star} · Zn ${sight.zn.toFixed(0).padStart(3, '0')}°`
    plate.current.setLngLat(g.ends[1]).addTo(map)
  }, [map, sight])

  return null
}
