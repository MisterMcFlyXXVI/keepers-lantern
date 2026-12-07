import type { ExpressionSpecification, GeoJSONSource, Map as MLMap, MapMouseEvent, PointLike } from 'maplibre-gl'
import { useEffect, useRef, useSyncExternalStore } from 'react'
import { aisSettings, OPENWATERS_MIN_ZOOM, streamPlan } from '../lib/aisSettings'
import { loadSiteOpenWatersToken, RELAY, siteOpenWatersToken } from '../lib/relay'
import { fetchWithTimeout } from '../lib/net'
import { useStore } from '../lib/persisted'
import { fetchDigitraffic, parseAisMessage, SHIP_LAYER, shipAt, STREAM_CACHE_MS, vesselStore, type Vessel } from '../lib/vessels'
import type { Selection } from '../state'

/**
 * Live Vessel Radar.
 *
 * Off by default. Every ship it draws is a genuine AIS transmission; there is no
 * simulated traffic. When on, the globe carries:
 *  - OpenWaters' global AIS vector tiles at every zoom, as brass-gold dots, so
 *    the world's shipping lanes show even with the whole Earth in view (no key);
 *  - the real Baltic and northern European traffic from Digitraffic at any zoom.
 * Zoomed in (from zoom 4) it also polls OpenWaters' vessel snapshot for the view,
 * and opens an AIS stream for the area in view:
 *  - OpenWaters (the primary worldwide feed), from zoom 3.5: the view itself,
 *    clamped to 18° × 18° with a saved or built-in token, or 4° × 4° anonymously;
 *  - AISStream.io, with a key the reader has saved in this browser: the view
 *    (up to 40° × 40°) from zoom 3.
 * The subscription follows the view, re-sent shortly after the map comes to
 * rest. Streamed ships stay in memory for 15 minutes after their last message,
 * so a region stays populated while the reader pans about it. Where no receiver
 * reaches (the open ocean), the console says so plainly.
 *
 * A followed vessel keeps the camera on it as it moves, with its wake drawn
 * behind it; the reader's first drag ends the follow.
 *
 * A ship already drawn as a detailed hull (from the stream, the snapshot or
 * Digitraffic) is hidden from the tile dots by MMSI, so no ship shows twice.
 */

const OPENWATERS_URL = 'wss://ais.openwaters.io/v1/stream'
/** Regional REST snapshot (`?bbox=w,s,e,n`) and single-ship lookup (`?mmsi=`). */
const OPENWATERS_VESSELS_URL = 'https://ais.openwaters.io/v1/vessels'
const SNAPSHOT_MIN_ZOOM = 4
const SNAPSHOT_MS = 60_000

/** OpenWaters' worldwide vessel positions as vector tiles: the zoomed-out radar. */
const TILE_SRC = 'openwaters-global-tiles'
const TILE_URL = 'https://ais.openwaters.io/v1/vessels/tiles/{z}/{x}/{y}'
const TILE_ATTRIBUTION = 'Open Waters AIS (openwaters.io/ais)'
/**
 * The vector layer inside each tile. Its name is not something this code could
 * check against the live service, so the likeliest names are each drawn (a name
 * the tiles don't carry simply draws nothing).
 */
const TILE_SOURCE_LAYERS = ['vessels', 'ships', 'ais']
const tileLayerId = (sourceLayer: string) => `${TILE_SRC}-${sourceLayer}`
const TILE_LAYERS = TILE_SOURCE_LAYERS.map(tileLayerId)
/** The MMSI of a tile feature, as text, whichever property carries it. */
const TILE_MMSI: ExpressionSpecification = ['to-string', ['coalesce', ['get', 'mmsi'], ['get', 'MMSI'], ['get', 'userid'], ['get', 'id'], '']]
/** How often the tile dots' de-duplication filter may be rebuilt. */
const DEDUP_MS = 1_000
const AISSTREAM_URL = 'wss://stream.aisstream.io/v0/stream'

const SHIP_HALO = 'live-ships-halo'
const SOURCE = 'live-ships'
const TRAIL_SRC = 'live-ships-trail'
const TRAIL_LAYER = 'live-ships-trail'
const ICON_LIVE = 'kl-ship-live'
const DIGITRAFFIC_MS = 60_000
/** Wait this long after the map comes to rest before re-subscribing. */
const RESUBSCRIBE_DEBOUNCE_MS = 450
/** A connected stream that has sent nothing for the area after this long: no coverage there. */
const QUIET_MS = 15_000
/** Back off this long after the AIS stream fails before trying it again. */
const STREAM_RETRY_MS = 120_000

/** idle: closed · connecting · open: connected, nothing heard for this area yet · live: ships arriving · unavailable */
export type ShipFeed = 'idle' | 'connecting' | 'open' | 'live' | 'unavailable'

/** What the radar can see where the reader is looking. */
export type Coverage = 'checking' | 'covered' | 'none'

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
  counts: { openwaters: number; aisstream: number; digitraffic: number }
  /** Distinct real ships on the radar (a ship in two feeds counts once). */
  total: number
  /** Real ships inside the current view. */
  inView: number
  coverage: Coverage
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
function hullIcon(fill: string, stroke: string) {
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
  g.fillStyle = fill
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
  g.strokeStyle = stroke
  g.globalAlpha = 0.75
  g.stroke()
  g.globalAlpha = 1
  return { width: size, height: size, data: new Uint8Array(g.getImageData(0, 0, size, size).data.buffer) }
}

/** Real ships inside the current view (longitudes taken across the antimeridian). */
function countInView(map: MLMap): number {
  const b = map.getBounds()
  const w = b.getWest()
  const e = b.getEast()
  const s = b.getSouth()
  const n = b.getNorth()
  const span = e - w
  let count = 0
  for (const v of vesselStore.all()) {
    if (v.lat < s || v.lat > n) continue
    if (span >= 360) {
      count++
      continue
    }
    const dx = (((v.lon - w) % 360) + 360) % 360
    if (dx <= span) count++
  }
  return count
}

/** The global-tile ship under the pointer, read from its vector-tile properties. */
function tileShipAt(map: MLMap, point: { x: number; y: number }): Vessel | undefined {
  const layers = TILE_LAYERS.filter((id) => map.getLayer(id))
  if (!layers.length) return undefined
  const r = 8
  const box: [PointLike, PointLike] = [
    [point.x - r, point.y - r],
    [point.x + r, point.y + r],
  ]
  for (const f of map.queryRenderedFeatures(box, { layers })) {
    if (f.geometry.type !== 'Point') continue
    const [lon, lat] = f.geometry.coordinates as [number, number]
    const v = parseAisMessage({ ...f.properties, lon, lat }, 'openwaters')[0]
    if (v) return v
  }
  return undefined
}

function toGeoJSON(list: Vessel[]): GeoJSON.FeatureCollection {
  return {
    type: 'FeatureCollection',
    features: list.map((v) => ({
      type: 'Feature',
      properties: { id: v.id, course: v.heading ?? v.cog ?? 0, source: v.source, moving: (v.sog ?? 0) > 0.5 },
      geometry: { type: 'Point', coordinates: [v.lon, v.lat] },
    })),
  }
}

export function LiveShipsLayer({ map, on, selectedId, followId, onFollowEnd, onSelect, onStatus }: Props) {
  const version = useSyncExternalStore(vesselStore.subscribe, vesselStore.version)
  const settings = useStore(aisSettings)
  const siteToken = useStore(siteOpenWatersToken)
  // The site's own token is fetched from the server only once the radar is turned on.
  useEffect(() => {
    if (on) loadSiteOpenWatersToken()
  }, [on])
  const plan = streamPlan(settings, siteToken)
  const planKey = `${plan.provider}|${plan.key}`
  const status = useRef<ShipStatus>({
    on: false,
    stream: 'idle',
    provider: plan.provider,
    keySource: plan.keySource,
    windowDeg: plan.provider === 'aisstream' ? 40 : plan.key ? 18 : 4,
    minZoom: plan.provider === 'aisstream' ? 3 : OPENWATERS_MIN_ZOOM,
    zoomedIn: false,
    counts: { openwaters: 0, aisstream: 0, digitraffic: 0 },
    total: 0,
    inView: 0,
    coverage: 'checking',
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
  /** When the current subscription was sent (for the 'checking' grace period). */
  const subscribedAt = useRef(0)
  const report = (patch: Partial<ShipStatus>) => {
    const next = { ...status.current, ...patch }
    const inView = next.on ? countInView(map) : 0
    const quietFor = Date.now() - subscribedAt.current
    const waiting =
      next.stream === 'connecting' || (next.stream === 'open' && quietFor < QUIET_MS) || (next.digitraffic === 'idle' && next.on)
    status.current = {
      ...next,
      counts: {
        openwaters: vesselStore.count('openwaters'),
        aisstream: vesselStore.count('aisstream'),
        digitraffic: vesselStore.count('digitraffic'),
      },
      total: vesselStore.total(),
      inView,
      coverage: inView > 0 ? 'covered' : waiting ? 'checking' : 'none',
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
    if (!map.hasImage(ICON_LIVE)) map.addImage(ICON_LIVE, hullIcon('#E9C46A', '#1A140C'), { pixelRatio: 2 })
    // The global tiles go underneath: detailed hulls and wakes draw over them.
    map.addSource(TILE_SRC, { type: 'vector', tiles: [TILE_URL], minzoom: 0, maxzoom: 14, attribution: TILE_ATTRIBUTION })
    for (const sourceLayer of TILE_SOURCE_LAYERS) {
      map.addLayer({
        id: tileLayerId(sourceLayer),
        type: 'circle',
        source: TILE_SRC,
        'source-layer': sourceLayer,
        minzoom: 0,
        maxzoom: 24,
        paint: {
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 1.8, 3, 2.4, 6, 3.4, 10, 4.6],
          'circle-color': '#E9C46A',
          'circle-opacity': 0.92,
          'circle-stroke-color': '#1A140C',
          'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 0, 0.4, 6, 1],
          'circle-pitch-alignment': 'map',
        },
      })
    }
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
        'icon-image': ICON_LIVE,
        'icon-rotate': ['get', 'course'],
        'icon-rotation-alignment': 'map',
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'icon-size': ['interpolate', ['linear'], ['zoom'], 1, 0.75, 5, 1.05, 9, 1.5],
      },
      paint: { 'icon-opacity': ['case', ['get', 'moving'], 1, 0.7] },
    })

    let details: AbortController | null = null
    const click = (e: MapMouseEvent) => {
      const v = shipAt(map, e.point)
      if (v) {
        onSelectRef.current({ kind: 'ship', id: v.id, lng: v.lon, lat: v.lat })
        return
      }
      // A zoomed-out tile dot: take its MMSI and properties, then ask for the full record.
      const tiled = tileShipAt(map, e.point)
      if (!tiled) return
      const known = vesselStore.get(tiled.id)
      const ship = known ?? tiled
      if (!known) vesselStore.upsert('openwaters', [tiled])
      onSelectRef.current({ kind: 'ship', id: ship.id, lng: ship.lon, lat: ship.lat })
      details?.abort()
      details = new AbortController()
      fetchWithTimeout(`${OPENWATERS_VESSELS_URL}?mmsi=${tiled.mmsi}`, { signal: details.signal, timeout: 12_000 })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          const full = parseAisMessage(json, 'openwaters').filter((x) => x.mmsi === tiled.mmsi)
          if (full.length) vesselStore.upsert('openwaters', full)
        })
        .catch(() => {})
    }
    const enter = () => (map.getCanvas().style.cursor = 'pointer')
    const leave = () => (map.getCanvas().style.cursor = '')
    map.on('click', click)
    for (const id of [SHIP_LAYER, ...TILE_LAYERS]) {
      map.on('mouseenter', id, enter)
      map.on('mouseleave', id, leave)
    }

    return () => {
      details?.abort()
      map.off('click', click)
      for (const id of [SHIP_LAYER, ...TILE_LAYERS]) {
        map.off('mouseenter', id, enter)
        map.off('mouseleave', id, leave)
      }
      leave()
      for (const id of [SHIP_LAYER, SHIP_HALO, TRAIL_LAYER, ...TILE_LAYERS]) if (map.getLayer(id)) map.removeLayer(id)
      for (const id of [SOURCE, TRAIL_SRC, TILE_SRC]) if (map.getSource(id)) map.removeSource(id)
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

  // Hide the tile dot of any ship already drawn as a detailed hull (at most once a second).
  const dedupKey = useRef('')
  const dedupTimer = useRef(0)
  useEffect(() => {
    if (!on) {
      dedupKey.current = ''
      return
    }
    if (dedupTimer.current) return
    dedupTimer.current = window.setTimeout(() => {
      dedupTimer.current = 0
      const mmsis = vesselStore
        .all()
        .map((v) => String(v.mmsi))
        .sort()
      const key = mmsis.join(',')
      if (key === dedupKey.current) return
      dedupKey.current = key
      const filter: ExpressionSpecification = ['!', ['in', TILE_MMSI, ['literal', mmsis]]]
      for (const id of TILE_LAYERS) if (map.getLayer(id)) map.setFilter(id, filter)
    }, DEDUP_MS)
  }, [map, on, version])
  useEffect(() => () => window.clearTimeout(dedupTimer.current), [])

  // ---- OpenWaters regional snapshot (zoom 4 and in) -------------------------------
  useEffect(() => {
    if (!on) return
    const { key, keySource } = streamPlan(aisSettings.get())
    // Same window as the stream: 18° × 18° with a token, 4° × 4° without.
    const maxHalf = key ? 9 : 2
    let ctrl = new AbortController()
    let debounce = 0
    const load = () => {
      ctrl.abort()
      if (map.getZoom() < SNAPSHOT_MIN_ZOOM) return
      ctrl = new AbortController()
      const c = map.getCenter().wrap()
      const b = map.getBounds()
      const halfLon = Math.min(maxHalf, Math.max(0.5, (b.getEast() - b.getWest()) / 2))
      const halfLat = Math.min(maxHalf, Math.max(0.5, (b.getNorth() - b.getSouth()) / 2))
      const [w, s, e, n] = [c.lng - halfLon, Math.max(-90, c.lat - halfLat), c.lng + halfLon, Math.min(90, c.lat + halfLat)].map((x) => +x.toFixed(4))
      // The site's token is added by the server relay; a reader's own key goes straight to OpenWaters.
      const url =
        keySource === 'site'
          ? `${RELAY}?op=openwaters-vessels&bbox=${w},${s},${e},${n}`
          : `${OPENWATERS_VESSELS_URL}?bbox=${w},${s},${e},${n}${key ? `&key=${encodeURIComponent(key)}` : ''}`
      fetchWithTimeout(url, { signal: ctrl.signal, timeout: 15_000 })
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          const list = parseAisMessage(json, 'openwaters')
          if (list.length) {
            vesselStore.upsert('openwaters', list)
            reportRef.current({})
          }
        })
        .catch(() => {})
    }
    const settled = () => {
      window.clearTimeout(debounce)
      debounce = window.setTimeout(load, RESUBSCRIBE_DEBOUNCE_MS)
    }
    load()
    map.on('moveend', settled)
    const t = window.setInterval(load, SNAPSHOT_MS)
    return () => {
      ctrl.abort()
      window.clearTimeout(debounce)
      window.clearInterval(t)
      map.off('moveend', settled)
    }
  }, [map, on, planKey])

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

  // ---- the stream cache and the coverage line ----------------------------------
  // Streamed ships are kept for 15 minutes after their last message; the view's
  // count (and so the coverage line) is refreshed as ships arrive and leave.
  useEffect(() => {
    if (!on) return
    const prune = () => {
      vesselStore.prune('openwaters', STREAM_CACHE_MS)
      vesselStore.prune('aisstream', STREAM_CACHE_MS)
      reportRef.current({})
    }
    const t = window.setInterval(prune, 5_000)
    return () => window.clearInterval(t)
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
    const minZoom = aisstream ? 3 : OPENWATERS_MIN_ZOOM
    // Largest box asked for: AISStream 40° × 40°; OpenWaters 18° × 18° with a token, 4° × 4° without.
    const maxHalf = aisstream ? 20 : key ? 9 : 2
    const source = provider
    reportRef.current({ provider, keySource, minZoom, windowDeg: maxHalf * 2, streamNote: undefined })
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
    let debounce = 0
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

    // A failed stream keeps the ships it already reported: they age out of the cache.
    const fail = (note?: string) => {
      close()
      failedAt = Date.now()
      reportRef.current({ stream: 'unavailable', streamNote: note })
    }

    /** The view's bounding box, clamped about its centre to the feed's largest window. */
    const windowFor = (): [number, number, number, number] => {
      const c = map.getCenter().wrap()
      const b = map.getBounds()
      const halfLon = Math.min(maxHalf, Math.max(0.5, (b.getEast() - b.getWest()) / 2))
      const halfLat = Math.min(maxHalf, Math.max(0.5, (b.getNorth() - b.getSouth()) / 2))
      const lat = Math.max(-90 + halfLat, Math.min(90 - halfLat, c.lat))
      return [c.lng - halfLon, lat - halfLat, c.lng + halfLon, lat + halfLat]
    }

    const subscribeMessage = ([w, s, e, n]: [number, number, number, number]) => {
      // AISStream wants its key and boxes as [[lat, lon], [lat, lon]]; OpenWaters takes a bbox (and the same boxes).
      const boxes = [
        [
          [s, w],
          [n, e],
        ],
      ]
      return JSON.stringify(
        aisstream
          ? { APIKey: key, BoundingBoxes: boxes, FilterMessageTypes: ['PositionReport', 'StandardClassBPositionReport', 'ExtendedClassBPositionReport', 'ShipStaticData'] }
          : { type: 'subscribe', bbox: [w, s, e, n], BoundingBoxes: boxes, ...(key ? { APIKey: key } : {}) },
      )
    }

    /** Points the open stream at a new box (or opens one). */
    const subscribe = () => {
      box = windowFor()
      const [w, s, e, n] = box
      subscribedAt.current = Date.now()
      reportRef.current({ windowDeg: Math.round(Math.max(e - w, n - s)) })
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(subscribeMessage(box))
        if (!heard) reportRef.current({ stream: 'open' })
        return
      }
      connect()
    }

    const connect = () => {
      const b = box ?? windowFor()
      box = b
      heard = false
      reportRef.current({ stream: 'connecting', streamNote: undefined })
      const url = aisstream ? AISSTREAM_URL : key ? `${OPENWATERS_URL}?key=${encodeURIComponent(key)}` : OPENWATERS_URL
      try {
        ws = new WebSocket(url)
        ws.binaryType = 'arraybuffer'
      } catch {
        fail()
        return
      }
      ws.onopen = () => {
        window.clearTimeout(watchdog)
        subscribedAt.current = Date.now()
        if (box) ws?.send(subscribeMessage(box))
        reportRef.current({ stream: 'open' })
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
        if (!box) return
        const [w, s, e, n] = box
        const parsed = parseAisMessage(json, source)
        const inside = parsed.filter((v) => {
          const dx = (((v.lon - w) % 360) + 360) % 360
          return dx <= e - w && v.lat >= s && v.lat <= n
        })
        if (!inside.length) return
        vesselStore.upsert(source, inside)
        if (!heard) {
          heard = true
          reportRef.current({ stream: 'live' })
        }
      }
      ws.onerror = () => fail()
      ws.onclose = () => !disposed && fail()
      // Not even connected within 15 s: treat the stream as unavailable.
      watchdog = window.setTimeout(() => ws?.readyState !== WebSocket.OPEN && fail(aisstream && !key ? 'Add an AISStream key in the radar console' : undefined), 15_000)
    }

    const update = () => {
      if (disposed) return
      const zoomedIn = map.getZoom() >= minZoom
      if (zoomedIn !== status.current.zoomedIn) reportRef.current({ zoomedIn })
      if (!zoomedIn) {
        // Zoomed out: close the stream, but keep the ships it found (they age out after 15 minutes).
        if (ws) {
          close()
          reportRef.current({ stream: 'idle' })
        } else reportRef.current({})
        return
      }
      if (aisstream && !key) {
        reportRef.current({ stream: 'unavailable', streamNote: 'Add an AISStream key in the radar console' })
        return
      }
      if (failedAt && Date.now() - failedAt < STREAM_RETRY_MS) {
        reportRef.current({})
        return
      }
      const c = map.getCenter().wrap()
      // Re-subscribe once the view centre leaves the inner half of the box, or the view outgrows or shrinks well inside it.
      let drifted = !box
      if (box) {
        const halfW = (box[2] - box[0]) / 2
        const halfH = (box[3] - box[1]) / 2
        const dLon = Math.abs(((c.lng - (box[0] + halfW) + 540) % 360) - 180)
        drifted = dLon > halfW / 2 || Math.abs(c.lat - (box[1] + halfH)) > halfH / 2
        const b = map.getBounds()
        const viewHalf = (b.getEast() - b.getWest()) / 2
        if (!drifted) drifted = (viewHalf > halfW * 1.3 && halfW < maxHalf) || (viewHalf < halfW * 0.4 && halfW > 1.5)
      }
      if (!ws || drifted) subscribe()
      else reportRef.current({})
    }

    // Wait for the map to settle before re-subscribing, so a long pan sends one request.
    const settled = () => {
      window.clearTimeout(debounce)
      debounce = window.setTimeout(update, RESUBSCRIBE_DEBOUNCE_MS)
    }
    update()
    map.on('moveend', settled)
    return () => {
      disposed = true
      window.clearTimeout(debounce)
      map.off('moveend', settled)
      close()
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
