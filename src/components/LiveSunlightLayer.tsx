import { addProtocol, type GeoJSONSource, type Map as MLMap, type RasterTileSource } from 'maplibre-gl'
import { useEffect } from 'react'
import { TERMINATOR_ANCHOR } from '../lib/basemaps'
import { fetchWithTimeout } from '../lib/net'
import { useStore } from '../lib/persisted'
import { cityLights, cityLightsOpacity, lightsStatus, sunInstant, sunTime } from '../lib/sunlight'
import { subsolarPoint, terminatorBands } from '../lib/terminator'

/**
 * Live Sunlight & City Lights.
 *
 * The twilight bands (drawn by Globe) are recomputed from astronomy-engine's
 * sub-solar point every minute, or at once for a time picked on the scrubber.
 *
 * Populated Night Lights: NASA GIBS "VIIRS_CityLights_2012" (Black Marble)
 * tiles, read through a `klnight://` protocol that repaints each tile on the
 * client. Every pixel's brightness becomes a warm gold glow, and its alpha is
 * scaled by how far the sun is below the horizon at that pixel, so the lights
 * show only on the night side, fading in through civil twilight, while the
 * sunlit half keeps the base map. Nothing is drawn where a tile cannot be read.
 */

const SOURCE = 'city-lights'
const CITY_LIGHTS_LAYER = 'city-lights'
const GIBS = (z: number, x: number, y: number) =>
  `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_CityLights_2012/default//GoogleMapsCompatible_Level8/${z}/${y}/${x}.jpg`
const TILE = 256
const RAD = Math.PI / 180

/* ----------------------------------------------------------- raw tiles */

const raw = new Map<string, Promise<ImageData | null>>()
let ok = 0
let failed = 0

function report() {
  if (ok > 0) lightsStatus.set('ready')
  else if (failed >= 4) lightsStatus.set('unavailable')
}

function rawTile(z: number, x: number, y: number, signal: AbortSignal): Promise<ImageData | null> {
  const key = `${z}/${x}/${y}`
  let p = raw.get(key)
  if (!p) {
    p = (async () => {
      try {
        const res = await fetchWithTimeout(GIBS(z, x, y), { mode: 'cors', signal, timeout: 15_000 })
        if (!res.ok) throw new Error(String(res.status))
        const bmp = await createImageBitmap(await res.blob())
        const c = new OffscreenCanvas(TILE, TILE)
        const g = c.getContext('2d', { willReadFrequently: true })!
        g.drawImage(bmp, 0, 0, TILE, TILE)
        bmp.close()
        ok++
        report()
        return g.getImageData(0, 0, TILE, TILE)
      } catch (e) {
        raw.delete(key)
        if ((e as Error).name !== 'AbortError') {
          failed++
          report()
        }
        return null
      }
    })()
    if (raw.size > 400) raw.delete(raw.keys().next().value!)
    raw.set(key, p)
  }
  return p
}

/* ------------------------------------------------------------- masking */

/** Night weight from sun altitude (degrees): 0 in daylight, 1 once past civil dusk. */
function nightWeight(alt: number) {
  const t = Math.min(1, Math.max(0, (0.5 - alt) / 6.5))
  return t * t * (3 - 2 * t)
}

/** Repaint one tile: gold glow from brightness, alpha from darkness at each pixel. */
function paint(src: ImageData, z: number, x: number, y: number, at: number): ImageData {
  const sun = subsolarPoint(new Date(at))
  const sinD = Math.sin(sun.lat * RAD)
  const cosD = Math.cos(sun.lat * RAD)
  const n = 2 ** z
  const out = new ImageData(TILE, TILE)
  const s = src.data
  const d = out.data
  // Sun altitude varies smoothly: compute cos(Δλ) per column once.
  const cosDl = new Float32Array(TILE)
  for (let i = 0; i < TILE; i++) {
    const lon = ((x + (i + 0.5) / TILE) / n) * 360 - 180
    cosDl[i] = Math.cos((lon - sun.lon) * RAD)
  }
  for (let j = 0; j < TILE; j++) {
    const m = Math.PI - (2 * Math.PI * (y + (j + 0.5) / TILE)) / n
    const lat = Math.atan(Math.sinh(m))
    const a = Math.sin(lat) * sinD
    const b = Math.cos(lat) * cosD
    for (let i = 0; i < TILE; i++) {
      const k = (j * TILE + i) * 4
      const L = Math.max(s[k], s[k + 1], s[k + 2]) / 255
      if (L < 0.07) continue
      const alt = Math.asin(Math.max(-1, Math.min(1, a + b * cosDl[i]))) / RAD
      const w = nightWeight(alt)
      if (w <= 0) continue
      const glow = Math.min(1, Math.pow((L - 0.07) / 0.93, 0.75) * 1.35)
      // Amber in the dim suburbs, pale gold in the bright cores.
      d[k] = 255
      d[k + 1] = 168 + 70 * glow
      d[k + 2] = 58 + 120 * glow * glow
      d[k + 3] = 255 * glow * w
    }
  }
  return out
}

let blank: ImageBitmap | null = null
async function empty() {
  blank ??= await createImageBitmap(new ImageData(TILE, TILE))
  return blank
}

let registered = false
function register() {
  if (registered) return
  registered = true
  addProtocol('klnight', async (params, abort) => {
    const m = /^klnight:\/\/(\d+)\/(\d+)\/(\d+)\?t=(\d+)/.exec(params.url)
    if (!m) return { data: await empty() }
    const [z, x, y, t] = m.slice(1).map(Number)
    const src = await rawTile(z, x, y, abort.signal)
    if (!src) return { data: await empty() }
    return { data: await createImageBitmap(paint(src, z, x, y, t)) }
  })
}

const tilesFor = (t: number) => [`klnight://{z}/{x}/{y}?t=${t}`]

/* ------------------------------------------------------------ the layer */

interface Props {
  map: MLMap
  /** Live Sunlight & City Lights switched on (the twilight bands). */
  on: boolean
}

export function LiveSunlightLayer({ map, on }: Props) {
  const lightsOn = useStore(cityLights)
  const glow = useStore(cityLightsOpacity)
  const picked = useStore(sunTime)

  // Twilight bands: now, then every minute; at once for a scrubbed time.
  useEffect(() => {
    const draw = () => (map.getSource('terminator') as GeoJSONSource | undefined)?.setData(terminatorBands(new Date(sunInstant())))
    draw()
    if (picked !== null) return
    const timer = window.setInterval(draw, 60_000)
    return () => window.clearInterval(timer)
  }, [map, picked])

  // City lights source and layer. At 0 % glow the tiles are not asked for at all;
  // the twilight bands (the terminator shadow) stay either way.
  const showLights = on && lightsOn && glow > 0
  useEffect(() => {
    if (!showLights) {
      if (map.getLayer(CITY_LIGHTS_LAYER)) map.setLayoutProperty(CITY_LIGHTS_LAYER, 'visibility', 'none')
      lightsStatus.set('off')
      return
    }
    register()
    if (lightsStatus.get() === 'off') lightsStatus.set(ok > 0 ? 'ready' : failed >= 4 ? 'unavailable' : 'loading')
    if (!map.getSource(SOURCE)) {
      map.addSource(SOURCE, {
        type: 'raster',
        tiles: tilesFor(bucket(sunInstant())),
        tileSize: TILE,
        minzoom: 1,
        maxzoom: 8,
        attribution: 'Night lights: NASA Earth Observatory / GIBS, VIIRS 2012',
      })
      map.addLayer(
        {
          id: CITY_LIGHTS_LAYER,
          type: 'raster',
          source: SOURCE,
          paint: { 'raster-opacity': cityLightsOpacity.get() / 100, 'raster-fade-duration': 0, 'raster-resampling': 'linear' },
        },
        TERMINATOR_ANCHOR,
      )
    }
    map.setLayoutProperty(CITY_LIGHTS_LAYER, 'visibility', 'visible')
  }, [map, showLights])

  // City Lights Glow: the slider sets the night-side raster's opacity.
  useEffect(() => {
    if (showLights && map.getLayer(CITY_LIGHTS_LAYER)) map.setPaintProperty(CITY_LIGHTS_LAYER, 'raster-opacity', glow / 100)
  }, [map, showLights, glow])

  // Re-mask the lights every minute, or as the scrubber moves (throttled).
  useEffect(() => {
    if (!showLights) return
    let last = -1
    let pending = 0
    const refresh = () => {
      pending = 0
      const t = bucket(sunInstant())
      if (t === last) return
      last = t
      ;(map.getSource(SOURCE) as RasterTileSource | undefined)?.setTiles(tilesFor(t))
    }
    if (picked !== null) {
      pending = window.setTimeout(refresh, 180)
      return () => window.clearTimeout(pending)
    }
    refresh()
    const timer = window.setInterval(refresh, 60_000)
    return () => window.clearInterval(timer)
  }, [map, showLights, picked])

  return null
}

/** Time rounded to the minute: one mask per minute of sunlight. */
const bucket = (ms: number) => Math.round(ms / 60_000) * 60_000
