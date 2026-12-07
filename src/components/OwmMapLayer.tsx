import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
import { useEffect, useState } from 'react'
import { RADAR_ANCHOR } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { RELAY, relayStatus } from '../lib/relay'
import { pressureOverlay, pressureStatus, windOverlay, windStatus } from '../lib/scienceOverlays'

/**
 * OpenWeatherMap's live Wind Map and Barometric Pressure map. Tiles come through
 * our relay (api/relay.ts), which adds OWM_KEY on the server and only fetches
 * the layers on its allowlist, so the key never reaches the browser. Without a
 * key on the server the layer stays off and its toggle is not offered.
 */

export type OwmMap = 'wind' | 'pressure'

const SPEC = {
  wind: { store: windOverlay, status: windStatus, name: 'Wind' },
  pressure: { store: pressureOverlay, status: pressureStatus, name: 'Pressure' },
}

const LOAD_TIMEOUT_MS = 20_000
const REFRESH_MS = 30 * 60 * 1000
const ATTRIBUTION = 'Wind &amp; pressure © <a href="https://openweathermap.org" target="_blank" rel="noopener">OpenWeather</a>'

export function OwmMapLayer({ map, layer }: { map: MLMap; layer: OwmMap }) {
  const { store, status, name } = SPEC[layer]
  const setting = useStore(store)
  const [owm, setOwm] = useState<boolean | null>(null)
  const [epoch, setEpoch] = useState(0)
  useEffect(() => {
    let live = true
    void relayStatus().then((s) => live && setOwm(s.owm))
    return () => {
      live = false
    }
  }, [])

  // Fresh tiles every half hour while the layer is on.
  useEffect(() => {
    if (!setting.on) return
    const t = window.setInterval(() => setEpoch((n) => n + 1), REFRESH_MS)
    return () => window.clearInterval(t)
  }, [setting.on])

  useEffect(() => {
    if (!setting.on) {
      status.set({ state: 'off' })
      return
    }
    if (owm === null) {
      status.set({ state: 'loading' })
      return
    }
    if (!owm) {
      status.set({ state: 'unavailable', detail: 'Needs the OpenWeatherMap key on the server' })
      return
    }
    const id = `owm-${layer}`
    let loads = 0
    let errors = 0
    let failed = false
    const fail = () => {
      if (failed || loads > 0) return
      failed = true
      status.set({ state: 'unavailable', detail: 'OpenWeatherMap is not answering right now' })
    }
    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== id) return
      if (++errors >= 3) fail()
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId !== id || !e.tile) return
      if (loads++ === 0) status.set({ state: 'ready', detail: `OpenWeatherMap Live ${name} · refreshed every 30 min` })
    }
    status.set({ state: 'loading' })
    const watchdog = window.setTimeout(fail, LOAD_TIMEOUT_MS)
    map.on('error', onError)
    map.on('sourcedata', onData)
    map.addSource(id, {
      type: 'raster',
      // The epoch makes each half-hourly refresh a new set of tile addresses.
      tiles: [`${location.origin}${RELAY}?op=owm-tile&layer=${layer}&z={z}&x={x}&y={y}&t=${epoch}`],
      tileSize: 256,
      maxzoom: 10,
      attribution: ATTRIBUTION,
    })
    map.addLayer(
      { id, type: 'raster', source: id, paint: { 'raster-opacity': store.get().opacity, 'raster-fade-duration': 300 } },
      map.getLayer(RADAR_ANCHOR) ? RADAR_ANCHOR : undefined,
    )
    return () => {
      window.clearTimeout(watchdog)
      map.off('error', onError)
      map.off('sourcedata', onData)
      if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(id)) map.removeSource(id)
    }
  }, [map, layer, name, store, status, setting.on, owm, epoch])

  useEffect(() => {
    const id = `owm-${layer}`
    if (map.getLayer(id)) map.setPaintProperty(id, 'raster-opacity', setting.opacity)
  }, [map, layer, setting.opacity])

  return null
}
