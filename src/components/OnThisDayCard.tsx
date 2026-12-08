import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { formatDM } from '../lib/format'
import { MONTH_NAMES, dispatchFor } from '../lib/onThisDay'
import { persistedStore, useStore } from '../lib/persisted'
import type { Selection } from '../state'

/**
 * The "On This Day" Morning Dispatch: wrecks, battles, captures, voyage stops
 * and mysteries that fell on today's date in the atlas (or within two days,
 * when the day itself has fewer than two), each a tap away.
 */

const collapsedStore = persistedStore<boolean>('kl.dispatch.collapsed', false, (v): v is boolean => typeof v === 'boolean')

function offsetText(n: number) {
  if (n === 0) return 'today'
  const a = Math.abs(n)
  return `${a} day${a === 1 ? '' : 's'} ${n < 0 ? 'ago' : 'on'}`
}

interface Props {
  onSail: (s: Selection) => void
  /** floating: the card on the globe; inline: inside Saved Treasures. */
  variant?: 'floating' | 'inline'
  /** Fold to its header (while a reading is open beside it); a tap still unfolds it. */
  autoFold?: boolean
  style?: CSSProperties
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** Today's date, kept current past midnight and across a sleeping tab. */
function useToday(): Date {
  const [today, setToday] = useState(() => new Date())
  useEffect(() => {
    let timer = 0
    const refresh = () => {
      const now = new Date()
      setToday((prev) => (dayKey(prev) === dayKey(now) ? prev : now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1)
      window.clearTimeout(timer)
      timer = window.setTimeout(refresh, midnight.getTime() - now.getTime())
    }
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh()
    }
    refresh()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])
  return today
}

export function OnThisDayCard({ onSail, variant = 'floating', autoFold = false, style }: Props) {
  // The visitor's own calendar day, moved on at midnight and when the tab comes back into view.
  const today = useToday()
  const d = useMemo(() => dispatchFor(today, variant === 'floating' ? 4 : 6), [today, variant])
  const collapsed = useStore(collapsedStore)
  // While folded for a reading, a tap opens it for this time only and leaves the saved choice alone.
  const [peek, setPeek] = useState(false)
  const open = variant === 'inline' || (autoFold ? peek : !collapsed)
  const toggle = () => (autoFold ? setPeek(!peek) : collapsedStore.set(!collapsed))
  const dateText = `${d.day} ${MONTH_NAMES[d.month - 1]}`
  if (!d.events.length) return null

  const shell =
    variant === 'floating'
      ? 'kl-glass kl-dispatch absolute z-10 flex max-h-[min(56vh,460px)] w-[330px] flex-col rounded-2xl'
      : 'kl-crossover kl-dispatch flex flex-col rounded-xl'
  return (
    <section className={shell} style={style} aria-label={`On This Day in maritime history, ${dateText}`} data-dispatch={variant} data-exact={d.exact ? 'true' : 'false'}>
      <div className="flex items-center justify-between gap-2 px-4 pb-1 pt-3">
        <div className="flex min-w-0 flex-col">
          <span className="kl-eyebrow">Morning Dispatch</span>
          <span className="font-display text-[1.2rem] font-semibold leading-tight text-ink">On This Day · {dateText}</span>
        </div>
        {variant === 'floating' && (
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-label={open ? 'Fold the dispatch' : 'Open the dispatch'}
            className="kl-touch kl-focus -mr-2 inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:text-ink"
          >
            <svg viewBox="0 0 20 20" className={`h-4 w-4 transition-transform ${open ? '' : 'rotate-180'}`} aria-hidden="true">
              <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
      {open && (
        <>
          {!d.exact && (
            <p className="px-4 font-serif text-[0.85rem] italic text-muted">Few events fall on the day itself in the atlas, so these are from two days either side.</p>
          )}
          <ol className="flex min-h-0 flex-col gap-1.5 overflow-y-auto overscroll-contain px-3 pb-3 pt-2">
            {d.events.map((e) => (
              <li key={`${e.title}:${e.label}`} className="flex items-center gap-3 rounded-xl border border-hairline px-3 py-2" data-dispatch-item>
                <span className="w-[2.9rem] shrink-0 text-right font-mono text-[0.95rem] font-medium tabular-nums text-accent">{e.yearLabel}</span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="line-clamp-2 break-words font-display text-[1.02rem] font-semibold leading-tight text-ink" title={e.title}>
                    {e.title}
                  </span>
                  <span className="truncate font-mono text-[0.6rem] text-faint">
                    {e.what} · {e.label}
                    {e.offset !== 0 ? ` (${offsetText(e.offset)})` : ''}
                  </span>
                  <span className="sr-only">
                    {formatDM(e.lat, 'lat')} {formatDM(e.lon, 'lon')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onSail(e.selection)}
                  aria-label={`Sail There: ${e.title}`}
                  title="Sail there"
                  className="kl-touch kl-focus inline-flex shrink-0 items-center justify-center rounded-full border border-[#B08A47] text-accent transition-colors hover:bg-accent-soft"
                >
                  {/* A compact sail arrow: the row keeps its room for the title. */}
                  <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden="true">
                    <path d="M4 10h11M11 5.5 15.5 10 11 14.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  )
}
