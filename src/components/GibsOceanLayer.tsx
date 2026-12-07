import type { ErrorEvent, Map as MLMap, MapSourceDataEvent } from 'maplibre-gl'
import { useEffect, useState } from 'react'
import { relayStatus } from '../lib/relay'
import type { FeedStatus } from '../lib/scienceOverlays'
import { gibsDate } from '../lib/weather'
import type { OverlaySetting } from '../state'

/**
 * A daily NASA GIBS ocean layer (sea temperature, chlorophyll) with every
 * fallback built in:
 *
 * 1. When the server holds NASA_EARTHDATA_TOKEN, tiles come through
 *    /api/nasa-tile, which sends the token and itself falls back to the public
 *    tile on a 401. If the route fails outright, we switch to step 2.
 * 2. Public, keyless GIBS WMTS tiles, straight from gibs.earthdata.nasa.gov.
 *
 * The newest day reaches GIBS a day or two late, so we start at yesterday (UTC)
 * and step back a day at a time; if a product has nothing for days, the next
 * product in the list (a backup satellite) is tried.
 */

export interface GibsProduct {
  /** Our short name, as api/nasa-tile.ts knows it. */
  key: string
  /** The GIBS layer identifier. */
  id: string
  matrix: string
  maxzoom: number
  /** Shown in the status line, e.g. "VIIRS Suomi NPP". */
  label: string
  attribution: string
}

interface Props {
  map: MLMap
  /** Source and layer id. */
  id: string
  setting: OverlaySetting
  retry: number
  products: GibsProduct[]
  /** Days back to try per product before moving on. */
  maxBack: number
  beforeId: string
  status: (s: FeedStatus) => void
}

type Via = 'proxy' | 'public'
interface Step {
  product: number
  back: number
  via: Via
}

const LOAD_TIMEOUT_MS = 12_000

const publicTiles = (p: GibsProduct, date: string) =>
  `https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/${p.id}/default/${date}/${p.matrix}/{z}/{y}/{x}.png`
const proxyTiles = (p: GibsProduct, date: string) => `${location.origin}/api/nasa-tile?layer=${p.key}&date=${date}&z={z}&x={x}&y={y}`

export function GibsOceanLayer({ map, id, setting, retry, products, maxBack, beforeId, status }: Props) {
  // Whether the server holds a NASA Earthdata token; asked once.
  const [nasa, setNasa] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    void relayStatus().then((s) => live && setNasa(s.nasa))
    return () => {
      live = false
    }
  }, [])
  const first: Via = nasa ? 'proxy' : 'public'
  // Switching the layer off and on, or "Try again", starts the whole ladder afresh.
  const run = `${setting.on}:${retry}:${nasa}`
  const [state, setState] = useState<{ run: string; step: Step }>({ run, step: { product: 0, back: 1, via: first } })
  const step = state.run === run ? state.step : { product: 0, back: 1, via: first }

  useEffect(() => {
    if (!setting.on) {
      status({ state: 'off' })
      return
    }
    if (nasa === null) {
      status({ state: 'loading' })
      return
    }
    const product = products[step.product]
    if (!product) {
      status({ state: 'unavailable', detail: 'NASA GIBS is not answering · nothing to show for now' })
      return
    }
    const date = gibsDate(new Date(Date.now() - step.back * 86_400_000))
    let cancelled = false
    let loads = 0
    let errors = 0
    const nextStep = (s: Step): Step => {
      if (s.via === 'proxy') return { ...s, via: 'public' }
      if (s.back < maxBack) return { ...s, back: s.back + 1 }
      return { product: s.product + 1, back: 1, via: first }
    }
    const fail = () => {
      if (cancelled || loads > 0) return
      cancelled = true
      setState((cur) => ({ run, step: nextStep(cur.run === run ? cur.step : step) }))
    }
    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== id) return
      if (++errors >= 3) fail()
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId !== id || !e.tile) return
      if (loads++ === 0)
        status({ state: 'ready', detail: `${product.label} · ${date} (UTC)${step.via === 'proxy' ? ' · NASA Earthdata' : ' · public GIBS'}` })
    }
    status({ state: 'loading' })
    const watchdog = window.setTimeout(fail, LOAD_TIMEOUT_MS)
    map.on('error', onError)
    map.on('sourcedata', onData)
    map.addSource(id, {
      type: 'raster',
      tiles: [step.via === 'proxy' ? proxyTiles(product, date) : publicTiles(product, date)],
      tileSize: 256,
      maxzoom: product.maxzoom,
      attribution: product.attribution,
    })
    map.addLayer(
      { id, type: 'raster', source: id, paint: { 'raster-opacity': setting.opacity, 'raster-fade-duration': 300 } },
      map.getLayer(beforeId) ? beforeId : undefined,
    )
    return () => {
      cancelled = true
      window.clearTimeout(watchdog)
      map.off('error', onError)
      map.off('sourcedata', onData)
      if (map.getLayer(id)) map.removeLayer(id)
      if (map.getSource(id)) map.removeSource(id)
    }
    // Opacity is applied below without rebuilding the source.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, id, setting.on, nasa, run, step.product, step.back, step.via, maxBack, beforeId, status, products, first])

  useEffect(() => {
    if (map.getLayer(id)) map.setPaintProperty(id, 'raster-opacity', setting.opacity)
  }, [map, id, setting.opacity, step.product, step.back, step.via])

  return null
}
