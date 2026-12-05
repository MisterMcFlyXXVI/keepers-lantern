import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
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
  /** Called when the chart's tiles fail and nothing has drawn. */
  onFail: (id: string, title: string) => void
}

/** Adds the chosen antique chart to the main globe, just above the base map. */
export function ChartLayer({ map, chart, bounds, opacity, hidden, onFail }: Props) {
  // Rebuild only when the chart itself changes, not each time the list is re-derived.
  const chartKey = chart ? `${chart.id}|${chart.tiles}` : null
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
    // Several tile errors before a single tile has drawn means the server is not answering.
    let errors = 0
    let loads = 0
    let failed = false
    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== SOURCE || failed) return
      if (++errors >= 4 && loads === 0) {
        failed = true
        onFail(chart.id, (chart as { displayTitle?: string }).displayTitle ?? chart.title)
      }
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId === SOURCE && e.tile) loads++
    }
    map.on('error', onError)
    map.on('sourcedata', onData)
    return () => {
      map.off('error', onError)
      map.off('sourcedata', onData)
      if (map.getLayer(LAYER)) map.removeLayer(LAYER)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, chartKey, bounds?.join(), onFail])

  useEffect(() => {
    if (!chart || !map.getLayer(LAYER)) return
    map.setPaintProperty(LAYER, 'raster-opacity', opacity)
    map.setLayoutProperty(LAYER, 'visibility', hidden ? 'none' : 'visible')
  }, [map, chart, bounds, opacity, hidden])

  return null
}
