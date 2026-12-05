import { useEffect, useRef, useState } from 'react'
import { BASE_MAPS, type BaseMapId } from '../lib/basemaps'
import type { Theme } from '../App'
import { LanternIcon } from './LanternIcon'
import { CloseIcon, LayersIcon, MoonIcon, SunIcon } from './icons'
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
}

function ThemeToggle({ theme, setTheme }: Pick<AtlasControls, 'theme' | 'setTheme'>) {
  const next = theme === 'night' ? 'vellum' : 'night'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className="kl-touch kl-focus inline-flex items-center justify-center gap-2 rounded-full border border-line px-3 text-ink transition-colors hover:bg-accent-soft"
      aria-label={theme === 'night' ? 'Switch to Vellum Chart (day) theme' : 'Switch to Night Watch theme'}
      title={theme === 'night' ? 'Vellum Chart' : 'Night Watch'}
    >
      <span className="text-accent">{theme === 'night' ? <MoonIcon /> : <SunIcon />}</span>
      <span className="hidden whitespace-nowrap font-mono text-[0.62rem] uppercase tracking-[0.14em] xl:inline">
        {theme === 'night' ? 'Night Watch' : 'Vellum Chart'}
      </span>
    </button>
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
            <span className={`font-serif text-[0.9rem] leading-tight ${active ? 'text-accent' : 'text-ink'}`}>
              {option.label}
            </span>
            <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">{option.caption}</span>
          </button>
        )
      })}
    </div>
  )
}

function LayerPanel(props: AtlasControls) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <div className="kl-eyebrow mb-2 px-1">Base chart</div>
        <BaseMapPicker baseMap={props.baseMap} setBaseMap={props.setBaseMap} />
      </div>
      <div className="h-px bg-hairline" />
      <div className="flex flex-col">
        <div className="kl-eyebrow mb-1 px-1">Overlays</div>
        <Toggle
          label="Solar terminator"
          hint="Live day · night · twilight"
          checked={props.terminator}
          onChange={props.setTerminator}
        />
        <Toggle
          label="Nautical seamarks"
          hint="OpenSeaMap · visible from zoom 5"
          checked={props.seamarks}
          onChange={props.setSeamarks}
        />
      </div>
    </div>
  )
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <LanternIcon size={compact ? 26 : 32} />
      <div className="flex flex-col leading-none">
        <h1
          className={`whitespace-nowrap font-display font-bold tracking-[0.01em] text-ink ${compact ? 'text-[1.3rem]' : 'text-[1.65rem]'}`}
        >
          Keeper’s Lantern
        </h1>
        {!compact && (
          <p className="mt-1 whitespace-nowrap font-serif text-[0.78rem] italic text-muted">
            A Maritime, Celestial &amp; Historical Atlas
          </p>
        )}
      </div>
    </div>
  )
}

/** Desktop: floating translucent bar anchored top-left. */
export function DesktopControlBar(props: AtlasControls) {
  const [open, setOpen] = useState(false)
  return (
    <header className="kl-safe-top kl-safe-left absolute z-20 w-[440px] max-w-[calc(100vw-24px)] xl:w-[500px]">
      <div className="kl-glass rounded-2xl">
        <div className="flex items-center justify-between gap-3 py-2.5 pl-4 pr-2.5">
          <Brand />
          <div className="flex items-center gap-1.5">
            <ThemeToggle theme={props.theme} setTheme={props.setTheme} />
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="kl-layer-panel"
              aria-label="Charts and overlays"
              title="Charts and overlays"
              className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full border transition-colors ${
                open ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
              }`}
            >
              <LayersIcon />
            </button>
          </div>
        </div>
        {open && (
          <div id="kl-layer-panel" className="border-t border-hairline px-3 pb-3 pt-3">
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
      <div className="kl-glass flex items-center justify-between gap-2 rounded-full py-1 pl-3.5 pr-1">
        <Brand compact />
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => props.setTheme(props.theme === 'night' ? 'vellum' : 'night')}
            aria-label={props.theme === 'night' ? 'Switch to Vellum Chart (day) theme' : 'Switch to Night Watch theme'}
            className="kl-touch kl-focus inline-flex items-center justify-center rounded-full text-accent"
          >
            {props.theme === 'night' ? <MoonIcon /> : <SunIcon />}
          </button>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label="Charts and overlays"
            className={`kl-touch kl-focus inline-flex items-center justify-center rounded-full ${
              open ? 'bg-accent-soft text-accent' : 'text-ink'
            }`}
          >
            {open ? <CloseIcon /> : <LayersIcon />}
          </button>
        </div>
      </div>
      {open && (
        <div className="kl-glass mt-2 rounded-2xl p-3">
          <LayerPanel {...props} />
        </div>
      )}
    </header>
  )
}
