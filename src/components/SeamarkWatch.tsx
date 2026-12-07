import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
import { useEffect } from 'react'
import { seamarkStatus } from '../lib/scienceOverlays'

/** The seamark layer's own minimum zoom (lib/basemaps). */
const MIN_ZOOM = 5
const SOURCE = 'seamarks'

/**
 * Watches the OpenSeaMap seamark tiles and reports, for the panel, whether they are
 * loading, drawing, failing, or waiting for the reader to zoom in past 5.
 */
export function SeamarkWatch({ map, on }: { map: MLMap; on: boolean }) {
  useEffect(() => {
    if (!on) {
      seamarkStatus.set({ state: 'off' })
      return
    }
    let loads = 0
    let errors = 0
    const zoomHint = () => {
      if (map.getZoom() < MIN_ZOOM) seamarkStatus.set({ state: 'ready', detail: `Zoom in past ${MIN_ZOOM} to see buoys and lights` })
      else if (loads === 0 && errors < 3) seamarkStatus.set({ state: 'loading' })
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId !== SOURCE || !e.tile) return
      loads++
      errors = 0
      if (map.getZoom() >= MIN_ZOOM) seamarkStatus.set({ state: 'ready', detail: 'OpenSeaMap · buoys, lights & lanes in view' })
    }
    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== SOURCE) return
      if (++errors >= 3 && loads === 0) seamarkStatus.set({ state: 'unavailable', detail: 'OpenSeaMap is not answering · seamarks will return when it does' })
    }
    zoomHint()
    map.on('zoomend', zoomHint)
    map.on('sourcedata', onData)
    map.on('error', onError)
    return () => {
      map.off('zoomend', zoomHint)
      map.off('sourcedata', onData)
      map.off('error', onError)
    }
  }, [map, on])
  return null
}
