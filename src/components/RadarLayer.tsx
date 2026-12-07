import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
import { useEffect, useMemo, useState } from 'react'
import { CLOUD_ANCHOR } from '../lib/basemaps'
import { fetchRadarFrames, type RadarFrame } from '../lib/weather'
import type { OverlaySetting } from '../state'

export type RadarStatus =
  | { state: 'off' }
  | { state: 'loading' }
  | { state: 'ready'; time: number; frameCount: number }
  | { state: 'unavailable' }

interface Props {
  map: MLMap
  setting: OverlaySetting
  playing: boolean
  onStatus: (s: RadarStatus) => void
}

const LOOP_FRAMES = 6
const REFRESH_MS = 10 * 60 * 1000
const ATTRIBUTION = 'Radar © <a href="https://www.rainviewer.com" target="_blank" rel="noopener">RainViewer</a>'
const ids = (i: number) => ({ source: `radar-src-${i}`, layer: `radar-${i}` })

/** RainViewer precipitation radar: the latest frame, or a short loop of recent frames. */
export function RadarLayer({ map, setting, playing, onStatus }: Props) {
  const [frames, setFrames] = useState<RadarFrame[] | null>(null)
  const [tick, setTick] = useState(0)

  // Fetch the frame list while the overlay is on, refreshing every 10 minutes.
  useEffect(() => {
    if (!setting.on) {
      onStatus({ state: 'off' })
      return
    }
    let cancelled = false
    const load = () => {
      onStatus({ state: 'loading' })
      fetchRadarFrames()
        .then((f) => {
          if (cancelled) return
          if (!f.length) throw new Error('no frames')
          setFrames(f)
        })
        .catch(() => !cancelled && onStatus({ state: 'unavailable' }))
    }
    load()
    const t = window.setInterval(load, REFRESH_MS)
    return () => {
      cancelled = true
      window.clearInterval(t)
    }
  }, [setting.on, onStatus])

  const shown = useMemo(() => {
    if (!frames || !setting.on) return []
    return playing ? frames.slice(-LOOP_FRAMES) : frames.slice(-1)
  }, [frames, playing, setting.on])

  // Add one raster source per frame shown, beneath the clouds and the night side.
  // "Ready" is reported only once a radar tile has really drawn; several tile errors
  // before any has drawn mean RainViewer's tiles are not coming.
  useEffect(() => {
    if (!shown.length) return
    const sources = new Set(shown.map((_, i) => ids(i).source))
    let loads = 0
    let errors = 0
    const last = shown[shown.length - 1]
    const onData = (e: MapSourceDataEvent) => {
      if (!e.tile || !sources.has(e.sourceId)) return
      if (loads++ === 0) onStatus({ state: 'ready', time: last.time, frameCount: shown.length })
    }
    const onError = (e: ErrorEvent) => {
      if (!sources.has((e as { sourceId?: string }).sourceId ?? '')) return
      if (loads === 0 && ++errors >= 4) onStatus({ state: 'unavailable' })
    }
    map.on('sourcedata', onData)
    map.on('error', onError)
    shown.forEach((f, i) => {
      const { source, layer } = ids(i)
      map.addSource(source, { type: 'raster', tiles: [f.tiles], tileSize: 256, maxzoom: 7, attribution: ATTRIBUTION })
      map.addLayer(
        { id: layer, type: 'raster', source, paint: { 'raster-opacity': 0, 'raster-fade-duration': 0 } },
        map.getLayer(CLOUD_ANCHOR) ? CLOUD_ANCHOR : undefined,
      )
    })
    return () => {
      map.off('sourcedata', onData)
      map.off('error', onError)
      shown.forEach((_, i) => {
        const { source, layer } = ids(i)
        if (map.getLayer(layer)) map.removeLayer(layer)
        if (map.getSource(source)) map.removeSource(source)
      })
    }
  }, [map, shown, onStatus])

  // Animate the loop.
  useEffect(() => {
    if (!playing || shown.length < 2) return
    const t = window.setInterval(() => setTick((n) => n + 1), 700)
    return () => window.clearInterval(t)
  }, [playing, shown.length])

  useEffect(() => {
    if (!shown.length) return
    const current = playing ? tick % shown.length : shown.length - 1
    shown.forEach((f, i) => {
      const { layer } = ids(i)
      if (map.getLayer(layer)) map.setPaintProperty(layer, 'raster-opacity', i === current ? setting.opacity : 0)
      if (i === current && playing && map.getSource(ids(i).source)?.loaded()) onStatus({ state: 'ready', time: f.time, frameCount: shown.length })
    })
  }, [map, shown, tick, playing, setting.opacity, onStatus])

  return null
}
