import { InstallAppButton } from './InstallAppGuide'
import { moonArcOn, nightSkyOn } from '../lib/skyOverlays'
import { useCallback, useEffect, useRef, useState } from 'react'
import { BASE_MAPS } from '../lib/basemaps'
import { dismissWelcome } from '../lib/welcome'
import { LanternIcon } from './LanternIcon'
import { CloseIcon, CompassDieIcon, CompassIcon, DividersIcon, LayersIcon, MoonIcon, PirateIcon, SearchIcon, SunIcon } from './icons'
import { useStore } from '../lib/persisted'
import { timeZonesOn } from '../lib/sunlight'
import { currentsOn } from '../lib/currents'
import { sstOverlay } from '../lib/scienceOverlays'
import { eraOn } from '../lib/historicEra'
import { bordersOn } from '../lib/historicBorders'
import { dividers, toggleDividers } from '../lib/dividers'
import { TreasuresButton } from './ReaderTools'
import { GlobalSearch } from './GlobalSearch'
import { useModal } from '../lib/useModal'
import { indigenousOn } from '../utils/indigenousNations'
import type { AtlasControls } from './explore/types'
export type { AtlasControls } from './explore/types'
import { ImageryPicker } from './explore/timeTab'
import { EraPills } from './explore/atlasTab'
import { Presets } from './explore/presets'
import { activeLayerCount } from './explore/layerState'
import { ExploreTabBar, ExploreTabPanel } from './explore/tabs'
import { LayerFinder, LayerResults } from './explore/layerFinder'
import { layerQuery } from './explore/layerState'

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
  const finding = useStore(layerQuery).trim().length > 0
  const { onPanelOpen } = props
  useEffect(() => onPanelOpen?.(open !== 'none'), [open, onPanelOpen])
  const toggle = (panel: OpenPanel) => {
    dismissWelcome() // the visitor has set out; the welcome note would sit under the panel
    setOpen((o) => (o === panel ? 'none' : panel))
  }
  const openSearch = useCallback(() => setOpen('search'), [])
  useSlashToSearch(openSearch)
  // The Explore panel hangs below the whole header (bar, era pills, notice): it is told where that ends.
  const headerRef = useRef<HTMLElement>(null)
  const [headerBottom, setHeaderBottom] = useState(96)
  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const measure = () => setHeaderBottom(Math.round(el.getBoundingClientRect().bottom))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  return (
    <header ref={headerRef} className="kl-safe-top kl-safe-left absolute z-20 w-[620px] max-w-[calc(100vw-24px)] xl:w-[912px] 2xl:w-[1080px]">
      <div
        className="kl-glass flex flex-col rounded-2xl"
        style={{ maxHeight: `calc(100dvh - ${24 + (props.pirateMode ? 92 : 0) + (props.notice ? 60 : 0)}px)` }}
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
      </div>
      {props.pirateMode && <EraPills era={props.pirateEra} setEra={props.setPirateEra} />}
      {props.notice}
      {open === 'overlays' && (
        <div
          id="kl-layer-panel"
          role="region"
          aria-label="Explore & Layers"
          className="kl-glass kl-side-panel absolute right-0 top-full mt-2 w-[460px] max-w-full overflow-y-auto overscroll-contain rounded-2xl px-3 pb-2 pt-1"
          style={{ maxHeight: `calc(100dvh - ${headerBottom + 20}px - var(--kl-ded-h, 0px))` }}
        >
          {/* Below 1280px the theme switch lives here rather than in the bar. */}
          <div className="xl:hidden">
            <QuickRow p={props} theme onDone={() => setOpen('none')} />
          </div>
          <div className="pb-1 pt-2.5">
            <div className="kl-eyebrow mb-1.5 px-1">Quick Presets</div>
            <Presets p={props} />
          </div>
          <div className="sticky top-0 z-10 -mx-3 bg-[var(--kl-panel-solid)] px-3 pb-1 pt-1">
            <LayerFinder />
            {!finding && <ExploreTabBar p={props} />}
          </div>
          {finding ? (
            <LayerResults p={props} />
          ) : (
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
          )}
          <InstallAppButton />
        </div>
      )}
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
  const finding = useStore(layerQuery).trim().length > 0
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
              <LayerFinder />
              {!finding && <ExploreTabBar p={props} />}
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4" style={{ paddingBottom: 'calc(20px + env(safe-area-inset-bottom, 0px))' }}>
            {!finding && <QuickRow p={props} voyage measure theme onDone={close} />}
            {finding ? (
              <LayerResults p={props} />
            ) : (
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
            )}
            <InstallAppButton />
          </div>
        </div>
      )}
      {props.pirateMode && open !== 'overlays' && <EraPills era={props.pirateEra} setEra={props.setPirateEra} />}
      {props.notice}
    </header>
  )
}
