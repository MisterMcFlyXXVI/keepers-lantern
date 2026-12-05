import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { HistoricChart } from '../data/historicCharts'
import { LIGHTHOUSES } from '../data/lighthouses'
import { PIRATE_SITES } from '../data/pirates'
import { SHIPWRECKS } from '../data/shipwrecks'
import { VOYAGES } from '../data/voyages'
import { BASE_MAPS, type BaseMapId } from '../lib/basemaps'
import type { AtlasLayerState } from '../state'
import type { Theme } from '../App'
import { LanternIcon } from './LanternIcon'
import { ChevronIcon, CloseIcon, LayersIcon, MoonIcon, PirateIcon, SunIcon } from './icons'
import { Toggle } from './Toggle'

export interface AtlasControls {
  theme: Theme
  setTheme: (t: Theme) => void
  baseMap: BaseMapId
  setBaseMap: (b: BaseMapId) => void
  seamarks: boolean
  setSeamarks: (v: boolean) => void
  terminator: boolean
  setTerminator: (v: boolean) => void
  layers: AtlasLayerState
  setLayers: (fn: (l: AtlasLayerState) => AtlasLayerState) => void
  onShowVoyage: (voyageId: string) => void
  pirateMode: boolean
  setPirateMode: (v: boolean) => void
  charts: (HistoricChart & { displayTitle: string })[]
  chartId: string | null
  flyToChart: (id: string) => void
  clearChart: () => void
  chartOpacity: number
  setChartOpacity: (v: number) => void
  spyglass: boolean
  setSpyglass: (v: boolean) => void
}

/* ---------------------------------------------------------------- pieces */

function ThemeToggle({ theme, setTheme, withLabel }: Pick<AtlasControls, 'theme' | 'setTheme'> & { withLabel?: boolean }) {
  const next = theme === 'night' ? 'vellum' : 'night'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className={`kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full text-ink transition-colors hover:bg-accent-soft ${
        withLabel ? 'border border-line px-3' : ''
      }`}
      aria-label={theme === 'night' ? 'Switch to Vellum Chart (day) theme' : 'Switch to Night Watch theme'}
      title={theme === 'night' ? 'Vellum Chart' : 'Night Watch'}
    >
      <span className="text-accent">{theme === 'night' ? <MoonIcon /> : <SunIcon />}</span>
      {withLabel && (
        <span className="hidden whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.14em] xl:inline">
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
        compact ? 'px-0' : 'px-3'
      } ${
        pirateMode
          ? 'border-[#D9B062] bg-[#1A140C] text-[#D9B062] shadow-[0_0_14px_rgba(217,176,98,0.45)]'
          : 'border-line text-ink hover:bg-accent-soft'
      } ${compact ? 'border-transparent' : ''}`}
    >
      <PirateIcon />
      {!compact && (
        <span className="whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.14em]">Pirate Era</span>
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

function BaseMapPicker({ baseMap, setBaseMap }: Pick<AtlasControls, 'baseMap' | 'setBaseMap'>) {
  return (
    <div role="radiogroup" aria-label="Base map" className="grid grid-cols-3 gap-1.5">
      {BASE_MAPS.map((option) => {
        const active = option.id === baseMap
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setBaseMap(option.id)}
            className={`kl-touch kl-focus flex flex-col items-start justify-center rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
              active ? 'border-accent bg-accent-soft' : 'border-hairline hover:border-line hover:bg-accent-soft'
            }`}
          >
            <span className={`font-serif text-[0.9rem] leading-tight ${active ? 'text-accent' : 'text-ink'}`}>{option.label}</span>
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">{option.caption}</span>
          </button>
        )
      })}
    </div>
  )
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
          label="Lighthouses of the World"
          hint={`${LIGHTHOUSES.length} lights · flashing at their true cadence`}
          checked={p.layers.lighthouses}
          onChange={(v) => p.setLayers((l) => ({ ...l, lighthouses: v }))}
        />
        <Toggle
          label="Shipwrecks"
          hint={`${SHIPWRECKS.length} iconic wrecks`}
          checked={p.layers.shipwrecks}
          onChange={(v) => p.setLayers((l) => ({ ...l, shipwrecks: v }))}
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
    <Section title="Time-Travel Charts" count={`${p.charts.length} charts`}>
      <ul className="flex flex-col gap-1.5">
        {p.charts.map((c) => {
          const active = c.id === p.chartId
          return (
            <li
              key={c.id}
              className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${active ? 'border-accent bg-accent-soft' : 'border-hairline'}`}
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
      <Section title="Base Chart & Sky">
        <BaseMapPicker baseMap={p.baseMap} setBaseMap={p.setBaseMap} />
        <div className="mt-2 flex flex-col">
          <Toggle label="Solar terminator" hint="Live day · night · twilight" checked={p.terminator} onChange={p.setTerminator} />
          <Toggle label="Nautical seamarks" hint="OpenSeaMap · visible from zoom 5" checked={p.seamarks} onChange={p.setSeamarks} />
        </div>
      </Section>
      <AtlasLayersSection {...p} />
      <ChartsSection {...p} />
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <LanternIcon size={compact ? 26 : 32} />
      <div className="flex min-w-0 flex-col leading-none">
        <h1 className={`whitespace-nowrap font-display font-bold tracking-[0.01em] text-ink ${compact ? 'text-[1.2rem]' : 'text-[1.65rem]'}`}>
          Keeper’s Lantern
        </h1>
        {!compact && (
          <p className="mt-1 whitespace-nowrap font-serif text-[0.78rem] italic text-muted">A Maritime, Celestial &amp; Historical Atlas</p>
        )}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- bars */

/** Desktop: floating translucent bar anchored top-left. */
export function DesktopControlBar(props: AtlasControls) {
  const [open, setOpen] = useState(false)
  return (
    <header className="kl-safe-top kl-safe-left absolute z-20 w-[480px] max-w-[calc(100vw-24px)] xl:w-[580px]">
      <div className="kl-glass flex max-h-[calc(100dvh-24px)] flex-col rounded-2xl">
        <div className="flex items-center justify-between gap-3 py-2.5 pl-4 pr-2.5">
          <Brand />
          <div className="flex items-center gap-1.5">
            <PirateToggle pirateMode={props.pirateMode} setPirateMode={props.setPirateMode} />
            <ThemeToggle theme={props.theme} setTheme={props.setTheme} withLabel />
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="kl-layer-panel"
              aria-label="Atlas Layers & Filters"
              title="Atlas Layers & Filters"
              className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full border transition-colors ${
                open ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
              }`}
            >
              <LayersIcon />
            </button>
          </div>
        </div>
        {open && (
          <div id="kl-layer-panel" className="overflow-y-auto overscroll-contain border-t border-hairline px-3 pb-2 pt-1">
            <LayerPanel {...props} />
          </div>
        )}
      </div>
    </header>
  )
}

/** Mobile: compact floating pill with a drop-down layer card. */
export function MobileControlBar(props: AtlasControls) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [open])

  return (
    <header ref={ref} className="kl-safe-top kl-safe-left kl-safe-right absolute z-30">
      <div className="kl-glass flex items-center justify-between gap-1 rounded-full py-1 pl-3.5 pr-1">
        <Brand compact />
        <div className="flex items-center">
          <PirateToggle pirateMode={props.pirateMode} setPirateMode={props.setPirateMode} compact />
          <ThemeToggle theme={props.theme} setTheme={props.setTheme} />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Atlas Layers & Filters"
            className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full ${open ? 'bg-accent-soft text-accent' : 'text-ink'}`}
          >
            {open ? <CloseIcon /> : <LayersIcon />}
          </button>
        </div>
      </div>
      {open && (
        <div className="kl-glass mt-2 max-h-[72dvh] overflow-y-auto overscroll-contain rounded-2xl px-3 py-1">
          <LayerPanel {...props} />
        </div>
      )}
    </header>
  )
}
