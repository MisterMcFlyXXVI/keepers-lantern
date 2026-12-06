import type { FeatureCollection, LineString } from 'geojson'
import type { GeoJSONSource, Map as MLMap } from 'maplibre-gl'
import { useEffect } from 'react'
import { TERMINATOR_ANCHOR } from '../lib/basemaps'
import type { AllmapsHit } from '../utils/allmapsDiscovery'

const SOURCE = 'allmaps-footprints'
const FAINT = 'allmaps-footprints-faint'
const ACTIVE = 'allmaps-footprint-active'
const BRASS = '#C8A252'

function outlines(hits: AllmapsHit[], activeId: string | null): FeatureCollection<LineString> {
  return {
    type: 'FeatureCollection',
    features: hits.map((h) => {
      const [w, s, e, n] = h.bounds
      // Densified, so the outline follows the globe's curvature along each edge.
      const pts: [number, number][] = []
      const edge = (a: [number, number], b: [number, number]) => {
        for (let i = 0; i < 24; i++) pts.push([a[0] + ((b[0] - a[0]) * i) / 24, a[1] + ((b[1] - a[1]) * i) / 24])
      }
      edge([w, s], [e, s])
      edge([e, s], [e, n])
      edge([e, n], [w, n])
      edge([w, n], [w, s])
      pts.push([w, s])
      return { type: 'Feature', properties: { id: h.id, on: h.id === activeId }, geometry: { type: 'LineString', coordinates: pts } }
    }),
  }
}

/** Dashed brass outlines of the maps in view: the chosen one bold, the rest faint. */
export function AllmapsFootprintLayer({ map, hits, activeId }: { map: MLMap; hits: AllmapsHit[]; activeId: string | null }) {
  useEffect(() => {
    map.addSource(SOURCE, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    // Above the chart raster and the clouds, so the outline stays visible over the old map.
    const before = map.getLayer(TERMINATOR_ANCHOR) ? TERMINATOR_ANCHOR : undefined
    map.addLayer(
      {
        id: FAINT,
        type: 'line',
        source: SOURCE,
        filter: ['!', ['get', 'on']],
        layout: { 'line-join': 'round' },
        paint: { 'line-color': BRASS, 'line-width': 1, 'line-dasharray': [2, 2], 'line-opacity': 0.35 },
      },
      before,
    )
    map.addLayer(
      {
        id: ACTIVE,
        type: 'line',
        source: SOURCE,
        filter: ['get', 'on'],
        layout: { 'line-join': 'round' },
        paint: { 'line-color': BRASS, 'line-width': 2.2, 'line-dasharray': [3, 2], 'line-opacity': 0.95 },
      },
      before,
    )
    return () => {
      for (const id of [ACTIVE, FAINT]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map])
  useEffect(() => {
    ;(map.getSource(SOURCE) as GeoJSONSource | undefined)?.setData(outlines(hits, activeId))
  }, [map, hits, activeId])
  return null
}
