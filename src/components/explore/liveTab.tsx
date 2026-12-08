import { moonArcOn, nightSkyOn } from '../../lib/skyOverlays'
import { useEffect, useState, type ReactNode } from 'react'
import { type OverlaySetting, type WeatherState } from '../../state'
import type { RadarStatus } from '../RadarLayer'
import type { CloudStatus } from '../CloudLayer'
import type { ShipStatus } from '../LiveShipsLayer'
import { feedBadge, NO_COVERAGE_TEXT } from '../../lib/aisSettings'
import { Toggle } from '../Toggle'
import { SunScrubber } from '../SunScrubber'
import { useStore } from '../../lib/persisted'
import { cityLights, cityLightsOpacity, lightsStatus, sunTime, timeZonesOn } from '../../lib/sunlight'
import { currentsOn } from '../../lib/currents'
import { chlorophyllOverlay, chlorophyllRetry, chlorophyllStatus, cToF, currentsOpacity, liveCurrentsOn, liveCurrentsRetry, liveCurrentsStatus, pressureOverlay, pressureStatus, seamarkStatus, sstOverlay, sstRetry, sstStatus, sstUnit, windOverlay, windStatus, type FeedStatus } from '../../lib/scienceOverlays'
import { relayStatus } from '../../lib/relay'
import { aircraftOn, aircraftRetry, aircraftStatus } from '../../lib/aircraft'
import type { AtlasControls } from './types'
import { clearScience } from './layerState'
import { G } from './glyphs'


function OverlayRow({
  label,
  hint,
  setting,
  onChange,
  children,
  icon,
}: {
  label: string
  hint: string
  icon?: ReactNode
  setting: OverlaySetting
  onChange: (s: OverlaySetting) => void
  children?: ReactNode
}) {
  const pct = Math.round(setting.opacity * 100)
  return (
    <div className="flex flex-col">
      <Toggle icon={icon} label={label} hint={hint} checked={setting.on} onChange={(on) => onChange({ ...setting, on })} />
      {setting.on && (
        <div className={`flex items-center gap-3 pr-1 ${icon ? 'pl-11' : 'pl-2'}`}>
          <input
            type="range"
            min={0}
            max={100}
            value={pct}
            onChange={(e) => onChange({ ...setting, opacity: Number(e.target.value) / 100 })}
            aria-label={`${label} opacity`}
            className="kl-range flex-1"
            style={{ '--kl-fill': `${pct}%` } as React.CSSProperties}
          />
          <span className="w-10 text-right font-mono text-[0.72rem] tabular-nums text-ink">{pct}%</span>
        </div>
      )}
      {setting.on && children}
    </div>
  )
}

const LIGHTS_TEXT = {
  off: '',
  loading: 'Reading NASA Black Marble night lights…',
  ready: 'NASA Black Marble (VIIRS 2012) · shown on the night side only',
  unavailable: 'NASA’s night-lights tiles can’t be reached just now; the sunlight still draws.',
} as const

/** Live Sunlight & City Lights, with Populated Night Lights and the Time-of-Day Scrubber. */
function LiveSunlightControls(p: AtlasControls) {
  const lights = useStore(cityLights)
  const glow = useStore(cityLightsOpacity)
  const status = useStore(lightsStatus)
  const set = (on: boolean) => {
    p.setTerminator(on)
    if (!on) sunTime.set(null)
  }
  return (
    <div className="flex flex-col">
      <Toggle
        icon={G.sun}
        label="Live Sunlight & Nighttime City Lights"
        hint="Solar terminator & twilight · NASA Black Marble on the night side · 24-hour scrubber"
        checked={p.terminator}
        onChange={set}
      />
      {p.terminator && (
        <div className="flex flex-col gap-1 pb-2">
          <div className="pl-9">
            <Toggle label="Populated Night Lights" hint="Coasts, ports and deltas glow after dusk" checked={lights} onChange={cityLights.set} />
          </div>
          {lights && (
            <div className="flex flex-col gap-0.5 pl-11 pr-1" data-city-glow>
              <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-faint">City Lights Glow</span>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={glow}
                  onChange={(e) => cityLightsOpacity.set(Number(e.target.value))}
                  aria-label="City Lights Glow opacity"
                  aria-valuetext={glow === 0 ? 'Off' : `${glow}%`}
                  className="kl-range flex-1"
                  style={{ '--kl-fill': `${glow}%` } as React.CSSProperties}
                />
                <span className="w-10 text-right font-mono text-[0.72rem] tabular-nums text-ink">{glow}%</span>
              </div>
            </div>
          )}
          {lights && glow > 0 && LIGHTS_TEXT[status] && (
            <p className="pl-11 pr-1 font-mono text-[0.66rem] leading-relaxed text-faint" aria-live="polite">
              {LIGHTS_TEXT[status]}
            </p>
          )}
          <SunScrubber />
        </div>
      )}
    </div>
  )
}

function TimeZonesToggle() {
  const on = useStore(timeZonesOn)
  return (
    <Toggle
      icon={G.meridian}
      label="World Time Zones & Meridians"
      hint="UTC offset boundaries, International Date Line · tap a zone for its ticking clock"
      checked={on}
      onChange={timeZonesOn.set}
    />
  )
}

function SkyOverlayToggles() {
  const moon = useStore(moonArcOn)
  const night = useStore(nightSkyOn)
  return (
    <>
      <Toggle
        icon={G.moon}
        label="Sub-Lunar Point & Horizon Moonrise Arc"
        hint="Where the Moon is overhead now · the ring where it rises (silver) and sets (brass)"
        checked={moon}
        onChange={moonArcOn.set}
      />
      <Toggle
        icon={G.stars}
        label="Night-Sky Constellation & Ecliptic Projection"
        hint="Orion, the Plough, the Southern Cross… drawn beneath their stars on the night side"
        checked={night}
        onChange={nightSkyOn.set}
      />
    </>
  )
}

function cloudText(s: CloudStatus) {
  switch (s.state) {
    case 'loading':
      if (s.fallback) return 'OpenWeatherMap unavailable · switching to a backup source…'
      if (s.provider === 'owm') return 'Loading OpenWeatherMap Live Clouds…'
      if (s.provider === 'open-meteo') return 'Reading the latest model run…'
      return 'Looking for a cloud source…'
    case 'ready':
      return s.fallback ? `Fallback · ${s.detail} (OpenWeatherMap unavailable)` : s.detail
    case 'unavailable':
      return 'No cloud source is answering right now. Try again later.'
    default:
      return ''
  }
}

function radarText(s: RadarStatus) {
  switch (s.state) {
    case 'loading':
      return 'Fetching the latest radar…'
    case 'ready':
      return `Frame ${new Date(s.time * 1000).toISOString().slice(11, 16)} UTC`
    case 'unavailable':
      return 'RainViewer is not answering right now. Try again later.'
    default:
      return ''
  }
}

function shipText(s: ShipStatus | null) {
  if (!s?.on) return ''
  let stream: string
  if (!s.zoomedIn) stream = `Zoom in to ${s.minZoom}+ for the live AIS stream`
  else if (s.stream === 'connecting') stream = `Opening the ${s.windowDeg}° AIS window…`
  else if (s.stream === 'open' || s.stream === 'live') stream = `Live AIS · ${s.windowDeg}° × ${s.windowDeg}° window`
  else if (s.stream === 'unavailable') stream = s.streamNote ? `AIS stream: ${s.streamNote}` : 'AIS stream not answering: showing the real ships already heard'
  else stream = ''
  const baltic = s.digitraffic === 'unavailable' ? 'Baltic feed offline' : ''
  const sector = s.coverage === 'none' ? NO_COVERAGE_TEXT : ''
  return [feedBadge(s), stream, sector, baltic].filter(Boolean).join('\n')
}

/** A small status line under a live overlay, with "Try again" when the feed has failed. */
export function FeedLine({ s, off, onRetry }: { s: FeedStatus; off?: string; onRetry?: () => void }) {
  const text = s.state === 'loading' ? 'Loading…' : s.state === 'ready' || s.state === 'unavailable' ? s.detail : (off ?? '')
  if (!text) return null
  if (s.state === 'unavailable' && onRetry)
    return (
      <span className="flex flex-wrap items-center gap-2 pl-2">
        <span className="font-mono text-[0.68rem] text-faint" aria-live="polite">
          {text}
        </span>
        <button
          type="button"
          onClick={onRetry}
          className="kl-focus min-h-[44px] rounded-full border border-line px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          Try again
        </button>
      </span>
    )
  return (
    <span className="pl-2 font-mono text-[0.68rem] text-faint" aria-live="polite">
      {text}
    </span>
  )
}

/** The SST colour key, in °C or °F. The palette is drawn approximately; GIBS's own legend is the reference. */
function SstLegend() {
  const unit = useStore(sstUnit)
  const ticks = [0, 10, 20, 30]
  const label = (c: number) => (unit === 'C' ? `${c}°C` : `${Math.round(cToF(c))}°F`)
  return (
    <div className="flex flex-col gap-1 pl-2 pr-1" data-sst-legend>
      <div
        className="h-2.5 rounded-full"
        aria-hidden="true"
        style={{ background: 'linear-gradient(90deg, #2c1b6b 0%, #2a4fb5 18%, #2fa3c9 36%, #5fc99a 52%, #e6e35a 68%, #f29a38 84%, #b8202a 100%)' }}
      />
      <div className="relative h-3.5 font-mono text-[0.6rem] tabular-nums text-faint">
        {ticks.map((c) => (
          <span key={c} className="absolute -translate-x-1/2" style={{ left: `${((c + 2) / 34) * 100}%` }}>
            {label(c)}
          </span>
        ))}
      </div>
      <div className="flex items-center gap-1.5">
        {(['C', 'F'] as const).map((u) => (
          <button
            key={u}
            type="button"
            aria-pressed={unit === u}
            onClick={() => sstUnit.set(u)}
            className={`kl-focus min-h-[44px] rounded-full border px-2.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] ${unit === u ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted'}`}
          >
            °{u}
          </button>
        ))}
        <span className="font-mono text-[0.6rem] text-faint">about −2 to 32 °C ({Math.round(cToF(-2))}–{Math.round(cToF(32))} °F)</span>
      </div>
    </div>
  )
}

/** The chlorophyll colour key, on NASA's log scale. The palette is drawn approximately; GIBS's own legend is the reference. */
function ChlorophyllLegend() {
  return (
    <div className="flex flex-col gap-0.5 pl-2 pr-1 pb-1" data-chl-legend>
      <div
        className="h-2.5 rounded-full"
        aria-hidden="true"
        style={{ background: 'linear-gradient(90deg, #3d0f74 0%, #1f3fb0 20%, #1c9ad6 38%, #2fc46b 55%, #d8e33a 72%, #f2962c 86%, #b31d1d 100%)' }}
      />
      <div className="flex justify-between font-mono text-[0.6rem] tabular-nums text-faint">
        <span>0.01</span>
        <span>0.1</span>
        <span>1</span>
        <span>10</span>
        <span>20+ mg/m³</span>
      </div>
      <span className="font-mono text-[0.6rem] text-faint">Blue: clear open ocean · green to red: rich in plankton · grey gaps: cloud</span>
    </div>
  )
}

/** Live Sea & Sky: clouds, radar, currents and sea temperature, each with its own opacity. */
function ScientificPanel(p: AtlasControls) {
  const set = (key: keyof WeatherState) => (v: OverlaySetting) => p.setWeather((w) => ({ ...w, [key]: v }))
  const currents = { on: useStore(currentsOn), opacity: useStore(currentsOpacity) }
  const live = useStore(liveCurrentsOn)
  const liveStatus = useStore(liveCurrentsStatus)
  const sst = useStore(sstOverlay)
  const sstState = useStore(sstStatus)
  const seamarks = useStore(seamarkStatus)
  const zones = useStore(timeZonesOn)
  const moon = useStore(moonArcOn)
  const night = useStore(nightSkyOn)
  const wind = useStore(windOverlay)
  const pressure = useStore(pressureOverlay)
  const chl = useStore(chlorophyllOverlay)
  const chlState = useStore(chlorophyllStatus)
  const active = [p.weather.clouds.on, p.weather.radar.on, currents.on, sst.on, chl.on, p.terminator, zones, p.weather.seamarks.on, wind.on, pressure.on, moon, night].filter(Boolean).length
  const clear = () => clearScience(p)
  return (
      <div className="flex flex-col" data-science-overlays data-active={active}>
        {active > 0 && (
          <button
            type="button"
            onClick={clear}
            className="kl-focus mx-1 mb-1 min-h-[44px] self-start rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
          >
            Clear Scientific Overlays ({active})
          </button>
        )}
        <h4 className="kl-eyebrow px-1 pb-1 pt-1">Atmosphere</h4>
        <OverlayRow icon={G.cloud} label="Live Global Cloud Cover" hint="Live cloud cover · OpenWeatherMap, with Open-Meteo and NASA GIBS as backups" setting={p.weather.clouds} onChange={set('clouds')}>
          <span className="pl-11 font-mono text-[0.68rem] text-faint" aria-live="polite">
            {cloudText(p.cloudStatus)}
          </span>
        </OverlayRow>
        <OverlayRow icon={G.rain} label="Live Weather & Precipitation Radar" hint="RainViewer · latest frame, past 2 hours in 10-min steps" setting={p.weather.radar} onChange={set('radar')}>
          <div className="flex items-center justify-between gap-2 pl-11">
            <span className="font-mono text-[0.68rem] text-faint" aria-live="polite">
              {radarText(p.radarStatus)}
            </span>
            <button
              type="button"
              onClick={() => p.setRadarPlaying(!p.radarPlaying)}
              disabled={p.radarStatus.state !== 'ready'}
              className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-40"
            >
              {p.radarPlaying ? '❚❚ Pause loop' : '▶ Play loop'}
            </button>
          </div>
        </OverlayRow>
        <OwmMapRows wind={wind} pressure={pressure} />
        <h4 className="kl-eyebrow px-1 pb-1 pt-2">Ocean</h4>
        <OverlayRow
          icon={G.current}
          label="Ocean Surface Currents & Gulf Stream Vectors"
          hint="Animated streamlines, coloured by speed · tap a great current to read it"
          setting={currents}
          onChange={(v) => {
            currentsOn.set(v.on)
            currentsOpacity.set(v.opacity)
          }}
        >
          <div className="pl-9">
            <Toggle label="Live velocity & direction" hint="Sample this hour’s surface currents over the view · Open-Meteo Marine" checked={live} onChange={liveCurrentsOn.set} />
          </div>
          {live && <CurrentSpeedKey />}
          <div className="pl-9">
            {live ? (
              <FeedLine s={liveStatus} onRetry={() => liveCurrentsRetry.set(liveCurrentsRetry.get() + 1)} />
            ) : (
              <FeedLine s={{ state: 'off' }} off="Bundled gyres & Gulf Stream only" />
            )}
          </div>
        </OverlayRow>
        <OverlayRow icon={G.thermo} label="Sea Surface Temperature (SST)" hint="GHRSST MUR L4 foundation SST · 1 km daily analysis · NASA GIBS" setting={sst} onChange={sstOverlay.set}>
          <div className="pl-9">
            <SstLegend />
            <FeedLine s={sstState} onRetry={() => sstRetry.set(sstRetry.get() + 1)} />
          </div>
        </OverlayRow>
        <OverlayRow icon={G.leaf} label="Ocean Color & Chlorophyll-a" hint="Plankton blooms, river plumes & current edges · NASA VIIRS / MODIS daily" setting={chl} onChange={chlorophyllOverlay.set}>
          <div className="pl-9">
            <ChlorophyllLegend />
            <FeedLine s={chlState} onRetry={() => chlorophyllRetry.set(chlorophyllRetry.get() + 1)} />
          </div>
        </OverlayRow>
        <OverlayRow icon={G.buoy} label="OpenSeaMap Nautical Seamarks" hint="Buoys, shipping lanes & light sectors · zoom 5+" setting={p.weather.seamarks} onChange={set('seamarks')}>
          <div className="pl-9">
            <FeedLine s={seamarks} />
          </div>
        </OverlayRow>
        <h4 className="kl-eyebrow px-1 pb-1 pt-2">Time, Sun &amp; Sky</h4>
        <LiveSunlightControls {...p} />
        <TimeZonesToggle />
        <SkyOverlayToggles />
      </div>
  )
}

/**
 * Live Wind Map and Barometric Pressure Isobars (OpenWeatherMap, through the
 * server relay). Offered only when the server holds OWM_KEY.
 */
function OwmMapRows({ wind, pressure }: { wind: OverlaySetting; pressure: OverlaySetting }) {
  const [owm, setOwm] = useState<boolean | null>(null)
  useEffect(() => {
    let live = true
    void relayStatus().then((s) => live && setOwm(s.owm))
    return () => {
      live = false
    }
  }, [])
  const windState = useStore(windStatus)
  const pressureState = useStore(pressureStatus)
  if (owm === null) return null
  if (!owm)
    return <p className="px-2 pb-1 font-mono text-[0.68rem] text-faint">Wind and pressure maps appear once an OpenWeatherMap key is set on the server.</p>
  return (
    <>
      <OverlayRow icon={G.wind} label="Live Wind Map" hint="Wind speed at 10 m · OpenWeatherMap" setting={wind} onChange={windOverlay.set}>
        <div className="pl-9">
          <GradientKey
            stops="linear-gradient(90deg, rgba(238,206,206,0.5) 0%, #B364BC 20%, #3F213B 40%, #744CAC 60%, #4600AF 80%, #0D1126 100%)"
            ticks={['2 kn', '10', '30', '50', '100', '190 kn']}
            label="wind"
          />
          <FeedLine s={windState} />
        </div>
      </OverlayRow>
      <OverlayRow icon={G.gauge} label="Barometric Pressure Isobars" hint="Sea-level pressure, highs & lows · OpenWeatherMap" setting={pressure} onChange={pressureOverlay.set}>
        <div className="pl-9">
          <GradientKey
            stops="linear-gradient(90deg, #0073FF 0%, #00AAFF 14%, #4BD0D6 28%, #8DE7C7 43%, #B0F720 50%, #F0B800 57%, #FB5515 71%, #F3363B 86%, #C60000 100%)"
            ticks={['940 hPa', '980', '1010', '1040', '1080']}
            label="pressure"
          />
          <FeedLine s={pressureState} />
        </div>
      </OverlayRow>
    </>
  )
}

/** A colour key for an overlay; the colours follow OpenWeatherMap's published scale, drawn approximately. */
function GradientKey({ stops, ticks, label }: { stops: string; ticks: string[]; label: string }) {
  return (
    <div className="flex flex-col gap-0.5 px-2 pb-1" data-owm-key={label}>
      <div className="h-2 rounded-full" aria-hidden="true" style={{ background: stops }} />
      <div className="flex justify-between font-mono text-[0.6rem] tabular-nums text-faint">
        {ticks.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  )
}

/** Live Transoceanic Aircraft, beside the vessel radar. */
function AircraftToggle() {
  const on = useStore(aircraftOn)
  const status = useStore(aircraftStatus)
  return (
    <>
      <Toggle icon={G.plane} label="Live Transoceanic Aircraft" hint="Cruising flights above 5,000 m · OpenSky Network, updates every 10 minutes" checked={on} onChange={aircraftOn.set} />
      {on && (
        <div className="pl-9">
          <FeedLine s={status} onRetry={() => aircraftRetry.set(aircraftRetry.get() + 1)} />
        </div>
      )}
    </>
  )
}

/** The colour of the live streamlines, by speed. */
function CurrentSpeedKey() {
  return (
    <div className="flex flex-col gap-0.5 pb-1 pl-11 pr-1" data-current-key>
      <div
        className="h-2 rounded-full"
        aria-hidden="true"
        style={{ background: 'linear-gradient(90deg, #9FC4E8 0%, #7FD1C7 17%, #F4D58D 50%, #F28C5B 100%)' }}
      />
      <div className="flex justify-between font-mono text-[0.6rem] tabular-nums text-faint">
        <span>0 kn</span>
        <span>0.5</span>
        <span>1.5</span>
        <span>3+ kn</span>
      </div>
    </div>
  )
}

/** Tab 2, Live Sea & Sky: every live and planetary overlay, and the vessel radar. */
export function LiveTab(p: AtlasControls) {
  return (
    <div className="flex flex-col" data-explore-panel="live">
      <ScientificPanel {...p} />
      <h4 className="kl-eyebrow px-1 pb-1 pt-2">Shipping</h4>
      <Toggle icon={G.radar} label="Live Vessel Radar" hint="Real AIS only: OpenWaters worldwide from zoom 3.5, Digitraffic for the Baltic" checked={p.shipsOn} onChange={p.setShipsOn} />
      <AircraftToggle />
      {p.shipsOn && (
        <p className="whitespace-pre-line pl-11 font-mono text-[0.68rem] leading-relaxed text-faint" aria-live="polite">
          <span className="text-ink">{feedBadge(p.shipStatus)}</span>
          {'\n'}
          {shipText(p.shipStatus)}
        </p>
      )}
      <button
        type="button"
        onClick={p.onOpenRadar}
        className="kl-focus ml-11 mt-1 min-h-[44px] self-start rounded-full border border-accent px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
      >
        Radar Console · search &amp; follow ships
      </button>
    </div>
  )
}
