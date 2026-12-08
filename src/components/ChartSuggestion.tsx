import type { HistoricChart } from '../data/maps/historicCharts'
import { CloseIcon, PirateIcon } from './icons'

interface Props {
  charts: (HistoricChart & { displayTitle: string })[]
  onFly: (id: string) => void
  onDismiss: () => void
  compact: boolean
}

/** Shown when the Pirate Era filter turns on: the keeper suggests a period chart. */
export function ChartSuggestion({ charts, onFly, onDismiss, compact }: Props) {
  return (
    // A labelled region, not a live region: a live region would read its buttons aloud as an announcement.
    <aside
      aria-label="Chart suggestion"
      className={`kl-glass absolute z-20 rounded-2xl px-4 py-3 ${
        compact ? 'inset-x-3' : 'left-1/2 w-[440px] -translate-x-1/2'
      }`}
      style={{ bottom: compact ? 'calc(var(--kl-bottom-h, var(--kl-ded-h, 0px)) + 16px)' : 'calc(var(--kl-ded-h, 0px) + 20px)' }}
    >
      <p role="status" className="sr-only">
        The keeper suggests a chart for the pirate coasts.
      </p>
      <div className="flex items-start gap-3">
        <span className="mt-1 text-[#D9B062]">
          <PirateIcon />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div>
            <span className="kl-eyebrow">The keeper suggests a chart</span>
            <p className="font-serif text-[0.95rem] italic text-muted">Lay an old survey over the pirate coasts.</p>
          </div>
          {charts.map((c) => (
            <div key={c.id} className="flex items-center gap-2">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-serif text-[0.95rem] text-ink">{c.displayTitle}</span>
                {c.pirateNote && !compact && <span className="font-serif text-[0.8rem] italic text-faint">{c.pirateNote}</span>}
              </span>
              <button
                type="button"
                onClick={() => onFly(c.id)}
                className="kl-touch kl-focus shrink-0 rounded-full border border-[#D9B062] px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
              >
                Fly to Chart
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss chart suggestion"
          className="kl-touch kl-focus -mr-2 -mt-1 inline-flex items-center justify-center rounded-full text-muted hover:text-ink"
        >
          <CloseIcon />
        </button>
      </div>
    </aside>
  )
}
