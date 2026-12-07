import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
import { useEffect, useState } from 'react'
import { CHART_ANCHOR } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { sstOverlay, sstRetry, sstStatus } from '../lib/scienceOverlays'
import { gibsDate } from '../lib/weather'

/**
 * Sea Surface Temperature: NASA GIBS's GHRSST Level 4 MUR analysis, a daily,
 * gap-free blend of satellite and buoy readings. The newest day appears in GIBS
 * a day or two late, so we start at yesterday (UTC) and step back a day when
 * the tiles do not come, up to five days.
 */

const SOURCE = 'live-sst'
const LAYER = 'live-sst'
const MAX_BACK = 5
const LOAD_TIMEOUT_MS = 12_000

const sstTiles = (date: string) =>
  `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/GHRSST_L4_MUR_Sea_Surface_Temperature/default/${date}/GoogleMapsCompatible_Level7/{z}/{y}/{x}.png`

const ATTRIBUTION = 'SST: GHRSST MUR L4 via <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA GIBS</a>'

export function SstLayer({ map }: { map: MLMap }) {
  const setting = useStore(sstOverlay)
  const [back, setBack] = useState(1)
  const retry = useStore(sstRetry)

  // Switching the layer off, or a manual retry, starts again from yesterday's analysis.
  useEffect(() => {
    setBack(1)
  }, [setting.on, retry])

  useEffect(() => {
    if (!setting.on) {
      sstStatus.set({ state: 'off' })
      return
    }
    if (back > MAX_BACK) {
      sstStatus.set({ state: 'unavailable', detail: 'NASA GIBS is not answering · no temperature layer for now' })
      return
    }
    const date = gibsDate(new Date(Date.now() - back * 86_400_000))
    let cancelled = false
    let loads = 0
    let errors = 0
    const older = () => !cancelled && setBack((b) => b + 1)
    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== SOURCE) return
      if (loads === 0 && ++errors >= 3) older()
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId !== SOURCE || !e.tile) return
      if (loads++ === 0) sstStatus.set({ state: 'ready', detail: `MUR analysis for ${date} (UTC)` })
    }
    sstStatus.set({ state: 'loading' })
    const watchdog = window.setTimeout(() => loads === 0 && older(), LOAD_TIMEOUT_MS)
    map.on('error', onError)
    map.on('sourcedata', onData)
    map.addSource(SOURCE, { type: 'raster', tiles: [sstTiles(date)], tileSize: 256, maxzoom: 7, attribution: ATTRIBUTION })
    map.addLayer(
      { id: LAYER, type: 'raster', source: SOURCE, paint: { 'raster-opacity': sstOverlay.get().opacity, 'raster-fade-duration': 300 } },
      map.getLayer(CHART_ANCHOR) ? CHART_ANCHOR : undefined,
    )
    return () => {
      cancelled = true
      window.clearTimeout(watchdog)
      map.off('error', onError)
      map.off('sourcedata', onData)
      if (map.getLayer(LAYER)) map.removeLayer(LAYER)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map, setting.on, back, retry])

  useEffect(() => {
    if (map.getLayer(LAYER)) map.setPaintProperty(LAYER, 'raster-opacity', setting.opacity)
  }, [map, setting.opacity, back])

  return null
}
