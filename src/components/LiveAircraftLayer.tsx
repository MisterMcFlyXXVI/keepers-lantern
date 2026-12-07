import type { Map as MLMap } from 'maplibre-gl'
import { useEffect } from 'react'
import { aircraftOn, aircraftRetry, aircraftStatus, fetchAircraft, type Aircraft } from '../lib/aircraft'
import { RADAR_ANCHOR } from '../lib/basemaps'
import { registerMapClick } from '../lib/mapClick'
import { useStore } from '../lib/persisted'
import type { Selection } from '../state'

/**
 * Live Transoceanic Aircraft: cruising flights above 5,000 m from the OpenSky
 * Network, refreshed every ten minutes while the switch is on (the server shares
 * one snapshot with every visitor, and the anonymous allowance is per server).
 * Polling pauses on a hidden tab and stops for good once OpenSky says the daily
 * allowance is spent. Each aircraft is a small plane turned to its track; a tap
 * opens its reading.
 */

const SRC = 'live-aircraft'
const LAYER = { plane: 'live-aircraft-plane', selected: 'live-aircraft-selected' } as const
const ICON = 'live-aircraft-icon'
const REFRESH_MS = 600_000

function planeSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24">
    <path d="M12 2.5c.8 0 1.3.8 1.3 1.8v5.4l7.2 4.2v1.9l-7.2-2.2v4.3l2 1.5v1.5L12 20l-3.3 1v-1.5l2-1.5v-4.3l-7.2 2.2v-1.9l7.2-4.2V4.3c0-1 .5-1.8 1.3-1.8z" fill="#EAD7A4" stroke="#0B131E" stroke-width=".9" stroke-linejoin="round"/>
  </svg>`
}

const toFeatures = (list: Aircraft[]): GeoJSON.FeatureCollection => ({
  type: 'FeatureCollection',
  features: list.map((a) => ({
    type: 'Feature' as const,
    properties: { id: a.id, track: a.trackDeg ?? 0 },
    geometry: { type: 'Point' as const, coordinates: [a.lon, a.lat] },
  })),
})

export function LiveAircraftLayer({ map, selection, onSelect }: { map: MLMap; selection: Selection | null; onSelect: (s: Selection) => void }) {
  const on = useStore(aircraftOn)
  const retry = useStore(aircraftRetry)

  useEffect(() => {
    if (!on) {
      aircraftStatus.set({ state: 'off' })
      return
    }
    let live = true
    let stopped = false
    let latest: Aircraft[] = []
    map.addSource(SRC, { type: 'geojson', data: toFeatures([]) })
    const addLayers = () => {
      if (!live || map.getLayer(LAYER.plane)) return
      map.addLayer(
        {
          id: LAYER.plane,
          type: 'symbol',
          source: SRC,
          layout: {
            'icon-image': ICON,
            'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.35, 5, 0.55, 9, 0.8],
            'icon-rotate': ['get', 'track'],
            'icon-rotation-alignment': 'map',
            'icon-allow-overlap': true,
          },
        },
        map.getLayer(RADAR_ANCHOR) ? RADAR_ANCHOR : undefined,
      )
      map.addLayer(
        {
          id: LAYER.selected,
          type: 'circle',
          source: SRC,
          filter: ['==', ['get', 'id'], ''],
          paint: { 'circle-radius': 12, 'circle-color': 'rgba(0,0,0,0)', 'circle-stroke-color': '#E9C46A', 'circle-stroke-width': 2, 'circle-pitch-alignment': 'map' },
        },
        map.getLayer(RADAR_ANCHOR) ? RADAR_ANCHOR : undefined,
      )
    }
    const img = new Image(40, 40)
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(planeSvg())}`
    void img.decode().then(() => {
      if (!live) return
      if (!map.hasImage(ICON)) map.addImage(ICON, img, { pixelRatio: 2 })
      addLayers()
    })
    const refresh = async () => {
      if (document.hidden || stopped) return
      if (!latest.length) aircraftStatus.set({ state: 'loading' })
      const { list, error, quota } = await fetchAircraft()
      if (!live) return
      if (error && !list.length) {
        aircraftStatus.set({ state: 'unavailable', detail: error })
        // A spent daily allowance does not refill until tomorrow: stop asking.
        if (quota) {
          stopped = true
          window.clearInterval(timer)
        }
        return
      }
      latest = list
      ;(map.getSource(SRC) as { setData?: (d: GeoJSON.FeatureCollection) => void } | undefined)?.setData?.(toFeatures(list))
      aircraftStatus.set({ state: 'ready', detail: `${list.length.toLocaleString()} aircraft above 5,000 m · OpenSky · updates every 10 minutes` })
    }
    void refresh()
    const timer = window.setInterval(() => void refresh(), REFRESH_MS)
    // Nothing is fetched while the tab is in the background; catch up on return.
    const onVisible = () => {
      if (!document.hidden && !stopped) void refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    const unregister = registerMapClick([LAYER.plane], 5, (f) => {
      const a = latest.find((x) => x.id === f.properties?.id)
      if (a) onSelect({ kind: 'aircraft', id: a.id, lng: a.lon, lat: a.lat, callsign: a.callsign, country: a.country, altM: a.altM, speedKn: a.speedKn, trackDeg: a.trackDeg })
    })
    return () => {
      live = false
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
      unregister()
      if (!map.style) return
      for (const id of Object.values(LAYER)) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SRC)) map.removeSource(SRC)
    }
  }, [map, on, onSelect, retry])

  const selectedId = selection?.kind === 'aircraft' ? selection.id : ''
  useEffect(() => {
    if (map.getLayer(LAYER.selected)) map.setFilter(LAYER.selected, ['==', ['get', 'id'], selectedId])
  }, [map, on, selectedId])

  return null
}
