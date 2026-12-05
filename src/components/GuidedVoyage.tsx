import { useEffect, useState } from 'react'
import type { Tour } from '../data/voyageOfTheWeek'
import { CloseIcon, CompassIcon } from './icons'

interface Props {
  tour: Tour
  index: number
  onGo: (index: number) => void
  onClose: () => void
  compact?: boolean
}

const step =
  'kl-touch kl-focus inline-flex items-center justify-center rounded-full border border-line px-3 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink transition-colors hover:bg-accent-soft disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent'

/** The narrated "Voyage of the Week": one chapter at a time, with Previous and Next. */
export function GuidedVoyage({ tour, index, onGo, onClose, compact }: Props) {
  const stop = tour.stops[index]
  const last = index === tour.stops.length - 1
  const [expandedAt, setExpandedAt] = useState<number | null>(null)
  const expanded = expandedAt === index

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea, [contenteditable="true"]')) return
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && e.altKey) onGo(Math.min(index + 1, tour.stops.length - 1))
      else if (e.key === 'ArrowLeft' && e.altKey) onGo(Math.max(index - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, onClose, onGo, tour.stops.length])

  return (
    <aside
      aria-label={`Guided voyage: ${tour.title}`}
      className={`kl-glass flex flex-col gap-2.5 rounded-2xl ${compact ? 'mt-2 px-4 py-3' : 'absolute bottom-[max(20px,env(safe-area-inset-bottom))] left-5 z-20 w-[400px] px-5 py-4'}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="shrink-0 text-accent">
            <CompassIcon />
          </span>
          <div className="flex min-w-0 flex-col leading-tight">
            <span className="kl-eyebrow truncate">
              Voyage of the Week · {tour.title}
            </span>
            <h2 aria-live="polite" className="font-display text-[1.15rem] font-bold text-ink">
              <span className="mr-2 font-mono text-[0.8rem] font-normal text-accent">{stop.chapter}.</span>
              {stop.title}
            </h2>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="End the guided voyage"
          className="kl-touch kl-focus -mr-2 -mt-1 inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:bg-accent-soft hover:text-ink"
        >
          <CloseIcon />
        </button>
      </div>

      <p
        className={`font-serif leading-relaxed text-ink/90 ${compact ? 'text-[0.92rem]' : 'text-[1rem]'} ${compact && !expanded ? 'line-clamp-3' : ''}`}
      >
        {stop.narration}
      </p>
      {compact && !expanded && (
        <button
          type="button"
          onClick={() => setExpandedAt(index)}
          className="kl-focus -mt-1 self-start font-mono text-[0.62rem] uppercase tracking-[0.12em] text-accent"
        >
          Read the whole chapter
        </button>
      )}

      <div className="flex items-center justify-between gap-2">
        <button type="button" className={step} disabled={index === 0} onClick={() => onGo(index - 1)}>
          ← Previous
        </button>
        <span className="flex items-center gap-1.5" aria-label={`Chapter ${index + 1} of ${tour.stops.length}`}>
          {tour.stops.map((s, i) => (
            <button
              key={s.chapter}
              type="button"
              onClick={() => onGo(i)}
              aria-label={`Chapter ${s.chapter}: ${s.title}`}
              aria-current={i === index ? 'step' : undefined}
              className={`kl-focus h-2 rounded-full transition-all ${i === index ? 'w-5 bg-accent' : 'w-2 bg-line hover:bg-muted'}`}
            />
          ))}
        </span>
        {last ? (
          <button type="button" className={step} onClick={onClose}>
            Make port
          </button>
        ) : (
          <button type="button" className={`${step} border-accent text-accent`} onClick={() => onGo(index + 1)}>
            Next →
          </button>
        )}
      </div>
    </aside>
  )
}
