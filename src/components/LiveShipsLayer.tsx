import type { GeoJSONSource, Map as MLMap, MapMouseEvent } from 'maplibre-gl'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { fetchDigitraffic, parseAisMessage, SHIP_LAYER, shipAt, simulatedFleet, vesselStore, type Vessel } from '../lib/vessels'
import type { Selection } from '../state'

/**
 * Live Vessel Radar.
 *
 * Off by default. When on, the globe always carries a simulated fleet on the
 * principal shipping lanes and the real Baltic traffic from Digitraffic. Zoomed
 * in to 4.5 or closer, it also opens the OpenWaters AIS stream for the area in
 * view: an 18° × 18° window with a token, 4° × 4° without. If that stream will
 * not connect, the other two sources simply carry on.
 */

// Read silently at build time; never shown or asked for in the interface.
const OPENWATERS_TOKEN = import.meta.env.VITE_OPENWATERS_TOKEN || ''
const OPENWATERS_URL = 'wss://ais.openwaters.io/v1/stream'

const SHIP_HALO = 'live-ships-halo'
const SOURCE = 'live-ships'
const ICON_LIVE = 'kl-ship-live'
const ICON_SIM = 'kl-ship-sim'
const MIN_STREAM_ZOOM = 4.5
const SIM_TICK_MS = 5_000
const DIGITRAFFIC_MS = 60_000
/** Back off this long after the AIS stream fails before trying it again. */
const STREAM_RETRY_MS = 120_000

export type ShipFeed = 'idle' | 'connecting' | 'live' | 'unavailable'

export interface ShipStatus {
  on: boolean
  stream: ShipFeed
  /** Width of the stream window in degrees: 18 with a token, 4 without. */
  windowDeg: number
  zoomedIn: boolean
  counts: { openwaters: number; digitraffic: number; simulated: number }
  digitraffic: 'idle' | 'ok' | 'unavailable'
}

interface Props {
  map: MLMap
  on: boolean
  selectedId: string | null
  onSelect: (s: Selection) => void
  onStatus: (s: ShipStatus) => void
}

/** A pointed hull seen from above, drawn once into an icon. */
function hullIcon(fill: string, stroke: string, hollow: boolean) {
  const size = 40
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  g.translate(size / 2, size / 2)
  g.beginPath()
  g.moveTo(0, -15)
  g.quadraticCurveTo(7, -5, 6, 9)
  g.lineTo(4, 13)
  g.lineTo(-4, 13)
  g.lineTo(-6, 9)
  g.quadraticCurveTo(-7, -5, 0, -15)
  g.closePath()
  g.lineWidth = 2.4
  g.strokeStyle = stroke
  if (!hollow) {
    g.fillStyle = fill
    g.fill()
  } else {
    g.fillStyle = 'rgba(11,19,30,0.55)'
    g.fill()
  }
  g.stroke()
  return { width: size, height: size, data: new Uint8Array(g.getImageData(0, 0, size, size).data.buffer) }
}

function toGeoJSON(list: Vessel[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: list.map((v) => ({
      type: 'Feature',
      properties: { id: v.id, course: v.heading ?? v.cog ?? 0, sim: v.source === 'simulated', moving: (v.sog ?? 0) > 0.5 },
      geometry: { type: 'Point', coordinates: [v.lon, v.lat] },
    })),
  }
}

export function LiveShipsLayer({ map, on, selectedId, onSelect, onStatus }: Props) {
  const version = useSyncExternalStore(vesselStore.subscribe, vesselStore.version)
  const status = useRef<ShipStatus>({
    on: false,
    stream: 'idle',
    windowDeg: OPENWATERS_TOKEN ? 18 : 4,
    zoomedIn: false,
    counts: { openwaters: 0, digitraffic: 0, simulated: 0 },
    digitraffic: 'idle',
  })
  const onSelectRef = useRef(onSelect)
  const onStatusRef = useRef(onStatus)
  useEffect(() => {
    onSelectRef.current = onSelect
    onStatusRef.current = onStatus
  })
  const report = (patch: Partial<ShipStatus>) => {
    status.current = {
      ...status.current,
      ...patch,
      counts: {
        openwaters: vesselStore.count('openwaters'),
        digitraffic: vesselStore.count('digitraffic'),
        simulated: vesselStore.count('simulated'),
      },
    }
    onStatusRef.current(status.current)
  }
  const reportRef = useRef(report)
  useEffect(() => {
    reportRef.current = report
  })

  // ---- layers ---------------------------------------------------------------
  useEffect(() => {
    if (!on) return
    if (!map.hasImage(ICON_LIVE)) map.addImage(ICON_LIVE, hullIcon('#E9C46A', '#1A140C', false), { pixelRatio: 2 })
    if (!map.hasImage(ICON_SIM)) map.addImage(ICON_SIM, hullIcon('', '#9FB3C8', true), { pixelRatio: 2 })
    map.addSource(SOURCE, { type: 'geojson', data: toGeoJSON(vesselStore.all()) })
    map.addLayer({
      id: SHIP_HALO,
      type: 'circle',
      source: SOURCE,
      filter: ['==', ['get', 'id'], ''],
      paint: {
        'circle-radius': 14,
        'circle-color': 'rgba(0,0,0,0)',
        'circle-stroke-color': '#E9C46A',
        'circle-stroke-width': 2,
        'circle-pitch-alignment': 'map',
      },
    })
    map.addLayer({
      id: SHIP_LAYER,
      type: 'symbol',
      source: SOURCE,
      layout: {
        'icon-image': ['case', ['get', 'sim'], ICON_SIM, ICON_LIVE],
        'icon-rotate': ['get', 'course'],
        'icon-rotation-alignment': 'map',
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.75, 5, 1.05, 9, 1.5],
      },
      paint: { 'icon-opacity': ['case', ['get', 'moving'], 1, 0.7] },
    })

    const click = (e: MapMouseEvent) => {
      const v = shipAt(map, e.point)
      if (v) onSelectRef.current({ kind: 'ship', id: v.id, lng: v.lon, lat: v.lat })
    }
    const enter = () => (map.getCanvas().style.cursor = 'pointer')
    const leave = () => (map.getCanvas().style.cursor = '')
    map.on('click', click)
    map.on('mouseenter', SHIP_LAYER, enter)
    map.on('mouseleave', SHIP_LAYER, leave)

    return () => {
      map.off('click', click)
      map.off('mouseenter', SHIP_LAYER, enter)
      map.off('mouseleave', SHIP_LAYER, leave)
      leave()
      for (const id of [SHIP_LAYER, SHIP_HALO]) if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
  }, [map, on])

  // Push store changes to the globe.
  useEffect(() => {
    if (!on) return
    ;(map.getSource(SOURCE) as GeoJSONSource | undefined)?.setData(toGeoJSON(vesselStore.all()))
  }, [map, on, version])

  useEffect(() => {
    if (map.getLayer(SHIP_HALO)) map.setFilter(SHIP_HALO, ['==', ['get', 'id'], selectedId ?? ''])
  }, [map, on, selectedId])

  // ---- simulated fleet --------------------------------------------------------
  useEffect(() => {
    if (!on) return
    const tick = () => {
      vesselStore.replace('simulated', simulatedFleet())
      reportRef.current({})
    }
    tick()
    const t = window.setInterval(tick, SIM_TICK_MS)
    return () => {
      window.clearInterval(t)
      vesselStore.clear('simulated')
    }
  }, [on])

  // ---- Digitraffic (Baltic) -----------------------------------------------------
  useEffect(() => {
    if (!on) return
    let ctrl = new AbortController()
    const load = () => {
      ctrl.abort()
      ctrl = new AbortController()
      fetchDigitraffic(ctrl.signal)
        .then((list) => {
          vesselStore.replace('digitraffic', list)
          reportRef.current({ digitraffic: 'ok' })
        })
        .catch((e: unknown) => {
          if ((e as Error)?.name !== 'AbortError') reportRef.current({ digitraffic: 'unavailable' })
        })
    }
    load()
    const t = window.setInterval(load, DIGITRAFFIC_MS)
    return () => {
      window.clearInterval(t)
      ctrl.abort()
      vesselStore.clear('digitraffic')
    }
  }, [on])

  // ---- OpenWaters AIS stream, zoomed in --------------------------------------------
  useEffect(() => {
    if (!on) {
      reportRef.current({ on: false, stream: 'idle', zoomedIn: false })
      return
    }
    reportRef.current({ on: true })
    const half = (OPENWATERS_TOKEN ? 18 : 4) / 2
    let ws: WebSocket | null = null
    let box: [number, number, number, number] | null = null // [w, s, e, n]
    let failedAt = 0
    let heard = false
    let watchdog = 0
    let disposed = false

    const close = () => {
      window.clearTimeout(watchdog)
      if (ws) {
        ws.onopen = ws.onmessage = ws.onerror = ws.onclose = null
        ws.close()
        ws = null
      }
      box = null
    }

    const fail = () => {
      close()
      failedAt = Date.now()
      vesselStore.clear('openwaters')
      reportRef.current({ stream: 'unavailable' })
    }

    const connect = () => {
      const c = map.getCenter()
      const lat = Math.max(-90 + half, Math.min(90 - half, c.lat))
      const lon = c.wrap().lng
      box = [lon - half, lat - half, lon + half, lat + half]
      const url = OPENWATERS_TOKEN ? `${OPENWATERS_URL}?key=${encodeURIComponent(OPENWATERS_TOKEN)}` : OPENWATERS_URL
      heard = false
      reportRef.current({ stream: 'connecting' })
      try {
        ws = new WebSocket(url)
      } catch {
        fail()
        return
      }
      const [w, s, e, n] = box
      ws.onopen = () => {
        // Ask only for the window in view (sent in the two common shapes).
        ws?.send(
          JSON.stringify({
            type: 'subscribe',
            bbox: [w, s, e, n],
            BoundingBoxes: [
              [
                [s, w],
                [n, e],
              ],
            ],
            ...(OPENWATERS_TOKEN ? { APIKey: OPENWATERS_TOKEN } : {}),
          }),
        )
      }
      ws.onmessage = (ev) => {
        let parsed: Vessel[] = []
        try {
          parsed = parseAisMessage(JSON.parse(typeof ev.data === 'string' ? ev.data : ''))
        } catch {
          return
        }
        const inside = parsed.filter((v) => v.lon >= w && v.lon <= e && v.lat >= s && v.lat <= n)
        if (!inside.length) return
        if (!heard) {
          heard = true
          reportRef.current({ stream: 'live' })
        }
        vesselStore.upsert('openwaters', inside)
      }
      ws.onerror = fail
      ws.onclose = () => !disposed && fail()
      // No position within 12 s: treat the stream as unavailable.
      watchdog = window.setTimeout(() => !heard && fail(), 12_000)
    }

    const update = () => {
      const zoomedIn = map.getZoom() >= MIN_STREAM_ZOOM
      if (zoomedIn !== status.current.zoomedIn) reportRef.current({ zoomedIn })
      if (!zoomedIn) {
        if (ws) {
          close()
          vesselStore.clear('openwaters')
          reportRef.current({ stream: 'idle' })
        }
        return
      }
      if (failedAt && Date.now() - failedAt < STREAM_RETRY_MS) return
      const c = map.getCenter().wrap()
      // Re-subscribe once the view centre leaves the inner half of the window.
      const drifted = box && (Math.abs(c.lng - (box[0] + half)) > half / 2 || Math.abs(c.lat - (box[1] + half)) > half / 2)
      if (!ws || drifted) {
        close()
        connect()
      }
    }

    update()
    map.on('moveend', update)
    return () => {
      disposed = true
      map.off('moveend', update)
      close()
      vesselStore.clear('openwaters')
    }
  }, [map, on])

  return null
}
