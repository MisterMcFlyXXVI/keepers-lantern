import { useEffect, useRef, type CSSProperties } from 'react'
import { bordersOn, bordersPlaying, bordersStatus, currentSnapshot, scrubberHidden, scrubberPulse, setBordersYear, STEPS, togglePlayHistory } from '../lib/historicBorders'
import { ERA_ANCIENT_SHARE, ERA_MAX, ERA_POSITIONS, eraFraction, eraOn, eraPositionToYear, eraYear, formatEraYear, yearToEraPosition } from '../lib/historicEra'
import { useStore } from '../lib/persisted'
import { activeCampaign } from '../lib/wartime'

/**
 * The Historic Year Scrubber: the year control for Historic Borders & Empires.
 *
 * It appears in two places that share one year (the Era Slider's):
 * - a floating bar at the bottom of the globe, shown whenever the borders are
 *   switched on, with a Hide Bar / Show Year Slider minimise toggle;
 * - an inline card under the Borders switch in Explore & Layers › Time & Maps.
 *
 * Moving the year turns the Era Slider on, so the borders follow it at once.
 */

const BRASS = '#C8A252'

/** The 1-tap benchmark years: the key imperial maps and turning points. */
const BENCHMARKS: { label: string; year: number }[] = [
  { label: '1500', year: 1500 },
  { label: '1600', year: 1600 },
  { label: '1715', year: 1715 },
  { label: '1763', year: 1763 },
  { label: '1783', year: 1783 },
  { label: '1815', year: 1815 },
  { label: '1880', year: 1880 },
  { label: '1914', year: 1914 },
  { label: '1945', year: 1945 },
  { label: '1960', year: 1960 },
  { label: 'Today', year: ERA_MAX },
]

const setYear = (y: number) => setBordersYear(y)

/** ▶ Play History / ❚❚ Pause: steps through every border map, one every 2.5 s. */
function PlayButton({ compact }: { compact: boolean }) {
  const playing = useStore(bordersPlaying)
  return (
    <button
      type="button"
      onClick={togglePlayHistory}
      aria-pressed={playing}
      aria-label={playing ? 'Pause the history timelapse' : 'Play through history: step through every border map'}
      className={`kl-focus inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border px-3 font-mono text-[0.6rem] uppercase tracking-[0.1em] ${
        playing ? 'border-accent bg-accent-soft text-ink' : 'text-ink hover:bg-accent-soft'
      }`}
      style={playing ? undefined : { borderColor: `${BRASS}99`, color: BRASS }}
      data-play-history
    >
      {playing ? '❚❚' : '▶'}
      <span className={compact ? 'hidden min-[420px]:inline' : ''}>{playing ? ' Pause' : ' Play History'}</span>
    </button>
  )
}

/** The shared controls: the drawn snapshot, ◀ / ▶ era steps, the slider and the benchmark chips. */
export function YearScrubber({ variant }: { variant: 'floating' | 'inline' }) {
  const on = useStore(eraOn)
  const stored = useStore(eraYear)
  const status = useStore(bordersStatus)
  const year = on ? stored : ERA_MAX
  const snap = currentSnapshot(on, stored)
  const snapYear = snap.id === 'modern' ? 'Today' : String(snap.id)
  const prev = [...STEPS].reverse().find((s) => s < year)
  const next = STEPS.find((s) => s > year)
  const pct = eraFraction(year) * 100
  const step = 'kl-focus inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border px-2.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] disabled:opacity-35'
  const floating = variant === 'floating'
  return (
    <div className="flex min-w-0 flex-col gap-1.5" data-year-scrubber={variant}>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          className={`${step} border-line text-ink hover:bg-accent-soft`}
          disabled={prev === undefined}
          onClick={() => prev !== undefined && setYear(prev)}
          aria-label={prev !== undefined ? `Previous era: ${formatEraYear(prev)}` : 'No earlier border map'}
        >
          ◀<span className={floating ? 'hidden min-[420px]:inline' : ''}> Prev Era</span>
        </button>
        <div className="flex min-w-0 flex-1 flex-col items-center text-center" aria-live="polite">
          <span className="max-w-full truncate font-display text-[1.02rem] font-semibold leading-tight" style={{ color: BRASS }}>
            {snapYear} · {snap.era}
          </span>
          <span className="max-w-full truncate font-mono text-[0.58rem] uppercase tracking-[0.1em] text-faint">
            {status === 'loading' ? 'Loading borders…' : status === 'offline' ? 'Borders offline' : status === 'unavailable' ? 'Map unavailable' : `Year ${formatEraYear(year)}`}
            {on && year < 1500 ? ' · earliest borders: 1500' : ''}
          </span>
        </div>
        <button
          type="button"
          className={`${step} border-line text-ink hover:bg-accent-soft`}
          disabled={next === undefined}
          onClick={() => next !== undefined && setYear(next)}
          aria-label={next !== undefined ? `Next era: ${next === ERA_MAX ? 'today' : formatEraYear(next)}` : 'No later border map'}
        >
          <span className={floating ? 'hidden min-[420px]:inline' : ''}>Next Era </span>▶
        </button>
      </div>
      <div className="relative px-0.5">
        <input
          type="range"
          min={0}
          max={ERA_POSITIONS}
          step={1}
          value={yearToEraPosition(year)}
          onChange={(e) => setYear(eraPositionToYear(Number(e.target.value)))}
          aria-label="Historic year for the borders"
          aria-valuetext={`${formatEraYear(year)}, borders of ${snapYear}`}
          className="kl-range w-full"
          style={{ '--kl-fill': `${pct}%`, height: 36 } as CSSProperties}
          data-scrubber-range
        />
        <div className="pointer-events-none relative -mt-1 h-3 font-mono text-[0.52rem] uppercase tracking-[0.08em] text-faint" aria-hidden="true">
          <span className="absolute left-0">Antiquity</span>
          <span className="absolute -translate-x-1/2" style={{ left: `${ERA_ANCIENT_SHARE * 100}%` }}>
            1500
          </span>
          <span className="absolute right-0">Present</span>
        </div>
      </div>
      <div role="group" aria-label="Jump to a border map" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] min-[520px]:flex-wrap">
        <PlayButton compact={floating} />
        {BENCHMARKS.map((b) => {
          const active = b.year === ERA_MAX ? snap.id === 'modern' : on && snap.id === b.year
          return (
            <button
              key={b.label}
              type="button"
              aria-pressed={active}
              onClick={() => setYear(b.year)}
              className={`kl-focus min-h-[44px] shrink-0 rounded-full border px-2.5 font-mono text-[0.6rem] tabular-nums tracking-[0.06em] ${
                active ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:text-ink'
              }`}
            >
              {b.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

/** The inline card under the Borders switch in Explore & Layers. */
export function InlineYearScrubber() {
  const on = useStore(bordersOn)
  if (!on) return null
  return (
    <div className="mx-1 mb-2 rounded-xl border px-2.5 py-2.5" style={{ borderColor: `${BRASS}66` }} data-inline-year-scrubber>
      <p className="mb-1.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-faint">Change the borders’ year · tap a year or drag</p>
      <YearScrubber variant="inline" />
    </div>
  )
}

/**
 * The floating bar at the bottom of the globe. Above the mobile reading drawer
 * (--kl-bottom-h) and the safe area; centred in the map beside the desktop drawer.
 */
export function HistoricYearScrubberBar({ isDesktop, drawerOpen }: { isDesktop: boolean; drawerOpen: boolean }) {
  const on = useStore(bordersOn)
  const hidden = useStore(scrubberHidden)
  const pulse = useStore(scrubberPulse)
  const campaign = useStore(activeCampaign)
  const ref = useRef<HTMLDivElement>(null)

  // Switching the borders on always brings the bar back.
  const wasOn = useRef(on)
  useEffect(() => {
    if (on && !wasOn.current) scrubberHidden.set(false)
    wasOn.current = on
  }, [on])

  // The badge asks for attention: glow, and put the slider under the finger.
  useEffect(() => {
    const el = ref.current
    if (!pulse || !el) return
    el.style.boxShadow = `0 0 0 2px ${BRASS}, 0 8px 24px rgba(0, 0, 0, 0.45)`
    el.querySelector<HTMLInputElement>('[data-scrubber-range]')?.focus({ preventScroll: true })
    const t = window.setTimeout(() => (el.style.boxShadow = ''), 1400)
    return () => window.clearTimeout(t)
  }, [pulse, hidden])

  // A wartime campaign has the bar's place: its Campaign Phase Scrubber stands there instead.
  if (!on || campaign) return null
  const style: CSSProperties = isDesktop
    ? { left: drawerOpen ? 'calc((100vw - 468px) / 2)' : '50%', bottom: 'calc(var(--kl-ded-h, 0px) + 24px)', transform: 'translateX(-50%)', width: 'min(600px, calc(100vw - 520px))', minWidth: 420 }
    : { left: 12, right: 12, bottom: 'calc(var(--kl-bottom-h, calc(var(--kl-ded-h, 0px) + env(safe-area-inset-bottom, 0px))) + 64px)' }

  if (hidden)
    return (
      <button
        type="button"
        onClick={() => scrubberHidden.set(false)}
        className="kl-glass kl-focus fixed z-[24] min-h-[44px] rounded-full px-3.5 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-ink"
        style={{ ...style, left: isDesktop ? style.left : '50%', right: undefined, transform: 'translateX(-50%)', width: 'auto', minWidth: 0, borderColor: `${BRASS}99` }}
        data-scrubber-show
      >
        <span style={{ color: BRASS }}>⚑</span> Show Year Slider
      </button>
    )

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Historic Year Scrubber"
      className={`kl-glass fixed z-[24] flex flex-col gap-1 rounded-2xl px-3 pb-2 pt-1.5 transition-shadow`}
      style={{ ...style, borderColor: `${BRASS}99` }}
      data-year-scrubber-bar
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-faint">⚑ Historic Borders · Year</span>
        <button
          type="button"
          onClick={() => scrubberHidden.set(true)}
          className="kl-focus min-h-[44px] rounded-full px-2 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-muted hover:text-ink"
          aria-label="Hide the year slider bar"
        >
          Hide Bar ▾
        </button>
      </div>
      <YearScrubber variant="floating" />
    </div>
  )
}
