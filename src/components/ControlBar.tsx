import { InstallAppButton } from './InstallAppGuide'
import { AtlasKey, MarkerGlyph } from './AtlasMarkers'
import { ToursDirectory } from './ToursDirectory'
import { InlineYearScrubber } from './HistoricEraSlider'
import { WartimeCampaignsPanel } from './CampaignControls'
import { activeCampaign } from '../lib/wartime'
import { ATLAS_GROUPS, CATALOG, EXPLORE_TABS, groupCount, groupEntries, PIN_LAYER_KEYS, subEntries, type CatalogEntry, type CatalogIcon, type ExploreTab } from '../data/catalogRegistry'
import type { GlyphKind } from '../lib/markerGlyphs'
import { moonArcOn, nightSkyOn } from '../lib/skyOverlays'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { LIVESTREAMS, STREAM_GROUPS } from '../data/livestreams'
import { MARITIME_COUNTS } from '../data/maritimeLandmarks'
import { MARITIME_MYTHS, MYTH_TRADITIONS } from '../data/maritimeMyths'
import { mythFilter, type MythFilter } from '../lib/mythFilter'
import { inWonderFilter, WONDER_FILTERS, WONDERS } from '../data/wonders'
import { wonderFilter } from '../lib/wonders'
import { VOYAGES } from '../data/voyages'
import { BASE_MAPS, WAYBACK_RELEASE, type BaseMapId } from '../lib/basemaps'
import { PIRATE_ERAS, type AtlasLayerState, type OverlaySetting, type PirateEra, type WeatherState } from '../state'
import type { RadarStatus } from './RadarLayer'
import type { CloudStatus } from './CloudLayer'
import type { ShipStatus } from './LiveShipsLayer'
import { feedBadge, NO_COVERAGE_TEXT } from '../lib/aisSettings'
import { dismissWelcome } from '../lib/welcome'
import type { OverpassLoader } from '../lib/overpass'
import { worldLighthouses } from '../utils/globalLighthouses'
import { worldWrecks } from '../utils/globalShipwrecks'
import { worldIslands } from '../utils/globalIslands'
import { worldLandmarks } from '../utils/globalNauticalLandmarks'
import type { Theme } from '../App'
import { LanternIcon } from './LanternIcon'
import { ChevronIcon, CloseIcon, CompassDieIcon, CompassIcon, DividersIcon, LayersIcon, MoonIcon, PirateIcon, SearchIcon, SunIcon } from './icons'
import { Toggle } from './Toggle'
import { ChartWorkbench, type WorkbenchProps } from './ChartWorkbench'
import { SunScrubber } from './SunScrubber'
import { persistedStore, useStore } from '../lib/persisted'
import { cityLights, cityLightsOpacity, lightsStatus, sunTime, timeZonesOn } from '../lib/sunlight'
import { currentsOn } from '../lib/currents'
import { chlorophyllOverlay, chlorophyllRetry, chlorophyllStatus, cToF, currentsOpacity, liveCurrentsOn, liveCurrentsRetry, liveCurrentsStatus, pressureOverlay, pressureStatus, seamarkStatus, sstOverlay, sstRetry, sstStatus, sstUnit, windOverlay, windStatus, type FeedStatus } from '../lib/scienceOverlays'
import { relayStatus } from '../lib/relay'
import { aircraftOn, aircraftRetry, aircraftStatus } from '../lib/aircraft'
import { noaaWrecksRetry, noaaWrecksStatus } from '../lib/noaaWrecks'
import { ERA_ANCIENT_SHARE, ERA_MIN, ERA_POSITIONS, ERA_TICKS, eraFraction, eraOn, eraPositionToYear, eraYear, formatEraYear, yearToEraPosition } from '../lib/historicEra'
import { bordersOn, bordersStatus, currentSnapshot, snapshotLabel, snapshotNote } from '../lib/historicBorders'
import { dividers, toggleDividers } from '../lib/dividers'
import { worldSkin, type WorldSkin } from '../lib/worldSkins'
import { VintageSkinGallery } from './VintageSkinGallery'
import { VINTAGE_SKINS } from '../data/vintageGlobeSkins'
import { TreasuresButton } from './ReaderTools'
import { GlobalSearch, type SearchPick } from './GlobalSearch'
import { useModal } from '../lib/useModal'
import { indigenousOn, indigenousStatus } from '../utils/indigenousNations'

export interface AtlasControls extends WorkbenchProps {
  theme: Theme
  setTheme: (t: Theme) => void
  baseMap: BaseMapId
  setBaseMap: (b: BaseMapId) => void
  sepia: boolean
  setSepia: (v: boolean) => void
  waybackDate: string | null
  weather: WeatherState
  setWeather: (fn: (w: WeatherState) => WeatherState) => void
  radarStatus: RadarStatus
  cloudStatus: CloudStatus
  radarPlaying: boolean
  setRadarPlaying: (v: boolean) => void
  terminator: boolean
  setTerminator: (v: boolean) => void
  treasuresOpen: boolean
  onToggleTreasures: () => void
  /** Wrap a Historic World Chart round the globe (null unwraps it). */
  onWrapSkin: (skin: WorldSkin | null) => void
  /** A result chosen in the search & jump bar. */
  onSearchPick: (p: SearchPick) => void
  shipsOn: boolean
  setShipsOn: (v: boolean) => void
  shipStatus: ShipStatus | null
  /** Opens the Vessel Radar Console (and turns the radar on). */
  onOpenRadar: () => void
  /** Spin the globe: fly to a random place not yet explored and open its reading. */
  onSurprise: () => void
  onOpenStream: (id: string) => void
  layers: AtlasLayerState
  setLayers: (fn: (l: AtlasLayerState) => AtlasLayerState) => void
  onShowVoyage: (voyageId: string) => void
  /** Starts a Guided Tour from its first stop. */
  onLaunchTour: (tourId: string) => void
  /** The Guided Tour now running, if any. */
  activeTourId?: string | null
  pirateMode: boolean
  setPirateMode: (v: boolean) => void
  pirateEra: PirateEra
  setPirateEra: (e: PirateEra) => void
  /** A passing note (a chart or base map that isn't reaching the browser), stacked under the bar. */
  notice?: ReactNode
  /** Told when a drop-down panel opens or closes, so floating cards can step aside. */
  onPanelOpen?: (open: boolean) => void
  /** Starts (or ends) a narrated Guided Voyage. */
  onStartVoyage?: () => void
  voyageActive?: boolean
}

/* ---------------------------------------------------------------- pieces */

function ThemeToggle({ theme, setTheme, withLabel }: Pick<AtlasControls, 'theme' | 'setTheme'> & { withLabel?: boolean }) {
  const next = theme === 'night' ? 'vellum' : 'night'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className={`kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full text-ink transition-colors hover:bg-accent-soft ${
        withLabel ? 'border border-line 2xl:px-3' : ''
      }`}
      aria-label={theme === 'night' ? 'Switch to Vellum Chart (day) theme' : 'Switch to Night Watch theme'}
      title={theme === 'night' ? 'Vellum Chart' : 'Night Watch'}
    >
      <span className="text-accent">{theme === 'night' ? <MoonIcon /> : <SunIcon />}</span>
      {withLabel && (
        <span className="hidden whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.14em] 2xl:inline">
          {theme === 'night' ? 'Night Watch' : 'Vellum Chart'}
        </span>
      )}
    </button>
  )
}

/** The prominent Pirate Era Filter switch that lives in the bar itself. */
function PirateToggle({ pirateMode, setPirateMode, compact }: Pick<AtlasControls, 'pirateMode' | 'setPirateMode'> & { compact?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={pirateMode}
      onClick={() => setPirateMode(!pirateMode)}
      aria-label="Pirate Era Filter"
      title="Pirate Era Filter"
      className={`kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full border transition-colors ${
        compact ? 'px-0' : 'xl:px-3'
      } ${
        pirateMode
          ? 'border-[#D9B062] bg-[#1A140C] text-[#D9B062] shadow-[0_0_14px_rgba(217,176,98,0.45)]'
          : 'border-line text-ink hover:bg-accent-soft'
      } ${compact ? 'border-transparent' : ''}`}
    >
      <PirateIcon />
      {!compact && (
        <span className="hidden whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.14em] xl:inline">Pirate Era</span>
      )}
    </button>
  )
}

function ImageryPicker(p: AtlasControls) {
  const active = BASE_MAPS.find((b) => b.id === p.baseMap)!
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label="Chart & Imagery" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {BASE_MAPS.filter((o) => !o.skin).map((option) => {
          const on = option.id === p.baseMap
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => p.setBaseMap(option.id)}
              className={`kl-touch kl-focus group flex items-center gap-2.5 rounded-xl border p-2 text-left transition-all active:scale-[0.98] ${
                on ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--kl-accent)]' : 'border-hairline hover:border-line hover:bg-accent-soft'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-9 w-9 shrink-0 rounded-full ring-1 ring-black/30 shadow-[inset_-4px_-5px_8px_rgba(0,0,0,0.45),0_1px_3px_rgba(0,0,0,0.4)]"
                style={{ background: option.swatch }}
              />
              <span className="flex min-w-0 flex-col">
                <span className={`truncate font-serif text-[0.9rem] leading-tight ${on ? 'text-accent' : 'text-ink'}`}>{option.label}</span>
                <span className="truncate font-mono text-[0.56rem] uppercase tracking-[0.1em] text-faint">{option.caption}</span>
              </span>
            </button>
          )
        })}
      </div>

      {p.baseMap === 'archive' && (
        <p className="rounded-lg border border-hairline px-3 py-2 font-serif text-[0.88rem] italic leading-snug text-muted">
          Archive plate: Esri Wayback release {WAYBACK_RELEASE}
          {p.waybackDate ? (
            <>
              , captured <span className="font-mono not-italic text-ink">{p.waybackDate}</span>
            </>
          ) : (
            ', an early archive release'
          )}
          . Switch to{' '}
          <button type="button" className="kl-focus underline decoration-dotted underline-offset-2" onClick={() => p.setBaseMap('satellite')}>
            Satellite
          </button>{' '}
          to compare with today’s imagery: harbours, coastlines and new building since.
        </p>
      )}
      {p.baseMap === 'wireframe' && (
        <p className="px-1 font-serif text-[0.88rem] italic text-muted">
          Natural Earth coastlines, a 15° graticule, the tropics and polar circles: bundled with the app, so it draws without any tile server.
        </p>
      )}
      {p.baseMap === 'ocean' && (
        <p className="px-1 font-serif text-[0.88rem] italic text-muted">
          Trenches, shelves and ridges from GEBCO-based bathymetry. Detail stops at zoom 13.
        </p>
      )}
      {active.raster && (
        <Toggle
          label="Archival sepia plate"
          hint="Drain the colour and wash the chart in sepia"
          checked={p.sepia}
          onChange={p.setSepia}
        />
      )}
      <VintageSkins {...p} />
    </div>
  )
}

function VintageSkins(p: AtlasControls) {
  const current = useStore(worldSkin)
  return (
    <section aria-label="Vintage Globe Skins" data-vintage-skins className="mt-1 flex flex-col gap-2 rounded-xl border border-hairline p-2.5">
      <div className="flex flex-col px-1">
        <span className="kl-eyebrow">Vintage Globe Skins</span>
        <span className="font-serif text-[0.84rem] italic leading-snug text-muted">
          Seven period styles drawn on this device, {VINTAGE_SKINS.filter((v) => v.source === 'allmaps').length} curated world maps from the 1570s to the 1890s, then live Allmaps world maps that pass a check of their control points.
        </span>
      </div>
      <VintageSkinGallery baseMap={p.baseMap} setBaseMap={p.setBaseMap} current={current} onWrapSkin={p.onWrapSkin} />
    </section>
  )
}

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

/** The Pirate Era pill bar, shown under the control bar while the filter is on. */
function EraPills({ era, setEra, inline }: { era: PirateEra; setEra: (e: PirateEra) => void; inline?: boolean }) {
  return (
    <div
      role="radiogroup"
      aria-label="Pirate era"
      className={`flex flex-wrap justify-center gap-1 rounded-2xl p-1 ${inline ? 'border border-hairline' : 'kl-glass mt-2'}`}
    >
      {PIRATE_ERAS.map((e) => {
        const on = e.id === era
        return (
          <button
            key={e.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={e.label}
            title={e.years ? `${e.label} (${e.years[0]}–${e.years[1]})` : e.label}
            onClick={() => setEra(e.id)}
            className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
              on ? 'bg-[#D9B062] text-[#1A140C]' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            {e.short}
          </button>
        )
      })}
    </div>
  )
}

/** The Myths & Sea Legends tradition filter, remembered between visits. */
function TraditionPills() {
  const f = useStore(mythFilter)
  const pills: { id: MythFilter; short: string; label: string }[] = [{ id: 'all', short: 'All Traditions', label: 'All traditions' }, ...MYTH_TRADITIONS]
  return (
    <div role="radiogroup" aria-label="Myth tradition" className="flex flex-wrap justify-center gap-1 rounded-2xl border border-hairline p-1">
      {pills.map((t) => {
        const on = t.id === f
        const n = t.id === 'all' ? MARITIME_COUNTS.myth : MARITIME_MYTHS.filter((m) => m.myth?.tradition === t.id).length
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${t.label} (${n})`}
            onClick={() => mythFilter.set(t.id)}
            className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
              on ? 'bg-[#D9B062] text-[#1A140C]' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            {t.short}
          </button>
        )
      })}
    </div>
  )
}

/** The World Wonders sub-pill: all, ancient & lost, or modern & standing. */
function WonderPills() {
  const f = useStore(wonderFilter)
  return (
    <div role="radiogroup" aria-label="Which wonders" className="flex flex-wrap justify-center gap-1 rounded-2xl border border-hairline p-1" data-wonder-pills>
      {WONDER_FILTERS.map((t) => {
        const on = t.id === f
        const n = WONDERS.filter((w) => inWonderFilter(w, t.id)).length
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${t.label} (${n})`}
            onClick={() => wonderFilter.set(t.id)}
            className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
              on ? 'bg-[#C8A252] text-[#1A140C]' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

/** A switch for a layer streamed from OpenStreetMap, with its loading state as the hint. */
function OsmToggle({
  icon,
  label,
  what,
  loader,
  checked,
  onChange,
  bundled = 0,
}: {
  icon?: ReactNode
  label: string
  what: string
  loader: OverpassLoader
  /** Bundled entries drawn at every zoom with no request. */
  bundled?: number
  checked: boolean
  onChange: (v: boolean) => void
}) {
  useSyncExternalStore(loader.subscribe, loader.version)
  const st = loader.status()
  const hint = !checked
    ? bundled
      ? `${bundled} famous sites at once · more from OpenStreetMap close to a coast`
      : 'OpenStreetMap · loads as you zoom to a coast'
    : st.state === 'zoom-in'
      ? bundled
        ? `${bundled} famous sites charted · zoom in closer to a coast for every one`
        : 'Zoom in closer to a coast to chart them'
      : st.state === 'loading'
        ? 'Reading the coast from OpenStreetMap…'
        : st.state === 'busy'
          ? bundled
            ? `${(bundled + st.count).toLocaleString()} ${what} shown · more of this coast shortly`
            : `OpenStreetMap is busy · ${st.count.toLocaleString()} shown, trying again shortly`
          : st.state === 'ready'
            ? `${(bundled + st.count).toLocaleString()} ${what} charted so far`
            : 'OpenStreetMap'
  return <Toggle icon={icon} label={label} hint={hint} checked={checked} onChange={onChange} />
}

/* ------------------------------------------------------------ pin glyphs */

const glyph = (d: ReactNode) => (
  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
)
const G = {
  light: glyph(<path d="M7 17h6M8 17l.8-9h2.4l.8 9M7.5 8h5l-1-3h-3zM3 6.5 6 7.2M17 6.5 14 7.2" />),
  wreck: glyph(<path d="M3.5 11h13l-1.6 3.2H5.1zM8 11V5.5l4 3.3M3 16.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0 2.4-.8 3.6 0" />),
  battle: glyph(<path d="M5 15 14 6M15 15 6 6M4.2 12.8l3 3M15.8 12.8l-3 3" />),
  strait: glyph(<path d="M3 5c2.5 0 4 1.5 5.5 3.5M17 5c-2.5 0-4 1.5-5.5 3.5M3 15c2.5 0 4-1.5 5.5-3.5M17 15c-2.5 0-4-1.5-5.5-3.5M5.5 10h9M12.2 7.8 14.5 10l-2.3 2.2" />),
  island: glyph(<path d="M4 13.5 8.5 6l2.2 3.4 1.6-2 3.7 6.1M3 16.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0 2.4-.8 3.6 0" />),
  observatory: glyph(<path d="M4.5 11.5a5.5 5.5 0 0 1 11 0zM10 6v5.5M5.5 11.5v4h9v-4M3.5 15.5h13" />),
  cable: glyph(<path d="M3 13c1.7-2 3.3-2 5 0s3.3 2 5 0 3-2 4-.5M10.5 3.5 8 8h3l-2 4" />),
  museum: glyph(<path d="M3.5 7.5 10 3.5l6.5 4M5 8v6M10 8v6M15 8v6M3 16.5h14" />),
  mystery: glyph(<path d="M4.5 13.5h11l-1.8 2.8H6.3zM10 5v8.5M10 6l4 5h-4M3 18h3M8.5 18h3M14 18h3" />),
  myth: glyph(<path d="M5.5 3.5h10a2 2 0 0 1 0 4H15v8a2.5 2.5 0 0 1-2.5 2.5h-8a2 2 0 0 1 0-4h1zM10 6v9M7.5 6.5v2a2.5 2.5 0 0 0 5 0v-2" />),
  current: glyph(<path d="M3 7c2-2 4-2 6 0s4 2 6 0M3 12c2-2 4-2 6 0s4 2 6 0M14 10.2l2 1.8-2 1.8" />),
  dividers: glyph(<path d="M10 3v2.5M10 5.5 5 17M10 5.5 15 17M7.2 12h5.6" />),
  voyage: glyph(<path d="M3 14c3-6 6 2 9-4s4-4 5-3" strokeDasharray="2 2" />),
  pirate: <PirateIcon />,
  landmark: glyph(<path d="M4 16V8l2-1.5L8 8v-3h4v3l2-1.5L16 8v8zM8.5 16v-3h3v3" />),
  stream: glyph(<path d="M3.5 7h9v6.5h-9zM12.5 9l4-2v6l-4-2z" />),
  heat: glyph(<path d="M10 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-4 0-7z" />),
  osm: glyph(<path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM3 10h14M10 3c2 2 3 4.5 3 7s-1 5-3 7c-2-2-3-4.5-3-7s1-5 3-7z" />),
  radar: glyph(<path d="M10 17a7 7 0 1 1 7-7M10 13a3 3 0 1 1 3-3M10 10l5-5" />),
  cloud: glyph(<path d="M6 15.5h8.5a3 3 0 0 0 .3-6 4.5 4.5 0 0 0-8.7-1A3.5 3.5 0 0 0 6 15.5z" />),
  plane: glyph(<path d="M10 2.5v5l6.5 4v1.6L10 11v4l2 1.4V18l-2-.6-2 .6v-1.6L10 15v-4l-6.5 2.1v-1.6l6.5-4z" />),
  leaf: glyph(<path d="M4 16c0-7 5-11 12-12-1 7-5 12-12 12zM4 16l7-7" />),
  wind: glyph(<path d="M3 7.5h9a2.5 2.5 0 1 0-2.5-2.5M3 11h12.5a2.5 2.5 0 1 1-2.5 2.5M3 14.5h6" />),
  gauge: glyph(<path d="M3.5 13.5a6.5 6.5 0 1 1 13 0M10 13.5l3-4.5M6 13.5h0M14 13.5h0" />),
  rain: glyph(<path d="M6 11.5h8a2.6 2.6 0 0 0 .2-5.2 4 4 0 0 0-7.7-.8A3 3 0 0 0 6 11.5zM7 14l-1 2.5M10.5 14l-1 2.5M14 14l-1 2.5" />),
  thermo: glyph(<path d="M10 3.5a1.8 1.8 0 0 0-1.8 1.8v6.8a3.3 3.3 0 1 0 3.6 0V5.3A1.8 1.8 0 0 0 10 3.5zM10 8v6M13.5 6h2M13.5 9h2" />),
  sun: glyph(<path d="M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />),
  meridian: glyph(<path d="M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM10 3v14M6.5 4c-1.5 3.5-1.5 8.5 0 12M13.5 4c1.5 3.5 1.5 8.5 0 12M10 10l2.5-2" />),
  buoy: glyph(<path d="M8 6h4l1.2 7H6.8zM10 6V3.5M8.6 3.5h2.8M7.5 9.5h5M3 16.5c1.2-.8 2.4-.8 3.6 0s2.4.8 3.6 0 2.4-.8 3.6 0" />),
  moon: glyph(<path d="M13.5 4.2a6 6 0 1 0 2.3 8.6 5 5 0 0 1-2.3-8.6z" />),
  stars: glyph(<path d="M5 6l1 1M5 7l1-1M14 4.5l.8.8M14 5.3l.8-.8M4 14l6-5 3 2 3.5-3M10 9v0M15 14.5l.8.8M15 15.3l.8-.8" />),
}

/* ------------------------------------------------------------ presets */

/** The live and planetary overlays switched on (Live Sea & Sky), radar aside. */
function scienceCount(p: AtlasControls): number {
  return [
    p.weather.clouds.on,
    p.weather.radar.on,
    currentsOn.get(),
    sstOverlay.get().on,
    chlorophyllOverlay.get().on,
    p.terminator,
    timeZonesOn.get(),
    p.weather.seamarks.on,
    windOverlay.get().on,
    pressureOverlay.get().on,
    moonArcOn.get(),
    nightSkyOn.get(),
  ].filter(Boolean).length
}

/** How many layers and overlays are switched on: the badge on Explore & Layers. */
function activeLayerCount(p: AtlasControls): number {
  return tabCount(p, 'atlas') + tabCount(p, 'live') + tabCount(p, 'time')
}

type PresetId = 'atlas' | 'sail' | 'ancient' | 'live' | 'clean'

/** Quick Presets: five moods for the globe, one tap each. */
const PRESETS: { id: PresetId; label: string; hint: string }[] = [
  { id: 'atlas', label: 'Full Atlas', hint: 'Every curated layer, pirate lore & mythic voyages · All Eras' },
  { id: 'sail', label: 'Age of Sail', hint: '1500–1750 · voyages, pirate lore, treasure fleets, period wrecks' },
  { id: 'ancient', label: 'Ancient & Biblical', hint: 'Before 1500 · wonders, biblical sites, battles & myths' },
  { id: 'live', label: 'Live Weather & Ocean', hint: 'Clouds, radar, ocean currents, seamarks' },
  { id: 'clean', label: 'Clean Globe', hint: 'No pins, no overlays: the bare globe' },
]

function allVoyages(on: boolean) {
  return Object.fromEntries(VOYAGES.map((v) => [v.id, on]))
}

/** Every pin layer, on or off (the registry's pin layers, and every voyage). */
function allPins(on: boolean): Partial<AtlasLayerState> {
  return { ...Object.fromEntries(PIN_LAYER_KEYS.map((k) => [k, on])), voyages: allVoyages(on) }
}

/** Switches off every scientific and planetary overlay. */
function clearScience(p: AtlasControls) {
  p.setWeather((w) => ({ clouds: { ...w.clouds, on: false }, radar: { ...w.radar, on: false }, seamarks: { ...w.seamarks, on: false } }))
  p.setRadarPlaying(false)
  currentsOn.set(false)
  sstOverlay.set((v) => ({ ...v, on: false }))
  chlorophyllOverlay.set((v) => ({ ...v, on: false }))
  windOverlay.set((v) => ({ ...v, on: false }))
  pressureOverlay.set((v) => ({ ...v, on: false }))
  p.setTerminator(false)
  sunTime.set(null)
  timeZonesOn.set(false)
  moonArcOn.set(false)
  nightSkyOn.set(false)
}

/** Every switch the Full Atlas shows: the registry's pin layers, every voyage, mythic voyages and the wreck heatmap. */
function fullAtlasLayers(): Partial<AtlasLayerState> {
  return { ...allPins(true), mythVoyages: true, wreckHeatmap: true }
}

/** Puts the wonder and myth sub-filters back to everything, so a preset never inherits a narrowed view. */
function resetSubFilters() {
  wonderFilter.set('all')
  mythFilter.set('all')
}

function applyPreset(p: AtlasControls, id: PresetId) {
  switch (id) {
    case 'atlas':
      resetSubFilters()
      eraOn.set(false)
      p.setPirateMode(true)
      p.setPirateEra('all')
      p.setLayers((l) => ({ ...l, ...fullAtlasLayers() }))
      break
    case 'sail':
      // The slider hides everything after 1750; pirate lore shows its routes and the silver treasure lanes.
      resetSubFilters()
      eraYear.set(1750)
      eraOn.set(true)
      p.setPirateMode(true)
      p.setPirateEra('all')
      p.setLayers((l) => ({ ...l, shipwrecks: true, lighthouses: true, battles: true, voyages: allVoyages(true) }))
      break
    case 'ancient':
      // Antiquity: the wonders, the biblical sites and the ancient Mediterranean, before 1500.
      eraYear.set(1499)
      eraOn.set(true)
      p.setPirateMode(false)
      wonderFilter.set('ancient-lost')
      mythFilter.set('all')
      p.setLayers((l) => ({ ...l, ...allPins(false), wonders: true, biblical: true, battles: true, straits: true, myths: true, islands: true }))
      break
    case 'live':
      p.setWeather((w) => ({ ...w, clouds: { ...w.clouds, on: true }, radar: { ...w.radar, on: true }, seamarks: { ...w.seamarks, on: true } }))
      currentsOn.set(true)
      liveCurrentsOn.set(true)
      break
    case 'clean':
      resetSubFilters()
      eraOn.set(false)
      p.setPirateMode(false)
      bordersOn.set(false)
      indigenousOn.set(false)
      clearScience(p)
      p.setShipsOn(false)
      aircraftOn.set(false)
      p.clearChart()
      p.setLayers((l) => ({
        ...l,
        ...allPins(false),
        mythVoyages: false,
        wreckHeatmap: false,
        osmLighthouses: false,
        osmWrecks: false,
        osmIslands: false,
        noaaWrecks: false,
      }))
      break
  }
}

/** Whether the globe is still in a preset's state (so its button reads as pressed until something changes). */
function presetMatches(p: AtlasControls, id: PresetId, era: { on: boolean; year: number }, wonder: string, myth: string): boolean {
  const l = p.layers
  const voyagesAll = (on: boolean) => VOYAGES.every((v) => !!l.voyages[v.id] === on)
  const pinsAll = (on: boolean) => PIN_LAYER_KEYS.every((k) => !!l[k] === on) && voyagesAll(on)
  switch (id) {
    case 'atlas':
      return pinsAll(true) && l.mythVoyages && l.wreckHeatmap && p.pirateMode && !era.on && wonder === 'all' && myth === 'all'
    case 'sail':
      return era.on && era.year === 1750 && p.pirateMode && l.shipwrecks && l.lighthouses && l.battles && voyagesAll(true)
    case 'ancient':
      return (
        era.on &&
        era.year === 1499 &&
        !p.pirateMode &&
        wonder === 'ancient-lost' &&
        PIN_LAYER_KEYS.every((k) => !!l[k] === ['wonders', 'biblical', 'battles', 'straits', 'myths', 'islands'].includes(k)) &&
        voyagesAll(false)
      )
    case 'live':
      return p.weather.clouds.on && p.weather.radar.on && p.weather.seamarks.on && currentsOn.get() && liveCurrentsOn.get()
    case 'clean':
      return pinsAll(false) && !l.mythVoyages && !l.wreckHeatmap && !l.osmLighthouses && !l.osmWrecks && !l.osmIslands && !p.pirateMode && !p.shipsOn && !p.chartId && scienceCount(p) === 0 && !era.on
  }
}

/** Atlas Scene Presets: a compact horizontal strip, one tap sets the globe's mood. */
function Presets({ p }: { p: AtlasControls }) {
  const [last, setLast] = useState<PresetId | null>(null)
  const era = { on: useStore(eraOn), year: useStore(eraYear) }
  const wonder = useStore(wonderFilter)
  const myth = useStore(mythFilter)
  // Re-render when the overlays a preset sets change, so "pressed" follows the globe.
  useStore(currentsOn)
  useStore(liveCurrentsOn)
  useStore(sstOverlay)
  useStore(timeZonesOn)
  useStore(moonArcOn)
  useStore(nightSkyOn)
  const pressed = (id: PresetId) => presetMatches(p, id, era, wonder, myth)
  return (
    <div className="flex flex-col">
      <div role="group" aria-label="Atlas Scene Presets" className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" data-scene-presets>
        {PRESETS.map((x) => (
          <button
            key={x.id}
            type="button"
            title={x.hint}
            aria-pressed={pressed(x.id)}
            onClick={() => {
              applyPreset(p, x.id)
              setLast(x.id)
            }}
            aria-describedby={`kl-preset-${x.id}`}
            className={`kl-focus flex min-h-[44px] w-[7.6rem] shrink-0 snap-start flex-col justify-center rounded-xl border px-2.5 py-1 text-left transition-colors ${
              pressed(x.id) ? 'border-accent bg-accent-soft' : 'border-hairline hover:border-line hover:bg-accent-soft'
            }`}
          >
            <span className={`font-serif text-[0.9rem] leading-tight ${pressed(x.id) ? 'text-accent' : 'text-ink'}`}>{x.label}</span>
            <span id={`kl-preset-${x.id}`} className="line-clamp-1 font-mono text-[0.52rem] uppercase tracking-[0.06em] text-faint">
              {x.hint}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {last ? `${PRESETS.find((x) => x.id === last)!.label} scene applied` : ''}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------ sections A–D */

/** A small status line under a live overlay, with "Try again" when the feed has failed. */
function FeedLine({ s, off, onRetry }: { s: FeedStatus; off?: string; onRetry?: () => void }) {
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

/** NOAA's charted wrecks: zoom hint, count and Try again, like the other live feeds. */
function NoaaWrecksLine() {
  const status = useStore(noaaWrecksStatus)
  return <FeedLine s={status} onRetry={() => noaaWrecksRetry.set(noaaWrecksRetry.get() + 1)} />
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

/** The Historic Era Slider: show only what had happened by the chosen year. */
function HistoricEraSlider() {
  const on = useStore(eraOn)
  const year = useStore(eraYear)
  const borders = useStore(bordersOn)
  const indigenous = useStore(indigenousOn)
  const pct = eraFraction(year) * 100
  const shown = formatEraYear(year)
  const pill = (active: boolean) =>
    `kl-focus min-h-[44px] rounded-full border px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] ${active ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:text-ink'}`
  const jump = (y: number) => {
    eraYear.set(y)
    eraOn.set(true)
  }
  return (
    <div className="flex flex-col" data-era-slider>
      <Toggle
        label="Historic Era Slider"
        hint={on ? `Showing wrecks, voyages, lights, pirates, battles & wonders up to ${shown}` : 'Travel back in time: hide everything after a chosen year'}
        checked={on}
        onChange={eraOn.set}
      />
      {on && (
        <div className="flex flex-col gap-2 pb-2 pl-2 pr-1">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[0.62rem] tabular-nums text-faint">{formatEraYear(ERA_MIN)}</span>
            <div className="relative flex-1">
              <input
                type="range"
                min={0}
                max={ERA_POSITIONS}
                step={1}
                value={yearToEraPosition(year)}
                onChange={(e) => eraYear.set(eraPositionToYear(Number(e.target.value)))}
                aria-label="Show the atlas up to the year"
                aria-valuetext={`Up to ${shown}`}
                className="kl-range w-full"
                style={{ '--kl-fill': `${pct}%` } as React.CSSProperties}
              />
              {/* The scale break: before it, 4,500 years squeezed into 25-year steps. */}
              <span
                aria-hidden="true"
                title="Scale break: 3000 BC–1500 is compressed"
                className="pointer-events-none absolute top-[6px] -translate-x-1/2 font-mono text-[0.6rem] leading-none text-faint"
                style={{ left: `${ERA_ANCIENT_SHARE * 100}%` }}
                data-era-break
              >
                ≈ 1500
              </span>
            </div>
            <span className="min-w-[3rem] whitespace-nowrap text-right font-display text-[1.05rem] font-semibold tabular-nums text-accent" aria-live="polite">
              {shown}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={pill(borders)}
              aria-pressed={borders}
              onClick={() => bordersOn.set(!borders)}
              title="Draw the world's borders and empires of this year"
              data-borders-chip
            >
              ⚑ Borders {borders ? 'on' : 'off'}
            </button>
            {borders && <IndigenousChip className={pill(indigenous)} on={indigenous} />}
            {ERA_TICKS.map((t) => (
              <button key={t.label} type="button" className={pill(year === t.year)} onClick={() => jump(t.year)}>
                {t.label}
              </button>
            ))}
            <button type="button" className={pill(false)} onClick={() => eraOn.set(false)}>
              All Eras
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function HistoricBordersToggle() {
  const on = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const status = useStore(bordersStatus)
  const snap = currentSnapshot(era, year)
  const note = snapshotNote(snap)
  const hint = !on
    ? status === 'offline'
      ? 'The last try could not load these borders (offline) · switch on to try again'
      : 'Empires, colonies and homelands from 1500 to today · play through history, or tap land to see how it changed hands'
    : status === 'offline'
      ? 'Could not load these borders: you appear to be offline · try again when back online'
      : status === 'unavailable'
        ? `The map for ${snapshotLabel(snap)} could not be loaded from its source · try another year`
        : `Drawing ${snapshotLabel(snap)}${note ? ` · ${note}` : ''}${!era ? ' · turn on the Era Slider to go back in time' : year < 1500 ? ' · the earliest borders so far; older maps to come' : ''}`
  return <Toggle icon={<span aria-hidden="true">⚑</span>} label="Historic Borders & Empires" hint={hint} checked={on} onChange={bordersOn.set} />
}

/** The quick switch for Indigenous homelands, shown beside the borders chip while Historic Borders is on. */
function IndigenousChip({ className, on }: { className: string; on: boolean }) {
  return (
    <button type="button" className={className} aria-pressed={on} onClick={() => indigenousOn.set(!on)} title="Lay Indigenous homelands over these borders" data-indigenous-chip>
      ◌ Homelands {on ? 'on' : 'off'}
    </button>
  )
}

/** Indigenous Nations & Ancestral Territories, directly beneath Historic Borders. */
function IndigenousNationsToggle({ entry }: { entry: CatalogEntry }) {
  const on = useStore(indigenousOn)
  const status = useStore(indigenousStatus)
  const borders = useStore(bordersOn)
  const hint = !on
    ? entry.hint
    : status === 'live'
      ? `${entry.count} curated nations · Native Land Digital’s territories for this view${borders ? ' · laid over the borders' : ''}`
      : status === 'loading'
        ? `${entry.count} curated nations · asking Native Land Digital…`
        : `${entry.count} curated nations · zoom in for Native Land Digital’s territories (or offline: curated only)`
  return <Toggle icon={<span aria-hidden="true">◌</span>} label={entry.label} hint={hint} checked={on} onChange={indigenousOn.set} />
}

function VoyageList({ p }: { p: AtlasControls }) {
  const setVoyage = (id: string, on: boolean) => p.setLayers((l) => ({ ...l, voyages: { ...l.voyages, [id]: on } }))
  return (
    <div className="mb-1 flex flex-col pl-3">
      {VOYAGES.map((v) => {
        const on = !!p.layers.voyages[v.id]
        return (
          <div key={v.id} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => p.onShowVoyage(v.id)}
              className="kl-touch kl-focus flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-accent-soft"
              title={`Open ${v.name}`}
            >
              <span className="h-0.5 w-5 shrink-0 rounded-full" style={{ background: v.color }} aria-hidden="true" />
              <span className="flex min-w-0 flex-col py-1">
                <span className="truncate font-serif text-[0.92rem] leading-tight text-ink">{v.name}</span>
                <span className="truncate font-mono text-[0.62rem] text-faint">{v.years}</span>
              </span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Show ${v.name} on the globe`}
              onClick={() => setVoyage(v.id, !on)}
              className="kl-touch kl-focus inline-flex min-h-[48px] items-center justify-center"
            >
              <span aria-hidden="true" className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${on ? 'border-accent bg-accent' : 'border-line'}`}>
                <span className={`absolute h-4 w-4 rounded-full transition-transform ${on ? 'translate-x-[22px] bg-on-accent' : 'translate-x-[3px] bg-muted'}`} />
              </span>
            </button>
          </div>
        )
      })}
    </div>
  )
}

function CameraList({ p }: { p: AtlasControls }) {
  return (
    <div className="mb-1 pl-3">
      {STREAM_GROUPS.map((g) => (
        <div key={g.id} className="mt-1">
          <div className="kl-eyebrow mb-1 px-1">{g.title}</div>
          <ul className="flex flex-col">
            {LIVESTREAMS.filter((c) => c.group === g.id).map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => p.onOpenStream(c.id)}
                  className="kl-touch kl-focus flex min-h-[48px] w-full min-w-0 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-accent-soft"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#E5484D]" aria-hidden="true" />
                  <span className="flex min-w-0 flex-col py-1">
                    <span className="truncate font-serif text-[0.92rem] leading-tight text-ink">{c.name}</span>
                    <span className="truncate font-mono text-[0.62rem] text-faint">{c.place}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function ChartsPanel(p: AtlasControls) {
  return (
    <>
      {p.charts.length === 0 && (
        <p className="mb-2 rounded-lg border border-hairline px-3 py-2 font-serif text-[0.92rem] italic text-muted">
          The chart room’s archives can’t be reached just now. The old charts will return when they can be read again.
        </p>
      )}
      <ChartWorkbench {...p} />
    </>
  )
}

/* ------------------------------------------------------------ the four tabs */

const exploreTab = persistedStore<ExploreTab>('kl.exploreTab', 'atlas', (v): v is ExploreTab => typeof v === 'string' && EXPLORE_TABS.some((t) => t.id === v))

const GLYPH_ICONS: CatalogIcon[] = ['wreck', 'battle', 'strait', 'island', 'observatory', 'cable', 'museum', 'mystery', 'myth', 'wonder', 'sacred', 'river', 'deep', 'quarantine']

/** A registry icon as artwork: an engraved map glyph, or one of the drawer's line icons. */
function iconFor(icon: CatalogIcon): ReactNode {
  if (icon === 'lighthouse') return <MarkerGlyph kind="lighthouse" />
  if (GLYPH_ICONS.includes(icon)) return <MarkerGlyph kind={icon as GlyphKind} />
  return G[icon as keyof typeof G]
}

const LOADERS: Record<NonNullable<CatalogEntry['osm']>, OverpassLoader> = {
  lighthouses: worldLighthouses,
  wrecks: worldWrecks,
  islands: worldIslands,
  landmarks: worldLandmarks,
}

function entryOn(p: AtlasControls, e: CatalogEntry): boolean {
  if (e.control === 'voyages') return Object.values(p.layers.voyages).some(Boolean)
  if (e.control === 'pirate') return p.pirateMode
  return !!(e.layerKey && p.layers[e.layerKey])
}

function setEntry(p: AtlasControls, e: CatalogEntry, on: boolean) {
  if (e.control === 'voyages') p.setLayers((l) => ({ ...l, voyages: allVoyages(on) }))
  else if (e.control === 'pirate') p.setPirateMode(on)
  else if (e.layerKey) p.setLayers((l) => ({ ...l, [e.layerKey!]: on }))
}

const disclose = 'kl-focus ml-11 flex min-h-[44px] items-center gap-1.5 self-start rounded-lg px-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:text-ink'

/** One registry layer: its switch, its sub-options while on, and any filter or list it carries. */
function CatalogRow({ p, e }: { p: AtlasControls; e: CatalogEntry }) {
  const [more, setMore] = useState(false)
  const on = entryOn(p, e)
  const label = e.count !== undefined && e.control !== 'osm' ? `${e.label} (${e.count})` : e.label
  const hint = e.control === 'voyages' ? `${Object.values(p.layers.voyages).filter(Boolean).length} shown · ${e.hint.toLowerCase()}` : e.hint
  return (
    <div className="flex flex-col" data-catalog-entry={e.id}>
      {e.control === 'osm' ? (
        <OsmToggle icon={iconFor(e.icon)} label={label} what={e.hint} loader={LOADERS[e.osm!]} bundled={e.bundled} checked={on} onChange={(v) => setEntry(p, e, v)} />
      ) : (
        <Toggle icon={iconFor(e.icon)} label={label} hint={hint} checked={on} onChange={(v) => setEntry(p, e, v)} />
      )}
      {on &&
        subEntries(e.id).map((sub) => (
          <div key={sub.id} className="pl-9">
            <Toggle label={sub.count !== undefined ? `${sub.label} (${sub.count})` : sub.label} hint={sub.hint} checked={entryOn(p, sub)} onChange={(v) => setEntry(p, sub, v)} />
          </div>
        ))}
      {on && e.id === 'wonders' && (
        <div className="mb-1 px-1">
          <WonderPills />
        </div>
      )}
      {on && e.id === 'myths' && (
        <div className="mb-1 px-1">
          <TraditionPills />
        </div>
      )}
      {on && e.id === 'noaaWrecks' && (
        <div className="pl-9">
          <NoaaWrecksLine />
        </div>
      )}
      {on && e.control === 'pirate' && (
        <div className="mb-1 px-1">
          <EraPills era={p.pirateEra} setEra={p.setPirateEra} inline />
        </div>
      )}
      {(e.control === 'voyages' || e.id === 'livestreams') && (
        <>
          <button type="button" aria-expanded={more} onClick={() => setMore((o) => !o)} className={disclose}>
            {e.control === 'voyages' ? 'Choose voyages' : 'Open a camera'}{' '}
            <span className={`transition-transform ${more ? 'rotate-180' : ''}`}>
              <ChevronIcon />
            </span>
          </button>
          {more && (e.control === 'voyages' ? <VoyageList p={p} /> : <CameraList p={p} />)}
        </>
      )}
    </div>
  )
}

/** An Atlas card: a domain's layers under one accordion, with a master switch and item count. */
function AtlasCard({ p, group, defaultOpen }: { p: AtlasControls; group: (typeof ATLAS_GROUPS)[number]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const entries = groupEntries(group.id)
  // The master switch speaks for the curated layers; streamed OpenStreetMap layers stay a choice of their own.
  const curated = entries.filter((e) => e.control !== 'osm' || e.pin)
  const active = curated.filter((e) => entryOn(p, e)).length
  const allOn = curated.length > 0 && active === curated.length
  const someOn = active > 0 && !allOn
  const count = groupCount(group.id)
  const setAll = (v: boolean) => {
    for (const e of curated) setEntry(p, e, v)
  }
  return (
    <section className="rounded-xl border border-hairline" data-atlas-card={group.id}>
      <div className="flex items-center gap-1 pr-1.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="kl-touch kl-focus flex min-h-[56px] min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 text-left"
        >
          <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hairline text-accent">
            {iconFor(group.icon)}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="font-display text-[1.05rem] font-semibold leading-tight text-ink">{group.label}</span>
            <span className="truncate font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">
              {count} curated · {active}/{curated.length} on
            </span>
          </span>
          <span className={`ml-auto text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
            <ChevronIcon />
          </span>
        </button>
        <button
          type="button"
          role="checkbox"
          aria-checked={allOn ? true : someOn ? 'mixed' : false}
          aria-label={`${allOn ? 'Hide' : 'Show'} all ${group.label}`}
          title={`${allOn ? 'Hide' : 'Show'} all ${group.label}${someOn ? ` (${active} of ${curated.length} on)` : ''}`}
          onClick={() => setAll(!allOn)}
          className="kl-touch kl-focus inline-flex min-h-[48px] items-center justify-center px-1"
        >
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${allOn ? 'border-accent bg-accent' : someOn ? 'border-accent bg-accent-soft' : 'border-line'}`}
          >
            <span
              className={`absolute h-4 w-4 rounded-full transition-transform ${
                allOn ? 'translate-x-[22px] bg-on-accent' : someOn ? 'translate-x-[12.5px] bg-accent' : 'translate-x-[3px] bg-muted'
              }`}
            />
          </span>
        </button>
      </div>
      {open && (
        <div className="flex flex-col border-t border-hairline px-1.5 pb-2 pt-1">
          <p className="px-1 pb-1 font-serif text-[0.85rem] italic text-muted">{group.hint}</p>
          {entries.map((e) => (
            <CatalogRow key={e.id} p={p} e={e} />
          ))}
        </div>
      )}
    </section>
  )
}

/** Tab 1, Atlas: the curated layers, in four cards. */
function AtlasTab(p: AtlasControls) {
  const small = 'kl-focus min-h-[44px] rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft'
  const all = (on: boolean) => {
    if (!on) p.setPirateMode(false)
    p.setLayers((l) => ({ ...l, ...allPins(on) }))
  }
  return (
    <div className="flex flex-col gap-2" data-explore-panel="atlas">
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <button type="button" className={small} onClick={() => all(true)}>
          Show All
        </button>
        <button type="button" className={small} onClick={() => all(false)}>
          Hide All
        </button>
      </div>
      <div className="px-1">
        <AtlasKey />
      </div>
      {ATLAS_GROUPS.map((g, i) => (
        <AtlasCard key={g.id} p={p} group={g} defaultOpen={i === 0} />
      ))}
    </div>
  )
}

/** Tab 2, Live Sea & Sky: every live and planetary overlay, and the vessel radar. */
function LiveTab(p: AtlasControls) {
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

/** Tab 3, Time & Maps: base globes, the Era Slider, borders and antique charts. */
function TimeTab(p: AtlasControls) {
  return (
    <div className="flex flex-col gap-1" data-explore-panel="time">
      <h4 className="kl-eyebrow px-1 pb-1 pt-1">Base Globe Skins</h4>
      <ImageryPicker {...p} />
      <h4 className="kl-eyebrow px-1 pb-1 pt-3">Time Travel</h4>
      <HistoricEraSlider />
      <HistoricBordersToggle />
      {CATALOG.filter((e) => e.tab === 'time' && e.control === 'indigenous').map((e) => (
        <IndigenousNationsToggle key={e.id} entry={e} />
      ))}
      <InlineYearScrubber />
      {CATALOG.filter((e) => e.tab === 'time' && e.control === 'campaign').map((e) => (
        <div key={e.id} className="mt-2 border-t border-hairline pt-3">
          <WartimeCampaignsPanel entry={e} />
        </div>
      ))}
      <h4 className="kl-eyebrow px-1 pb-1 pt-3">Time-Travel Antique Charts · {p.charts.length} {p.charts.length === 1 ? 'chart' : 'charts'}</h4>
      <ChartsPanel {...p} />
    </div>
  )
}

/** How many things are on in a tab: the badge on its button. */
function tabCount(p: AtlasControls, tab: ExploreTab): number {
  switch (tab) {
    case 'atlas':
      return CATALOG.filter((e) => e.tab === 'atlas' && !e.subOf && entryOn(p, e)).length
    case 'live':
      return scienceCount(p) + (p.shipsOn ? 1 : 0) + (aircraftOn.get() ? 1 : 0)
    case 'time':
      return [eraOn.get(), bordersOn.get(), indigenousOn.get(), !!p.chartId, !!activeCampaign.get()].filter(Boolean).length
    case 'tours':
      return (p.activeTourId ? 1 : 0) + (p.voyageActive ? 1 : 0)
  }
}

/** The sticky segmented header: four tabs with icons, short labels and active counts. */
function ExploreTabBar({ p, sticky }: { p: AtlasControls; sticky?: boolean }) {
  const tab = useStore(exploreTab)
  useStore(eraOn)
  useStore(bordersOn)
  useStore(indigenousOn)
  useStore(activeCampaign)
  useStore(timeZonesOn)
  useStore(currentsOn)
  useStore(sstOverlay)
  useStore(moonArcOn)
  useStore(nightSkyOn)
  const move = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = EXPLORE_TABS[(i + d + EXPLORE_TABS.length) % EXPLORE_TABS.length]
    exploreTab.set(next.id)
    document.getElementById(`kl-tab-${next.id}`)?.focus()
  }
  return (
    <div
      role="tablist"
      aria-label="Explore & Layers"
      className={`grid grid-cols-4 gap-1 rounded-2xl border border-hairline bg-[var(--kl-panel-solid)] p-1 ${sticky ? 'sticky top-0 z-10' : ''}`}
      data-explore-tabs
    >
      {EXPLORE_TABS.map((t, i) => {
        const on = tab === t.id
        const n = tabCount(p, t.id)
        return (
          <button
            key={t.id}
            id={`kl-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls="kl-explore-tabpanel"
            tabIndex={on ? 0 : -1}
            title={t.label}
            onClick={() => exploreTab.set(t.id)}
            onKeyDown={(e) => move(e, i)}
            className={`kl-focus relative flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors ${
              on ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            <span aria-hidden="true">{iconFor(t.icon)}</span>
            <span className="max-w-full truncate font-mono text-[0.56rem] uppercase tracking-[0.08em]">{t.short}</span>
            {n > 0 && (
              <span
                aria-label={`${n} active`}
                className="absolute right-1 top-1 grid h-[16px] min-w-[16px] place-items-center rounded-full bg-accent px-1 font-mono text-[0.52rem] font-medium text-on-accent"
              >
                {n}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** The open tab's content. */
function ExploreTabPanel(p: AtlasControls) {
  const tab = useStore(exploreTab)
  return (
    <div id="kl-explore-tabpanel" role="tabpanel" aria-labelledby={`kl-tab-${tab}`} className="pt-2">
      {tab === 'atlas' && <AtlasTab {...p} />}
      {tab === 'live' && <LiveTab {...p} />}
      {tab === 'time' && <TimeTab {...p} />}
      {tab === 'tours' && (
        <div data-explore-panel="tours">
          <ToursDirectory onLaunchVoyage={p.onShowVoyage} onLaunchTour={p.onLaunchTour} activeTourId={p.activeTourId} />
        </div>
      )}
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex min-w-0 shrink-0 items-center ${compact ? 'gap-1.5 min-[360px]:gap-2.5' : 'gap-2.5'}`}>
      <LanternIcon size={compact ? 26 : 32} />
      <div className="flex min-w-0 flex-col leading-none">
        <h1
          className={`whitespace-nowrap font-display font-bold tracking-[0.01em] text-ink ${
            compact ? 'text-[1rem] leading-[1.02] min-[375px]:text-[1.05rem] min-[375px]:leading-none min-[400px]:text-[1.2rem]' : 'text-[1.4rem] xl:text-[1.65rem]'
          }`}
        >
          {/* On the narrowest phones the title takes two lines rather than lose a letter to the four buttons. */}
          Keeper’s{compact && <br className="min-[375px]:hidden" />} Lantern
        </h1>
        {!compact && (
          <p className="mt-1 hidden whitespace-nowrap font-serif text-[0.78rem] italic text-muted xl:block">A Maritime, Celestial &amp; Historical Atlas</p>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- bars */

type OpenPanel = 'none' | 'imagery' | 'overlays' | 'search'

/** "/" opens the search bar from anywhere that is not a text field. */
function useSlashToSearch(open: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && t.closest('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      open()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
}

function SearchButton({ open, onToggle, compact }: { open: boolean; onToggle: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label="Search the atlas (press /)"
      title="Search & jump (/)"
      className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full transition-colors ${compact ? '' : 'border'} ${
        open ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
      }`}
    >
      <SearchIcon />
    </button>
  )
}

/** "Surprise Me": a brass compass die that spins as it rolls the globe to an unexplored place. */
function SurpriseButton({ onSurprise, compact }: { onSurprise: () => void; compact?: boolean }) {
  const [rolling, setRolling] = useState(0)
  return (
    <button
      type="button"
      onClick={() => {
        dismissWelcome()
        setRolling((n) => n + 1)
        onSurprise()
      }}
      aria-label="Surprise Me: fly to a place you have not explored yet"
      title="Surprise Me"
      className={`kl-touch kl-focus kl-brass-die inline-flex items-center justify-center rounded-full text-[#E9C46A] transition-colors hover:bg-accent-soft ${compact ? '' : 'border border-[#B08A47]'}`}
    >
      <span key={rolling} className={rolling ? 'kl-die-roll inline-flex' : 'inline-flex'}>
        <CompassDieIcon />
      </span>
    </button>
  )
}

/** Guided Voyages and the theme (and, if asked, the Pirate Era switch): the top of Explore & Layers when the bar is narrow. */
function QuickRow({ p, voyage, pirate, theme, measure, onDone }: { p: AtlasControls; voyage?: boolean; pirate?: boolean; theme?: boolean; measure?: boolean; onDone: () => void }) {
  const { active: measuring } = useStore(dividers)
  const chip =
    'kl-touch kl-focus inline-flex items-center gap-2 rounded-full border px-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors'
  return (
    <div className="flex flex-wrap gap-1.5 border-b border-hairline pb-2.5 pt-1.5">
      {voyage && p.onStartVoyage && (
        <button
          type="button"
          onClick={() => {
            dismissWelcome()
            p.onStartVoyage?.()
            onDone()
          }}
          aria-pressed={p.voyageActive}
          className={`${chip} ${p.voyageActive ? 'border-accent bg-accent-soft text-accent' : 'border-accent text-ink hover:bg-accent-soft'}`}
        >
          <span className="text-accent">
            <CompassIcon />
          </span>
          Guided Voyages
        </button>
      )}
      {pirate && (
        <button
          type="button"
          role="switch"
          aria-checked={p.pirateMode}
          aria-label="Pirate Era Filter"
          onClick={() => p.setPirateMode(!p.pirateMode)}
          className={`${chip} ${p.pirateMode ? 'border-[#D9B062] bg-[#1A140C] text-[#D9B062]' : 'border-line text-ink hover:bg-accent-soft'}`}
        >
          <PirateIcon />
          Pirate Era
        </button>
      )}
      {measure && (
        <button
          type="button"
          onClick={() => {
            dismissWelcome()
            toggleDividers()
            onDone()
          }}
          aria-pressed={measuring}
          aria-label="Antique Brass Dividers"
          className={`${chip} ${measuring ? 'kl-dividers-on' : 'border-[#B08A47] text-ink hover:bg-accent-soft'}`}
        >
          <span className="text-[#E2BF6E]">
            <DividersIcon />
          </span>
          Brass Dividers
        </button>
      )}
      {theme && (
        <button
          type="button"
          onClick={() => p.setTheme(p.theme === 'night' ? 'vellum' : 'night')}
          aria-label={p.theme === 'night' ? 'Switch to Vellum Chart (day) theme' : 'Switch to Night Watch theme'}
          className={`${chip} border-line text-ink hover:bg-accent-soft`}
        >
          <span className="text-accent">{p.theme === 'night' ? <MoonIcon /> : <SunIcon />}</span>
          {p.theme === 'night' ? 'Night Watch' : 'Vellum Chart'}
        </button>
      )}
    </div>
  )
}

function ImageryButton({ p, open, onToggle, compact }: { p: AtlasControls; open: boolean; onToggle: () => void; compact?: boolean }) {
  const active = BASE_MAPS.find((b) => b.id === p.baseMap)!
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={`Chart & Imagery: ${active.label}`}
      title="Chart & Imagery"
      className={`kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full transition-colors ${
        compact ? '' : 'border 2xl:pl-1.5 2xl:pr-3'
      } ${open ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'}`}
    >
      <span
        aria-hidden="true"
        className="h-7 w-7 rounded-full ring-1 ring-[var(--kl-border)] shadow-[inset_-3px_-4px_6px_rgba(0,0,0,0.45)]"
        style={{ background: active.swatch }}
      />
      {!compact && (
        <span className="hidden flex-col items-start leading-none 2xl:flex">
          <span className="font-mono text-[0.52rem] uppercase tracking-[0.14em] text-faint">Chart &amp; Imagery</span>
          <span className="mt-0.5 whitespace-nowrap font-serif text-[0.85rem] text-ink">{active.label}</span>
        </span>
      )}
    </button>
  )
}

function VoyageButton({ p, compact }: { p: AtlasControls; compact?: boolean }) {
  if (!p.onStartVoyage) return null
  return (
    <button
      type="button"
      onClick={() => {
        dismissWelcome()
        p.onStartVoyage?.()
      }}
      aria-pressed={p.voyageActive}
      aria-label="Guided Voyages"
      title={p.voyageActive ? 'Guided Voyages: press to end the voyage' : 'Guided Voyages: start a narrated tour'}
      className={`kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full transition-colors ${
        compact ? '' : 'border xl:pl-2.5 xl:pr-3.5'
      } ${p.voyageActive ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'}`}
    >
      <CompassIcon />
      {!compact && (
        <span className="hidden whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.12em] xl:inline">
          Guided Voyages
        </span>
      )}
    </button>
  )
}

/** Antique Brass Dividers: two-point great-circle measurement. */
function DividersButton({ compact, onDone }: { compact?: boolean; onDone?: () => void }) {
  const { active } = useStore(dividers)
  return (
    <button
      type="button"
      onClick={() => {
        dismissWelcome()
        toggleDividers()
        onDone?.()
      }}
      aria-pressed={active}
      aria-label="Antique Brass Dividers"
      title={active ? 'Antique Brass Dividers: press to put them away' : 'Antique Brass Dividers: measure a great circle'}
      className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full transition-colors ${compact ? '' : 'border'} ${
        active ? 'kl-dividers-on' : 'border-line text-ink hover:bg-accent-soft'
      }`}
    >
      <DividersIcon />
    </button>
  )
}

/** Explore & Layers, with a badge counting the layers and overlays switched on. */
function ExploreButton({ p, open, onToggle, compact }: { p: AtlasControls; open: boolean; onToggle: () => void; compact?: boolean }) {
  useStore(timeZonesOn) // the badge counts the Time Zones overlay too
  useStore(currentsOn) // and Trade Winds & Currents
  useStore(sstOverlay) // sea temperature
  useStore(eraOn) // and the Historic Era Slider
  useStore(bordersOn) // historic borders
  useStore(indigenousOn) // Indigenous homelands
  useStore(moonArcOn) // the Moon's arc
  useStore(nightSkyOn) // and the night sky
  const count = activeLayerCount(p)
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-haspopup="dialog"
      aria-label={`Explore & Layers (${count} active)`}
      title="Explore & Layers"
      className={`kl-touch kl-focus relative inline-flex items-center justify-center rounded-full transition-colors ${compact ? '' : 'border'} ${
        open ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
      }`}
    >
      <LayersIcon />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-accent px-1 font-mono text-[0.58rem] font-medium text-on-accent ring-2 ring-[var(--kl-bg,#0B131E)]"
        >
          {count}
        </span>
      )}
    </button>
  )
}

/** Desktop: floating translucent bar anchored top-left. */
export function DesktopControlBar(props: AtlasControls) {
  const [open, setOpen] = useState<OpenPanel>('none')
  const { onPanelOpen } = props
  useEffect(() => onPanelOpen?.(open !== 'none'), [open, onPanelOpen])
  const toggle = (panel: OpenPanel) => {
    dismissWelcome() // the visitor has set out; the welcome note would sit under the panel
    setOpen((o) => (o === panel ? 'none' : panel))
  }
  const openSearch = useCallback(() => setOpen('search'), [])
  useSlashToSearch(openSearch)
  return (
    <header className="kl-safe-top kl-safe-left absolute z-20 w-[620px] max-w-[calc(100vw-24px)] xl:w-[912px] 2xl:w-[1080px]">
      <div
        className="kl-glass flex flex-col rounded-2xl"
        style={{ maxHeight: `calc(100dvh - ${24 + (props.pirateMode ? 92 : 0) + (props.notice ? 116 : 0)}px)` }}
      >
        <div className="flex items-center justify-between gap-3 py-2.5 pl-4 pr-2.5">
          <Brand />
          <div className="flex items-center gap-1 2xl:gap-1.5">
            <VoyageButton p={props} />
            <PirateToggle pirateMode={props.pirateMode} setPirateMode={props.setPirateMode} />
            <ImageryButton p={props} open={open === 'imagery'} onToggle={() => toggle('imagery')} />
            <span className="hidden xl:contents">
              <ThemeToggle theme={props.theme} setTheme={props.setTheme} withLabel />
            </span>
            <SurpriseButton
              onSurprise={() => {
                setOpen('none')
                props.onSurprise()
              }}
            />
            <SearchButton open={open === 'search'} onToggle={() => toggle('search')} />
            <DividersButton onDone={() => setOpen('none')} />
            <TreasuresButton open={props.treasuresOpen} onToggle={props.onToggleTreasures} bordered />
            <ExploreButton p={props} open={open === 'overlays'} onToggle={() => toggle('overlays')} />
          </div>
        </div>
        {open === 'search' && (
          <div className="min-h-0 overflow-y-auto overscroll-contain border-t border-hairline px-3 pb-3 pt-3">
            <GlobalSearch
              onClose={() => setOpen('none')}
              onPick={(pick) => {
                setOpen('none')
                props.onSearchPick(pick)
              }}
            />
          </div>
        )}
        {open === 'imagery' && (
          <div className="border-t border-hairline px-3 pb-3 pt-3">
            <ImageryPicker {...props} />
          </div>
        )}
        {open === 'overlays' && (
          <div id="kl-layer-panel" className="min-h-0 overflow-y-auto overscroll-contain border-t border-hairline px-3 pb-2 pt-1">
            {/* Below 1280px the theme switch lives here rather than in the bar. */}
            <div className="xl:hidden">
              <QuickRow p={props} theme onDone={() => setOpen('none')} />
            </div>
            <div className="pb-1 pt-2.5">
              <div className="kl-eyebrow mb-1.5 px-1">Quick Presets</div>
              <Presets p={props} />
            </div>
            <div className="sticky top-0 z-10 -mx-3 bg-[var(--kl-panel-solid)] px-3 pb-1 pt-1">
              <ExploreTabBar p={props} />
            </div>
            <ExploreTabPanel
              {...props}
              onOpenRadar={() => {
                setOpen('none')
                props.onOpenRadar()
              }}
              onLaunchTour={(id) => {
                setOpen('none')
                props.onLaunchTour(id)
              }}
            />
            <InstallAppButton />
          </div>
        )}
      </div>
      {props.pirateMode && <EraPills era={props.pirateEra} setEra={props.setPirateEra} />}
      {props.notice}
    </header>
  )
}

/**
 * Mobile: a compact floating bar with the title and four 44px buttons (Search,
 * Surprise Me, Explore & Layers, Saved Treasures). Search drops down under the
 * bar; Explore & Layers opens as a full-height sheet with a sticky close button
 * and the Quick View Presets pinned at the top.
 */
export function MobileControlBar(props: AtlasControls) {
  const [open, setOpen] = useState<OpenPanel>('none')
  const { onPanelOpen } = props
  useEffect(() => onPanelOpen?.(open !== 'none'), [open, onPanelOpen])
  const toggle = (panel: OpenPanel) => {
    dismissWelcome() // the visitor has set out; the welcome note would sit under the panel
    setOpen((o) => (o === panel ? 'none' : panel))
  }
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (open === 'none') return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen('none')
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen('none')
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  // The sheet takes focus when it opens and gives it back to its button when it closes.
  const wasExplore = useRef(false)
  // The full-screen sheet is modal: Tab stays inside and the page behind is inert.
  const sheetRef = useRef<HTMLDivElement>(null)
  useModal(sheetRef, open === 'overlays', { initialFocus: false, restoreFocus: false })
  useEffect(() => {
    if (open === 'overlays') closeRef.current?.focus()
    else if (wasExplore.current) ref.current?.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')?.focus()
    wasExplore.current = open === 'overlays'
  }, [open])

  const openSearch = useCallback(() => setOpen('search'), [])
  useSlashToSearch(openSearch)
  const close = () => setOpen('none')

  return (
    <header ref={ref} className="kl-safe-top kl-safe-left kl-safe-right absolute z-30">
      <div className="kl-glass flex items-center justify-between gap-1 rounded-full py-1 pl-2.5 pr-1 min-[360px]:pl-3">
        <Brand compact />
        <div className="flex shrink-0 items-center">
          <SearchButton open={open === 'search'} onToggle={() => toggle('search')} compact />
          <SurpriseButton
            compact
            onSurprise={() => {
              setOpen('none')
              props.onSurprise()
            }}
          />
          <ExploreButton p={props} open={open === 'overlays'} onToggle={() => toggle('overlays')} compact />
          <TreasuresButton open={props.treasuresOpen} onToggle={props.onToggleTreasures} />
        </div>
      </div>
      {open === 'search' && (
        <div className={`kl-glass mt-2 overflow-y-auto overscroll-contain rounded-2xl px-3 py-2 ${props.notice ? 'max-h-[58dvh]' : 'max-h-[72dvh]'}`}>
          <div className="py-1.5">
            <GlobalSearch
              onClose={close}
              onPick={(pick) => {
                close()
                props.onSearchPick(pick)
              }}
            />
          </div>
        </div>
      )}
      {open === 'overlays' && (
        <div
          ref={sheetRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Explore & Layers"
          className="kl-explore-sheet fixed inset-x-0 top-0 z-40 flex flex-col"
          style={{
            height: '100dvh',
            paddingTop: 'env(safe-area-inset-top, 0px)',
            paddingLeft: 'env(safe-area-inset-left, 0px)',
            paddingRight: 'env(safe-area-inset-right, 0px)',
          }}
        >
          <div className="shrink-0 border-b border-hairline px-4 pb-3 pt-2">
            <div className="flex min-h-[52px] items-center justify-between gap-3">
              <h2 className="font-display text-[1.45rem] font-bold leading-tight text-ink">Explore &amp; Layers</h2>
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close Explore & Layers"
                className="kl-focus grid h-12 w-12 shrink-0 place-items-center rounded-full border border-line text-ink hover:bg-accent-soft"
              >
                <CloseIcon />
              </button>
            </div>
            <div className="kl-eyebrow mb-1.5 mt-1">Quick Presets</div>
            <Presets p={props} />
            <div className="mt-2">
              <ExploreTabBar p={props} />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}>
            <QuickRow p={props} voyage measure theme onDone={close} />
            <ExploreTabPanel
              {...props}
              onOpenRadar={() => {
                close()
                props.onOpenRadar()
              }}
              onShowVoyage={(id) => {
                close()
                props.onShowVoyage(id)
              }}
              onLaunchTour={(id) => {
                close()
                props.onLaunchTour(id)
              }}
              onOpenStream={(id) => {
                close()
                props.onOpenStream(id)
              }}
              flyToChart={(id) => {
                close()
                props.flyToChart(id)
              }}
            />
            <InstallAppButton />
          </div>
        </div>
      )}
      {props.pirateMode && open !== 'overlays' && <EraPills era={props.pirateEra} setEra={props.setPirateEra} />}
      {props.notice}
    </header>
  )
}
