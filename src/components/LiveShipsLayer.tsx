import type { GeoJSONSource, Map as MLMap, MapMouseEvent } from 'maplibre-gl'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { aisSettings, streamPlan } from '../lib/aisSettings'
import { useStore } from '../lib/persisted'
import { fetchDigitraffic, parseAisMessage, SHIP_LAYER, shipAt, simulatedFleet, vesselStore, type Vessel } from '../lib/vessels'
import type { Selection } from '../state'

/**
 * Live Vessel Radar.
 *
 * Off by default. When on, the globe always carries a simulated fleet on the
 * principal shipping lanes and the real Baltic traffic from Digitraffic. Zoomed
 * in, it also opens an AIS stream for the area in view:
 *  - AISStream.io, with a key the reader has saved in this browser: the view
 *    itself (up to 40° × 40°) from zoom 3;
 *  - OpenWaters, with a saved or built-in token: an 18° × 18° window from zoom
 *    4.5; with no token at all, a 4° × 4° window.
 * If the stream will not connect, the other two sources simply carry on.
 *
 * A followed vessel keeps the camera on it as it moves, with its wake drawn
 * behind it; the reader's first drag ends the follow.
 */

const OPENWATERS_URL = 'wss://ais.openwaters.io/v1/stream'
const AISSTREAM_URL = 'wss://stream.aisstream.io/v0/stream'

const SHIP_HALO = 'live-ships-halo'
const SOURCE = 'live-ships'
const TRAIL_SRC = 'live-ships-trail'
const TRAIL_LAYER = 'live-ships-trail'
const ICON_LIVE = 'kl-ship-live'
const ICON_SIM = 'kl-ship-sim'
const SIM_TICK_MS = 5_000
const DIGITRAFFIC_MS = 60_000
/** Back off this long after the AIS stream fails before trying it again. */
const STREAM_RETRY_MS = 120_000

export type ShipFeed = 'idle' | 'connecting' | 'live' | 'unavailable'

export interface ShipStatus {
  on: boolean
  stream: ShipFeed
  /** Which AIS stream is (or would be) open. */
  provider: 'openwaters' | 'aisstream'
  /** Where its key came from: saved in this browser, built into the site, or none. */
  keySource: 'browser' | 'site' | 'none'
  /** Width of the stream window in degrees (the view itself for AISStream). */
  windowDeg: number
  /** Zoom at which the stream opens. */
  minZoom: number
  zoomedIn: boolean
  counts: { openwaters: number; aisstream: number; digitraffic: number; simulated: number }
  digitraffic: 'idle' | 'ok' | 'unavailable'
  /** Why the stream stopped, in plain words, when it said. */
  streamNote?: string
}

interface Props {
  map: MLMap
  on: boolean
  selectedId: string | null
  /** The vessel the camera follows, if any. */
  followId: string | null
  onFollowEnd: () => void
  onSelect: (s: Selection) => void
  onStatus: (s: ShipStatus) => void
}

/** A pointed hull seen from above, drawn once into an icon. */
/**
 * A ship seen from above, bow up: rotated on the map to its true heading (or
 * course over ground). Drawn at 2× for a crisp 20 px icon: a pointed bow, a
 * square transom, a deck centreline, the bridge and a short bow wake.
 */
function hullIcon(fill: string, stroke: string, hollow: boolean) {
  const size = 44
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')!
  g.translate(size / 2, size / 2)
  g.lineJoin = 'round'
  g.lineCap = 'round'
  // Bow wake: two short diverging lines off the stem.
  g.beginPath()
  g.moveTo(-3.5, -19)
  g.lineTo(-7.5, -12)
  g.moveTo(3.5, -19)
  g.lineTo(7.5, -12)
  g.lineWidth = 1.6
  g.strokeStyle = 'rgba(234,227,210,0.55)'
  g.stroke()
  // Hull
  g.beginPath()
  g.moveTo(0, -17)
  g.bezierCurveTo(5.5, -11, 7, -5, 7, 2)
  g.lineTo(7, 13)
  g.lineTo(5.2, 15.5)
  g.lineTo(-5.2, 15.5)
  g.lineTo(-7, 13)
  g.lineTo(-7, 2)
  g.bezierCurveTo(-7, -5, -5.5, -11, 0, -17)
  g.closePath()
  g.fillStyle = hollow ? 'rgba(11,19,30,0.55)' : fill
  g.fill()
  g.lineWidth = 2.2
  g.strokeStyle = stroke
  g.stroke()
  // Deck centreline and bridge
  g.beginPath()
  g.moveTo(0, -11)
  g.lineTo(0, 11)
  g.moveTo(-4, 6)
  g.lineTo(4, 6)
  g.moveTo(-4, 9)
  g.lineTo(4, 9)
  g.lineWidth = 1.4
  g.strokeStyle = hollow ? fill || stroke : stroke
  g.globalAlpha = 0.75
  g.stroke()
  g.globalAlpha = 1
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

export function LiveShipsLayer({ map, on, selectedId, followId, onFollowEnd, onSelect, onStatus }: Props) {
  const version = useSyncExternalStore(vesselStore.subscribe, vesselStore.version)
  const settings = useStore(aisSettings)
  const plan = streamPlan(settings)
  const planKey = `${plan.provider}|${plan.key}`
  const status = useRef<ShipStatus>({
    on: false,
    stream: 'idle',
    provider: plan.provider,
    keySource: plan.keySource,
    windowDeg: plan.provider === 'aisstream' ? 40 : plan.key ? 18 : 4,
    minZoom: plan.provider === 'aisstream' ? 3 : 4.5,
    zoomedIn: false,
    counts: { openwaters: 0, aisstream: 0, digitraffic: 0, simulated: 0 },
    digitraffic: 'idle',
  })
  const onSelectRef = useRef(onSelect)
  const onStatusRef = useRef(onStatus)
  const onFollowEndRef = useRef(onFollowEnd)
  useEffect(() => {
    onSelectRef.current = onSelect
    onStatusRef.current = onStatus
    onFollowEndRef.current = onFollowEnd
  })
  const report = (patch: Partial<ShipStatus>) => {
    status.current = {
      ...status.current,
      ...patch,
      counts: {
        openwaters: vesselStore.count('openwaters'),
        aisstream: vesselStore.count('aisstream'),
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
    map.addSource(TRAIL_SRC, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } })
    map.addLayer({
      id: TRAIL_LAYER,
      type: 'line',
      source: TRAIL_SRC,
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#E9C46A',
        'line-width': ['interpolate', ['linear'], ['zoom'], 2, 1.5, 8, 3],
        'line-opacity': 0.75,
        'line-dasharray': [1.5, 1.2],
      },
    })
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
      for (const id of [SHIP_LAYER, SHIP_HALO, TRAIL_LAYER]) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of [SOURCE, TRAIL_SRC]) if (map.getSource(id)) map.removeSource(id)
    }
  }, [map, on])

  // Push store changes to the globe, and draw the wake of the followed (or selected) ship.
  const wakeId = followId ?? selectedId
  useEffect(() => {
    if (!on) return
    ;(map.getSource(SOURCE) as GeoJSONSource | undefined)?.setData(toGeoJSON(vesselStore.all()))
    const trail = wakeId ? vesselStore.trail(wakeId) : []
    const now = wakeId ? vesselStore.get(wakeId) : undefined
    const coords = now ? [...trail, [now.lon, now.lat] as [number, number]] : trail
    ;(map.getSource(TRAIL_SRC) as GeoJSONSource | undefined)?.setData({
      type: 'FeatureCollection',
      features: coords.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: unwrap(coords) } }] : [],
    })
  }, [map, on, version, wakeId])

  useEffect(() => {
    if (map.getLayer(SHIP_HALO)) map.setFilter(SHIP_HALO, ['==', ['get', 'id'], followId ?? selectedId ?? ''])
  }, [map, on, selectedId, followId])

  // ---- follow mode -------------------------------------------------------------------
  useEffect(() => {
    if (!on || !followId) return
    // A drag, wheel or pinch by the reader hands the camera back.
    const stop = (e: { originalEvent?: unknown }) => {
      if (e.originalEvent) onFollowEndRef.current()
    }
    map.on('dragstart', stop)
    map.on('wheel', stop)
    map.on('touchstart', stop)
    return () => {
      map.off('dragstart', stop)
      map.off('wheel', stop)
      map.off('touchstart', stop)
    }
  }, [map, on, followId])

  // Where the camera was last sent: other ships' updates must not restart the glide.
  const followTarget = useRef<string>('')
  useEffect(() => {
    if (!on || !followId) {
      followTarget.current = ''
      return
    }
    const v = vesselStore.get(followId)
    if (!v) return
    const target = `${followId}|${v.lon}|${v.lat}`
    if (target === followTarget.current) return
    const c = map.getCenter()
    const p = map.project([v.lon, v.lat])
    const q = map.project(c)
    // Only steer when the ship has drifted a few pixels from the centre.
    if (Math.hypot(p.x - q.x, p.y - q.y) < 4 && !map.isMoving()) return
    followTarget.current = target
    map.easeTo({ center: [v.lon, v.lat], duration: 900, essential: true })
  }, [map, on, followId, version])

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

  // Radar off: forget every wake.
  useEffect(() => {
    if (!on) vesselStore.clear()
  }, [on])

  // ---- the AIS stream for the area in view ---------------------------------------------
  useEffect(() => {
    const { provider, key, keySource } = streamPlan(aisSettings.get())
    const aisstream = provider === 'aisstream'
    const minZoom = aisstream ? 3 : 4.5
    const fixedDeg = key ? 18 : 4
    const source = provider
    reportRef.current({ provider, keySource, minZoom, windowDeg: aisstream ? 40 : fixedDeg, streamNote: undefined })
    if (!on) {
      reportRef.current({ on: false, stream: 'idle', zoomedIn: false })
      return
    }
    reportRef.current({ on: true })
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

    const fail = (note?: string) => {
      close()
      failedAt = Date.now()
      vesselStore.clear(source)
      reportRef.current({ stream: 'unavailable', streamNote: note })
    }

    /** The box to ask for: the view itself (AISStream), else a fixed window round the centre. */
    const windowFor = (): [number, number, number, number] => {
      const c = map.getCenter().wrap()
      if (aisstream) {
        const b = map.getBounds()
        const halfLon = Math.min(20, Math.max(1, (b.getEast() - b.getWest()) / 2))
        const halfLat = Math.min(20, Math.max(1, (b.getNorth() - b.getSouth()) / 2))
        const lat = Math.max(-90 + halfLat, Math.min(90 - halfLat, c.lat))
        return [c.lng - halfLon, lat - halfLat, c.lng + halfLon, lat + halfLat]
      }
      const half = fixedDeg / 2
      const lat = Math.max(-90 + half, Math.min(90 - half, c.lat))
      return [c.lng - half, lat - half, c.lng + half, lat + half]
    }

    const connect = () => {
      box = windowFor()
      const [w, s, e, n] = box
      heard = false
      reportRef.current({ stream: 'connecting', streamNote: undefined, windowDeg: Math.round(Math.max(e - w, n - s)) })
      const url = aisstream ? AISSTREAM_URL : key ? `${OPENWATERS_URL}?key=${encodeURIComponent(key)}` : OPENWATERS_URL
      try {
        ws = new WebSocket(url)
        ws.binaryType = 'arraybuffer'
      } catch {
        fail()
        return
      }
      ws.onopen = () => {
        // Ask only for the box in view. AISStream wants its key and boxes as [[lat, lon], [lat, lon]].
        const boxes = [
          [
            [s, w],
            [n, e],
          ],
        ]
        ws?.send(
          JSON.stringify(
            aisstream
              ? {
                  APIKey: key,
                  BoundingBoxes: boxes,
                  FilterMessageTypes: ['PositionReport', 'StandardClassBPositionReport', 'ExtendedClassBPositionReport', 'ShipStaticData'],
                }
              : { type: 'subscribe', bbox: [w, s, e, n], BoundingBoxes: boxes, ...(key ? { APIKey: key } : {}) },
          ),
        )
      }
      ws.onmessage = (ev) => {
        let json: unknown
        try {
          const text = typeof ev.data === 'string' ? ev.data : new TextDecoder().decode(ev.data as ArrayBuffer)
          json = JSON.parse(text)
        } catch {
          return
        }
        const err = (json as { error?: unknown })?.error
        if (typeof err === 'string') {
          fail(/key/i.test(err) ? 'The service refused the key' : err.slice(0, 80))
          return
        }
        const parsed = parseAisMessage(json, source)
        const inside = parsed.filter((v) => v.lon >= w && v.lon <= e && v.lat >= s && v.lat <= n)
        if (!inside.length) return
        if (!heard) {
          heard = true
          reportRef.current({ stream: 'live' })
        }
        vesselStore.upsert(source, inside)
      }
      ws.onerror = () => fail()
      ws.onclose = () => !disposed && fail()
      // No position within 15 s: treat the stream as unavailable.
      watchdog = window.setTimeout(() => !heard && fail(aisstream && !key ? 'Add an AISStream key in the radar console' : undefined), 15_000)
    }

    const update = () => {
      const zoomedIn = map.getZoom() >= minZoom
      if (zoomedIn !== status.current.zoomedIn) reportRef.current({ zoomedIn })
      if (!zoomedIn) {
        if (ws) {
          close()
          vesselStore.clear(source)
          reportRef.current({ stream: 'idle' })
        }
        return
      }
      if (aisstream && !key) {
        reportRef.current({ stream: 'unavailable', streamNote: 'Add an AISStream key in the radar console' })
        return
      }
      if (failedAt && Date.now() - failedAt < STREAM_RETRY_MS) return
      const c = map.getCenter().wrap()
      // Re-subscribe once the view centre leaves the inner half of the box (or the view outgrows it).
      let drifted = false
      if (box) {
        const halfW = (box[2] - box[0]) / 2
        const halfH = (box[3] - box[1]) / 2
        const dLon = Math.abs(((c.lng - (box[0] + halfW) + 540) % 360) - 180)
        drifted = dLon > halfW / 2 || Math.abs(c.lat - (box[1] + halfH)) > halfH / 2
        if (aisstream && !drifted) {
          const b = map.getBounds()
          drifted = b.getEast() - b.getWest() > halfW * 2.6 || (b.getEast() - b.getWest() < halfW * 0.5 && halfW > 1.5)
        }
      }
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
      vesselStore.clear(source)
    }
    // planKey: reconnect when the reader saves a different key or provider.
  }, [map, on, planKey])

  return null
}

/** Keeps a wake continuous across the antimeridian. */
function unwrap(coords: [number, number][]): [number, number][] {
  const out: [number, number][] = []
  for (const [lon, lat] of coords) {
    const prev = out[out.length - 1]
    let x = lon
    if (prev) while (x - prev[0] > 180) x -= 360
    if (prev) while (prev[0] - x > 180) x += 360
    out.push([x, lat])
  }
  return out
}
