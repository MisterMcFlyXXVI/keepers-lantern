import { addProtocol, type ErrorEvent, type Map as MLMap, type MapSourceDataEvent } from 'maplibre-gl'
import { useEffect, useState } from 'react'
import { CLOUD_ANCHOR } from '../lib/basemaps'
import { fetchWithTimeout } from '../lib/net'
import { RELAY, relayStatus } from '../lib/relay'
import { gibsDate, gibsTrueColorTiles } from '../lib/weather'
import type { OverlaySetting } from '../state'

/**
 * Live Cloud Cover.
 *
 * First choice, whenever the server holds an OWM_KEY: OpenWeatherMap's live
 * clouds layer, fetched tile by tile through our own relay (api/relay.ts reads
 * process.env.OWM_KEY and adds it on the server, so the key never reaches the
 * browser or any URL it can see).
 *
 * If that key is missing, or its tiles keep failing, we fall back to Open-Meteo's
 * `om://` protocol, which reads total cloud cover (`cloud_cover`, %) for the
 * current hour from the latest ECMWF IFS run and paints it on the client in our
 * own white-to-silver scale (no key needed), and then to today's NASA VIIRS
 * satellite passes from GIBS.
 */

export const CLOUD_LAYER = 'live-clouds'
const SOURCE = 'live-clouds'

export type CloudProvider = 'open-meteo' | 'owm' | 'gibs'

export type CloudStatus =
  | { state: 'off' }
  | { state: 'loading'; provider: CloudProvider | null; fallback: boolean }
  | { state: 'ready'; provider: CloudProvider; detail: string; fallback: boolean }
  | { state: 'unavailable' }


const OM_META = 'https://openmeteo.s3.amazonaws.com/data_spatial/ecmwf_ifs/latest.json'
const OM_URL = `om://${OM_META}?variable=cloud_cover&time_step=current_time_1H&interpolation=linear`
const REFRESH_MS = 30 * 60 * 1000

/** The order tried: OpenWeatherMap first whenever the server relay holds its key (api/relay.ts). */
const providersFor = (owm: boolean): CloudProvider[] => [...(owm ? (['owm'] as const) : []), 'open-meteo', 'gibs']

// White at full cover, fading through silver to clear sky.
type RGBA = [number, number, number, number]
const SILVER: RGBA[] = [
  [255, 255, 255, 0],
  [196, 206, 219, 0.06],
  [204, 213, 225, 0.16],
  [212, 220, 230, 0.28],
  [220, 227, 236, 0.4],
  [228, 233, 241, 0.52],
  [235, 239, 245, 0.64],
  [242, 245, 249, 0.75],
  [248, 250, 252, 0.85],
  [255, 255, 255, 0.93],
]

let omReady: Promise<void> | null = null
/** Load the Open-Meteo package on first use and register its `om://` protocol once. */
function registerOpenMeteo(): Promise<void> {
  omReady ??= import('@openmeteo/weather-map-layer').then(({ omProtocol, defaultOmProtocolSettings }) => {
    const settings = {
      ...defaultOmProtocolSettings,
      colorScales: {
        ...defaultOmProtocolSettings.colorScales,
        cloud_cover: {
          type: 'breakpoint' as const,
          unit: '%',
          breakpoints: [0, 10, 20, 30, 40, 50, 60, 70, 80, 90],
          colors: SILVER,
        },
      },
    }
    addProtocol('om', (params, abort) => omProtocol(params, abort, settings))
  })
  return omReady
}

async function openMeteoDetail(): Promise<string> {
  const hour = new Date(Math.round(Date.now() / 3_600_000) * 3_600_000).toISOString().slice(11, 16)
  try {
    const res = await fetchWithTimeout(OM_META, { timeout: 8_000 })
    const meta = (await res.json()) as { reference_time?: string }
    const run = meta.reference_time?.slice(11, 16)
    return `ECMWF IFS model · ${hour} UTC${run ? ` · run ${run} UTC` : ''}`
  } catch {
    return `ECMWF IFS model · ${hour} UTC`
  }
}

const LOAD_TIMEOUT_MS = 25_000

const SOURCE_SPEC = {
  'open-meteo': () => ({
    type: 'raster' as const,
    url: OM_URL,
    attribution: 'Clouds: <a href="https://open-meteo.com" target="_blank" rel="noopener">Open-Meteo</a> · ECMWF IFS',
  }),
  owm: () => ({
    type: 'raster' as const,
    tiles: [`${location.origin}${RELAY}?op=owm-tile&z={z}&x={x}&y={y}`],
    tileSize: 256,
    maxzoom: 10,
    attribution: 'Clouds © <a href="https://openweathermap.org" target="_blank" rel="noopener">OpenWeather</a>',
  }),
  gibs: () => ({
    type: 'raster' as const,
    tiles: [gibsTrueColorTiles(gibsDate())],
    tileSize: 256,
    maxzoom: 9,
    attribution:
      'Clouds: <a href="https://earthdata.nasa.gov/gibs" target="_blank" rel="noopener">NASA EOSDIS GIBS</a> (VIIRS NOAA-20)',
  }),
}

const DETAIL: Record<Exclude<CloudProvider, 'open-meteo'>, string> = {
  owm: 'OpenWeatherMap Live Clouds',
  gibs: `NASA VIIRS satellite passes · ${gibsDate()} UTC`,
}

interface Props {
  map: MLMap
  setting: OverlaySetting
  onStatus: (s: CloudStatus) => void
}

export function CloudLayer({ map, setting, onStatus }: Props) {
  const [epoch, setEpoch] = useState(0)
  // Which provider is being tried. Switching the layer on again, or the half-hourly refresh,
  // starts from the first: the count belongs to that run only.
  const run = `${setting.on}:${epoch}`
  const [tries, setTries] = useState({ run, attempt: 0 })
  const attempt = tries.run === run ? tries.attempt : 0
  // Whether the server holds an OpenWeatherMap key; asked once, quietly. Nothing is
  // drawn until the answer is in (at most 8 s), so OpenWeatherMap really goes first.
  const [owm, setOwm] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    void relayStatus().then((st) => live && setOwm(st.owm))
    return () => {
      live = false
    }
  }, [])
  const order = owm === null ? [] : providersFor(owm)
  const provider = order[attempt] as CloudProvider | undefined
  // True when OpenWeatherMap is the site's first choice but is not the one in use.
  const fallback = owm === true && provider !== 'owm'

  // Re-read the current model hour every half hour.
  useEffect(() => {
    if (!setting.on) return
    const t = window.setInterval(() => setEpoch((n) => n + 1), REFRESH_MS)
    return () => window.clearInterval(t)
  }, [setting.on])

  useEffect(() => {
    if (!setting.on) {
      onStatus({ state: 'off' })
      return
    }
    if (owm === null) {
      onStatus({ state: 'loading', provider: null, fallback: false })
      return
    }
    if (!provider) {
      onStatus({ state: 'unavailable' })
      return
    }
    let cancelled = false
    let errors = 0
    let loads = 0
    const next = () => !cancelled && setTries((t) => ({ run, attempt: (t.run === run ? t.attempt : 0) + 1 }))

    const onError = (e: ErrorEvent) => {
      if ((e as { sourceId?: string }).sourceId !== SOURCE) return
      errors++
      if (loads === 0 && errors >= 3) next()
    }
    const onData = (e: MapSourceDataEvent) => {
      if (e.sourceId !== SOURCE || !e.tile) return
      if (loads++ === 0 && provider !== 'open-meteo') onStatus({ state: 'ready', provider, detail: DETAIL[provider], fallback })
    }

    onStatus({ state: 'loading', provider, fallback })
    // A provider that has drawn nothing within this time is passed over quietly.
    const watchdog = window.setTimeout(() => loads === 0 && next(), LOAD_TIMEOUT_MS)
    const ready = provider === 'open-meteo' ? registerOpenMeteo() : Promise.resolve()
    ready
      .then(() => {
        if (cancelled) return
        map.on('error', onError)
        map.on('sourcedata', onData)
        map.addSource(SOURCE, SOURCE_SPEC[provider]())
        map.addLayer(
          {
            id: CLOUD_LAYER,
            type: 'raster',
            source: SOURCE,
            paint: { 'raster-opacity': setting.opacity, 'raster-fade-duration': 400 },
          },
          CLOUD_ANCHOR,
        )
        if (provider === 'open-meteo') {
          openMeteoDetail().then((detail) => !cancelled && onStatus({ state: 'ready', provider, detail, fallback }))
        }
      })
      .catch(next)

    return () => {
      cancelled = true
      window.clearTimeout(watchdog)
      map.off('error', onError)
      map.off('sourcedata', onData)
      if (map.getLayer(CLOUD_LAYER)) map.removeLayer(CLOUD_LAYER)
      if (map.getSource(SOURCE)) map.removeSource(SOURCE)
    }
    // Opacity is applied below without rebuilding the source.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, setting.on, owm, provider, fallback, epoch, run, onStatus])

  useEffect(() => {
    if (map.getLayer(CLOUD_LAYER)) map.setPaintProperty(CLOUD_LAYER, 'raster-opacity', setting.opacity)
  }, [map, setting.opacity])

  return null
}
