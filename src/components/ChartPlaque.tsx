import type { CSSProperties } from 'react'
import { persistedStore, useStore } from '../lib/persisted'
import { ALLMAPS_COAST_NOTE, CHART_COLLECTIONS, USGS_COAST_NOTE, type ChartEntry } from '../data/maps/historicCharts'

export type ChartMode = 'fade' | 'spyglass' | 'split'

const MODE_LABEL: Record<ChartMode, string> = { fade: 'Fade', spyglass: 'Spyglass', split: 'Split Curtain' }

interface Props {
  chart: ChartEntry
  mode: ChartMode
  compact: boolean
  onClose: () => void
  style?: CSSProperties
}

/**
 * The Cartographer's Plaque: a small brass-framed card naming the chart on the
 * globe: its title, date, archive, and a note on how its coastline differs from
 * today's. On phones it starts folded to one line; tap it for the note. The fold
 * choice is kept when the chart changes.
 */
/** The reader's fold choice, kept across charts and visits; null until they first fold or unfold it. */
const foldStore = persistedStore<boolean | null>('kl.plaque.open', null, (v): v is boolean | null => v === null || typeof v === 'boolean')

export function ChartPlaque({ chart, mode, compact, onClose, style }: Props) {
  const saved = useStore(foldStore)
  const open = saved ?? !compact
  const setOpen = (fn: (o: boolean) => boolean) => foldStore.set(fn(open))
  const collection = CHART_COLLECTIONS.find((c) => c.id === chart.region)
  const note = chart.coastNote ?? (chart.source === 'usgs' ? USGS_COAST_NOTE : ALLMAPS_COAST_NOTE)
  const meta = [chart.year, chart.archive].filter(Boolean).join(' · ')
  return (
    <aside aria-label={`Cartographer’s Plaque: ${chart.displayTitle}`} data-plaque className="kl-plaque kl-glass absolute z-[12] flex flex-col gap-1 rounded-xl px-3.5 py-2.5" style={style}>
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="kl-focus flex min-w-0 flex-1 flex-col gap-0.5 rounded-md text-left"
        >
          <span className="kl-eyebrow truncate">
            Cartographer’s Plaque · {MODE_LABEL[mode]}
            {collection ? ` · ${collection.title}` : ''}
          </span>
          <span className={`font-display text-[1.05rem] font-semibold leading-tight text-ink ${open ? '' : 'truncate'}`}>{chart.displayTitle}</span>
          {meta && <span className="truncate font-mono text-[0.62rem] text-muted">{meta}</span>}
        </button>
        <button
          type="button"
          onClick={onClose}
          aria-label="Put the chart away"
          className="kl-touch kl-focus -mr-1.5 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full text-[1.1rem] text-muted hover:text-ink"
        >
          ×
        </button>
      </div>
      {open && <p className="font-serif text-[0.86rem] italic leading-snug text-muted">{note}</p>}
      {open && collection && <p className="font-serif text-[0.82rem] leading-snug text-ink/80" data-then-now>{collection.thenNow}</p>}
    </aside>
  )
}
