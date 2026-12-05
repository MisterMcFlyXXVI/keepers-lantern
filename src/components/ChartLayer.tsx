import type { Map as MLMap } from 'maplibre-gl'
import { useEffect } from 'react'
import type { HistoricChart } from '../data/historicCharts'
import { CLOUD_ANCHOR } from '../lib/basemaps'
import { CLOUD_LAYER } from './CloudLayer'

const SOURCE = 'historic-chart'
const LAYER = 'historic-chart'

interface Props {
  map: MLMap
  chart: HistoricChart | null
  bounds?: [number, number, number, number]
  opacity: number
  hidden: boolean
}

/** Adds the chosen antique chart to the main globe, just above the base map. */
export function ChartLayer({ map, chart, bounds, opacity, hidden }: Props) {
  useEffect(() => {
    if (!chart) return
    map.addSource(SOURCE, {
      type: 'raster',
      tiles: [chart.tiles],
      tileSize: chart.tileSize,
      attribution: chart.attribution,
      ...(bounds ? { bounds } : {}),
    })
    map.addLayer(
      { id: LAYER, type: 'raster', source: SOURCE, paint: { 'raster-fade-duration': 250 } },
      map.getLayer(CLOUD_LAYER) ? CLOUD_LAYER : CLOUD_ANCHOR,
    )
    return () => {
      if (map.getLayer(LAYER)) map.removeLayer(LAYER)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map, chart, bounds])

  useEffect(() => {
    if (!chart || !map.getLayer(LAYER)) return
    map.setPaintProperty(LAYER, 'raster-opacity', opacity)
    map.setLayoutProperty(LAYER, 'visibility', hidden ? 'none' : 'visible')
  }, [map, chart, bounds, opacity, hidden])

  return null
}
