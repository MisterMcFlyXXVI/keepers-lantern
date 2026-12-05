import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import type { HistoricChart } from '../data/historicCharts'
import { LIGHTHOUSES } from '../data/lighthouses'
import { LIVESTREAMS, STREAM_GROUPS } from '../data/livestreams'
import { PIRATE_SITES } from '../data/pirates'
import { SHIPWRECKS } from '../data/shipwrecks'
import { VOYAGES } from '../data/voyages'
import { BASE_MAPS, WAYBACK_RELEASE, type BaseMapId } from '../lib/basemaps'
import { PIRATE_ERAS, type AtlasLayerState, type OverlaySetting, type PirateEra, type WeatherState } from '../state'
import type { RadarStatus } from './RadarLayer'
import type { CloudStatus } from './CloudLayer'
import type { ShipStatus } from './LiveShipsLayer'
import { feedBadge, realCount } from '../lib/aisSettings'
import { dismissWelcome } from '../lib/welcome'
import type { OverpassLoader } from '../lib/overpass'
import { worldLighthouses } from '../utils/globalLighthouses'
import { worldWrecks } from '../utils/globalShipwrecks'
import { worldIslands } from '../utils/globalIslands'
import { worldLandmarks } from '../utils/globalNauticalLandmarks'
import type { Theme } from '../App'
import { LanternIcon } from './LanternIcon'
import { ChevronIcon, CloseIcon, CompassDieIcon, CompassIcon, LayersIcon, MenuIcon, MoonIcon, PirateIcon, SearchIcon, SunIcon } from './icons'
import { Toggle } from './Toggle'
import { TreasuresButton } from './ReaderTools'
import { GlobalSearch, type SearchPick } from './GlobalSearch'

export interface AtlasControls {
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
  pirateMode: boolean
  setPirateMode: (v: boolean) => void
  pirateEra: PirateEra
  setPirateEra: (e: PirateEra) => void
  charts: (HistoricChart & { displayTitle: string })[]
  chartId: string | null
  flyToChart: (id: string) => void
  clearChart: () => void
  chartOpacity: number
  setChartOpacity: (v: number) => void
  spyglass: boolean
  setSpyglass: (v: boolean) => void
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

function Section({ title, count, defaultOpen = false, children }: { title: string; count?: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <section className="border-t border-hairline first:border-t-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="kl-touch kl-focus flex w-full items-center justify-between gap-3 px-1 text-left"
      >
        <span className="flex items-baseline gap-2">
          <span className="font-display text-[1.15rem] font-semibold text-ink">{title}</span>
          {count && <span className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-faint">{count}</span>}
        </span>
        <span className={`text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
          <ChevronIcon />
        </span>
      </button>
      {open && <div className="pb-3">{children}</div>}
    </section>
  )
}

function ImageryPicker(p: AtlasControls) {
  const active = BASE_MAPS.find((b) => b.id === p.baseMap)!
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label="Chart & Imagery" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {BASE_MAPS.map((option) => {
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
    </div>
  )
}

function OverlayRow({
  label,
  hint,
  setting,
  onChange,
  children,
}: {
  label: string
  hint: string
  setting: OverlaySetting
  onChange: (s: OverlaySetting) => void
  children?: ReactNode
}) {
  const pct = Math.round(setting.opacity * 100)
  return (
    <div className="flex flex-col">
      <Toggle label={label} hint={hint} checked={setting.on} onChange={(on) => onChange({ ...setting, on })} />
      {setting.on && (
        <div className="flex items-center gap-3 pl-2 pr-1">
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

function cloudText(s: CloudStatus) {
  switch (s.state) {
    case 'loading':
      return s.provider === 'open-meteo' ? 'Reading the latest model run…' : 'Switching to a backup cloud source…'
    case 'ready':
      return s.detail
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

function WeatherSection(p: AtlasControls) {
  const set = (key: keyof WeatherState) => (v: OverlaySetting) => p.setWeather((w) => ({ ...w, [key]: v }))
  return (
    <Section title="Weather & Sky Overlays">
      <div className="flex flex-col">
        <OverlayRow
          label="Live Cloud Cover"
          hint="Total cloud %, current hour · Open-Meteo"
          setting={p.weather.clouds}
          onChange={set('clouds')}
        >
          <span className="pl-2 font-mono text-[0.68rem] text-faint" aria-live="polite">
            {cloudText(p.cloudStatus)}
          </span>
        </OverlayRow>
        <OverlayRow
          label="Precipitation radar"
          hint="RainViewer · past 2 hours, 10-min frames"
          setting={p.weather.radar}
          onChange={set('radar')}
        >
          <div className="flex items-center justify-between gap-2 pl-2">
            <span className="font-mono text-[0.68rem] text-faint" aria-live="polite">
              {radarText(p.radarStatus)}
            </span>
            <button
              type="button"
              onClick={() => p.setRadarPlaying(!p.radarPlaying)}
              disabled={p.radarStatus.state !== 'ready'}
              className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-40"
            >
              {p.radarPlaying ? 'Pause loop' : 'Play loop'}
            </button>
          </div>
        </OverlayRow>
        <OverlayRow
          label="Nautical seamarks"
          hint="OpenSeaMap · buoys, lanes, light sectors · zoom 5+"
          setting={p.weather.seamarks}
          onChange={set('seamarks')}
        />
        <Toggle label="Solar terminator" hint="Live day · night · twilight" checked={p.terminator} onChange={p.setTerminator} />
      </div>
    </Section>
  )
}

function shipText(s: ShipStatus | null) {
  if (!s?.on) return ''
  const sim = s.counts.simulated
  const parts = [`${realCount(s).toLocaleString()} live`, `${sim} simulated`]
  let stream: string
  if (!s.zoomedIn) stream = `Zoom in to ${s.minZoom}+ for the live AIS stream`
  else if (s.stream === 'connecting') stream = `Opening the ${s.windowDeg}° AIS window…`
  else if (s.stream === 'live') stream = `Live AIS · ${s.windowDeg}° × ${s.windowDeg}° window`
  else if (s.stream === 'unavailable') stream = s.streamNote ? `AIS stream: ${s.streamNote}` : 'AIS stream not answering: showing Baltic AIS and the simulated fleet'
  else stream = ''
  const baltic = s.digitraffic === 'unavailable' ? 'Baltic feed offline' : ''
  return [parts.join(' · '), stream, baltic].filter(Boolean).join('\n')
}

function LiveAtSeaSection(p: AtlasControls) {
  return (
    <Section title="Live at Sea" count={`${LIVESTREAMS.length} cams`}>
      <div className="flex flex-col">
        <Toggle
          label="Live Vessel Radar"
          hint="Ships under way · AIS where available, plus a labelled simulated fleet"
          checked={p.shipsOn}
          onChange={p.setShipsOn}
        />
        {p.shipsOn && (
          <p className="whitespace-pre-line pl-2 font-mono text-[0.68rem] leading-relaxed text-faint" aria-live="polite">
            <span className="text-ink">{feedBadge(p.shipStatus)}</span>
            {'\n'}
            {shipText(p.shipStatus)}
          </p>
        )}
        <button
          type="button"
          onClick={p.onOpenRadar}
          className="kl-touch kl-focus mb-1 ml-2 self-start rounded-full border border-accent px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          Radar console · search &amp; follow ships
        </button>
        <Toggle
          label="Nautical Livestreams"
          hint="Harbour, lighthouse & shipboard cameras on the globe"
          checked={p.layers.livestreams}
          onChange={(v) => p.setLayers((l) => ({ ...l, livestreams: v }))}
        />
        {STREAM_GROUPS.map((g) => (
          <div key={g.id} className="mt-2">
            <div className="kl-eyebrow mb-1 px-1">{g.title}</div>
            <ul className="flex flex-col">
              {LIVESTREAMS.filter((c) => c.group === g.id).map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => p.onOpenStream(c.id)}
                    className="kl-touch kl-focus flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-accent-soft"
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
    </Section>
  )
}

/** The Pirate Era pill bar, shown under the control bar while the filter is on. */
function EraPills({ era, setEra }: { era: PirateEra; setEra: (e: PirateEra) => void }) {
  return (
    <div
      role="radiogroup"
      aria-label="Pirate era"
      className="kl-glass mt-2 flex flex-wrap justify-center gap-1 rounded-2xl p-1"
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
            className={`kl-focus min-h-[34px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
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

/** A switch for a layer streamed from OpenStreetMap, with its loading state as the hint. */
function OsmToggle({
  label,
  what,
  loader,
  checked,
  onChange,
}: {
  label: string
  what: string
  loader: OverpassLoader
  checked: boolean
  onChange: (v: boolean) => void
}) {
  useSyncExternalStore(loader.subscribe, loader.version)
  const st = loader.status()
  const hint = !checked
    ? 'OpenStreetMap · loads as you zoom to a coast'
    : st.state === 'zoom-in'
      ? 'Zoom in closer to a coast to chart them'
      : st.state === 'loading'
        ? 'Reading the coast from OpenStreetMap…'
        : st.state === 'busy'
          ? `OpenStreetMap is busy · ${st.count.toLocaleString()} shown, trying again shortly`
          : st.state === 'ready'
            ? `${st.count.toLocaleString()} ${what} charted so far`
            : 'OpenStreetMap'
  return <Toggle label={label} hint={hint} checked={checked} onChange={onChange} />
}

function AtlasLayersSection(p: AtlasControls) {
  const setVoyage = (id: string, on: boolean) => p.setLayers((l) => ({ ...l, voyages: { ...l.voyages, [id]: on } }))
  return (
    <Section title="Atlas Layers & Filters" defaultOpen>
      <div className="flex flex-col">
        <Toggle
          label="Pirate Era Filter"
          hint={`${PIRATE_SITES.length} havens, battles & routes · pirate wrecks`}
          checked={p.pirateMode}
          onChange={p.setPirateMode}
        />
        <Toggle
          label="Featured Historic Beacons"
          hint={`${LIGHTHOUSES.length} brass lights · flashing at their true cadence`}
          checked={p.layers.lighthouses}
          onChange={(v) => p.setLayers((l) => ({ ...l, lighthouses: v }))}
        />
        <OsmToggle
          label="All World Lighthouses (OSM Seamarks)"
          what="lights"
          loader={worldLighthouses}
          checked={p.layers.osmLighthouses}
          onChange={(v) => p.setLayers((l) => ({ ...l, osmLighthouses: v }))}
        />
        <Toggle
          label="Featured Historic Wrecks"
          hint={`${SHIPWRECKS.length} iconic wrecks in brass`}
          checked={p.layers.shipwrecks}
          onChange={(v) => p.setLayers((l) => ({ ...l, shipwrecks: v }))}
        />
        <OsmToggle
          label="All Charted Shipwrecks"
          what={p.layers.osmWrecksNamedOnly ? 'named wrecks' : 'wrecks'}
          loader={worldWrecks}
          checked={p.layers.osmWrecks}
          onChange={(v) => p.setLayers((l) => ({ ...l, osmWrecks: v }))}
        />
        {p.layers.osmWrecks && (
          <div className="pl-5">
            <Toggle
              label="Named Wrecks Only"
              hint="Hides unnamed charted obstructions"
              checked={p.layers.osmWrecksNamedOnly}
              onChange={(v) => p.setLayers((l) => ({ ...l, osmWrecksNamedOnly: v }))}
            />
          </div>
        )}
        <OsmToggle
          label="Nautical Landmarks & Ports"
          what="forts, harbours, locks & reefs"
          loader={worldLandmarks}
          checked={p.layers.landmarks}
          onChange={(v) => p.setLayers((l) => ({ ...l, landmarks: v }))}
        />
        <Toggle
          label="Seafloor Graveyard Heatmap"
          hint="Outer Banks, Goodwin Sands, Cape Horn, the Great Lakes…"
          checked={p.layers.wreckHeatmap}
          onChange={(v) => p.setLayers((l) => ({ ...l, wreckHeatmap: v }))}
        />
        <OsmToggle
          label="Islands & Historic Capes"
          what="islands & capes"
          loader={worldIslands}
          checked={p.layers.osmIslands}
          onChange={(v) => p.setLayers((l) => ({ ...l, osmIslands: v }))}
        />
        <div className="kl-eyebrow mt-3 mb-1 px-1">Historic voyages</div>
        {VOYAGES.map((v) => {
          const on = !!p.layers.voyages[v.id]
          return (
            <div key={v.id} className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => p.onShowVoyage(v.id)}
                className="kl-touch kl-focus flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-accent-soft"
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
                className="kl-touch kl-focus inline-flex items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${on ? 'border-accent bg-accent' : 'border-line'}`}
                >
                  <span className={`absolute h-4 w-4 rounded-full transition-transform ${on ? 'translate-x-[22px] bg-on-accent' : 'translate-x-[3px] bg-muted'}`} />
                </span>
              </button>
            </div>
          )
        })}
      </div>
    </Section>
  )
}

function ChartsSection(p: AtlasControls) {
  const pct = Math.round(p.chartOpacity * 100)
  return (
    <Section title="Time-Travel Charts" count={`${p.charts.length} ${p.charts.length === 1 ? 'chart' : 'charts'}`}>
      {p.charts.length === 0 && (
        <p className="rounded-lg border border-hairline px-3 py-2 font-serif text-[0.92rem] italic text-muted">
          The chart room’s archives can’t be reached just now. The old charts will return when they can be read again.
        </p>
      )}
      <ul tabIndex={0} aria-label="Historic charts" className="kl-focus -mx-1 flex max-h-[min(300px,40vh)] flex-col gap-1.5 overflow-y-auto overscroll-contain px-1">
        {p.charts.map((c) => {
          const active = c.id === p.chartId
          return (
            <li
              key={c.id}
              className={`flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 ${active ? 'border-accent bg-accent-soft' : 'border-hairline'}`}
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className={`truncate font-serif text-[0.92rem] leading-tight ${active ? 'text-accent' : 'text-ink'}`}>
                  {c.displayTitle}
                </span>
                <span className="truncate font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">{c.subtitle}</span>
              </span>
              <button
                type="button"
                onClick={() => p.flyToChart(c.id)}
                className="kl-touch kl-focus shrink-0 rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
              >
                Fly to Chart
              </button>
            </li>
          )
        })}
      </ul>

      <div className={`mt-3 flex flex-col gap-1 ${p.chartId ? '' : 'pointer-events-none opacity-45'}`}>
        <label className="flex items-center justify-between px-1">
          <span className="kl-eyebrow">Chart opacity</span>
          <span className="font-mono text-[0.75rem] tabular-nums text-ink">{pct}%</span>
        </label>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={pct}
          disabled={!p.chartId}
          onChange={(e) => p.setChartOpacity(Number(e.target.value) / 100)}
          aria-label="Historic chart opacity"
          className="kl-range"
          style={{ '--kl-fill': `${pct}%` } as React.CSSProperties}
        />
        <Toggle
          label="Spyglass Lens"
          hint="Drag the brass lens to reveal the old chart"
          checked={p.spyglass}
          onChange={p.setSpyglass}
        />
        <button
          type="button"
          onClick={p.clearChart}
          className="kl-touch kl-focus self-start rounded-lg px-2 font-serif text-[0.9rem] italic text-muted hover:text-ink"
        >
          Put the chart away
        </button>
      </div>
    </Section>
  )
}

function LayerPanel(p: AtlasControls) {
  return (
    <div className="flex flex-col gap-1">
      <Section title="Chart & Imagery">
        <ImageryPicker {...p} />
      </Section>
      <WeatherSection {...p} />
      <LiveAtSeaSection {...p} />
      <AtlasLayersSection {...p} />
      <ChartsSection {...p} />
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex min-w-0 shrink-0 items-center ${compact ? 'gap-1.5 min-[360px]:gap-2.5' : 'gap-2.5'}`}>
      <LanternIcon size={compact ? 26 : 32} />
      <div className="flex min-w-0 flex-col leading-none">
        <h1 className={`whitespace-nowrap font-display font-bold tracking-[0.01em] text-ink ${compact ? 'text-[0.95rem] min-[360px]:text-[1.05rem] min-[400px]:text-[1.2rem]' : 'text-[1.4rem] xl:text-[1.65rem]'}`}>
          Keeper’s Lantern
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
function SurpriseButton({ onSurprise }: { onSurprise: () => void }) {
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
      className="kl-touch kl-focus kl-brass-die inline-flex items-center justify-center rounded-full border border-[#B08A47] text-[#E9C46A] transition-colors hover:bg-accent-soft"
    >
      <span key={rolling} className={rolling ? 'kl-die-roll inline-flex' : 'inline-flex'}>
        <CompassDieIcon />
      </span>
    </button>
  )
}

/** Controls that leave the bar when it is narrow, gathered at the top of the menu panel. */
function QuickRow({ p, voyage, pirate, theme, onDone }: { p: AtlasControls; voyage?: boolean; pirate?: boolean; theme?: boolean; onDone: () => void }) {
  const chip =
    'kl-touch kl-focus inline-flex items-center gap-2 rounded-full border px-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors'
  return (
    <div className="flex flex-wrap gap-1.5 border-b border-hairline pb-2.5 pt-1.5">
      {voyage && (
        <button
          type="button"
          onClick={() => {
            dismissWelcome()
            onDone()
            p.onSurprise()
          }}
          aria-label="Surprise Me: fly to a place you have not explored yet"
          className={`${chip} border-[#B08A47] text-[#E9C46A] hover:bg-accent-soft`}
        >
          <CompassDieIcon />
          Surprise Me
        </button>
      )}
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

function OverlaysButton({ open, onToggle, compact }: { open: boolean; onToggle: () => void; compact?: boolean }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label="Map & Overlays"
      title="Map & Overlays"
      className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full transition-colors ${compact ? '' : 'border'} ${
        open ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
      }`}
    >
      {compact && open ? <CloseIcon /> : <LayersIcon />}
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
    <header className="kl-safe-top kl-safe-left absolute z-20 w-[576px] max-w-[calc(100vw-24px)] xl:w-[860px] 2xl:w-[1030px]">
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
            <TreasuresButton open={props.treasuresOpen} onToggle={props.onToggleTreasures} bordered />
            <OverlaysButton open={open === 'overlays'} onToggle={() => toggle('overlays')} />
          </div>
        </div>
        {open === 'search' && (
          <div className="overflow-y-auto overscroll-contain border-t border-hairline px-3 pb-3 pt-3">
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
          <div id="kl-layer-panel" className="overflow-y-auto overscroll-contain border-t border-hairline px-3 pb-2 pt-1">
            {/* Below 1280px the theme switch lives here rather than in the bar. */}
            <div className="xl:hidden">
              <QuickRow p={props} theme onDone={() => setOpen('none')} />
            </div>
            <LayerPanel
              {...props}
              onOpenRadar={() => {
                setOpen('none')
                props.onOpenRadar()
              }}
            />
          </div>
        )}
      </div>
      {props.pirateMode && <EraPills era={props.pirateEra} setEra={props.setPirateEra} />}
      {props.notice}
    </header>
  )
}

/** Mobile: compact floating pill with drop-down cards. */
export function MobileControlBar(props: AtlasControls) {
  const [open, setOpen] = useState<OpenPanel>('none')
  const { onPanelOpen } = props
  useEffect(() => onPanelOpen?.(open !== 'none'), [open, onPanelOpen])
  const toggle = (panel: OpenPanel) => {
    dismissWelcome() // the visitor has set out; the welcome note would sit under the panel
    setOpen((o) => (o === panel ? 'none' : panel))
  }
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open === 'none') return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen('none')
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [open])

  const openSearch = useCallback(() => setOpen('search'), [])
  useSlashToSearch(openSearch)

  return (
    <header ref={ref} className="kl-safe-top kl-safe-left kl-safe-right absolute z-30">
      <div className="kl-glass flex items-center justify-between gap-1 rounded-full py-1 pl-2.5 pr-1 min-[360px]:pl-3.5">
        <Brand compact />
        <div className="flex shrink-0 items-center">
          <SearchButton open={open === 'search'} onToggle={() => toggle('search')} compact />
          <TreasuresButton open={props.treasuresOpen} onToggle={props.onToggleTreasures} />
          <button
            type="button"
            onClick={() => toggle('overlays')}
            aria-expanded={open === 'overlays'}
            aria-label="Menu: guided voyages, pirate era, theme, chart & imagery, map & overlays"
            title="Menu"
            className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full transition-colors ${
              open === 'overlays' ? 'bg-accent-soft text-accent' : 'text-ink hover:bg-accent-soft'
            }`}
          >
            {open === 'overlays' ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
      {open !== 'none' && (
        <div className={`kl-glass mt-2 overflow-y-auto overscroll-contain rounded-2xl px-3 py-2 ${props.notice ? 'max-h-[58dvh]' : props.pirateMode ? 'max-h-[64dvh]' : 'max-h-[72dvh]'}`}>
          {open === 'search' ? (
            <div className="py-1.5">
              <GlobalSearch
                onClose={() => setOpen('none')}
                onPick={(pick) => {
                  setOpen('none')
                  props.onSearchPick(pick)
                }}
              />
            </div>
          ) : (
            <>
              <QuickRow p={props} voyage pirate theme onDone={() => setOpen('none')} />
              <LayerPanel
                {...props}
                onOpenRadar={() => {
                  setOpen('none')
                  props.onOpenRadar()
                }}
              />
            </>
          )}
        </div>
      )}
      {props.pirateMode && <EraPills era={props.pirateEra} setEra={props.setPirateEra} />}
      {props.notice}
    </header>
  )
}
