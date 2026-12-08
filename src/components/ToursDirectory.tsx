import { useMemo, useState } from 'react'
import { JOURNEY_FILTERS, journeyThemes, TOUR_ERA, voyageStops, type JourneyTheme } from '../data/tours/directory'
import { TOURS } from '../data/tours/voyageOfTheWeek'
import { VOYAGES } from '../data/voyages/voyages'

interface Props {
  onLaunchVoyage: (id: string) => void
  onLaunchTour: (id: string) => void
  /** The tour now running, marked in the list. */
  activeTourId?: string | null
}

interface Journey {
  kind: 'tour' | 'voyage'
  id: string
  title: string
  sub: string
  meta: string
  stops: number
  color?: string
  themes: JourneyTheme[]
}

const ALL: Journey[] = [
  ...TOURS.map((t) => ({
    kind: 'tour' as const,
    id: t.id,
    title: t.title,
    sub: t.subtitle,
    meta: `${t.stops.some((st) => st.campaign) ? 'Wartime campaign tour' : 'Guided tour'}${TOUR_ERA[t.id] ? ` · ${TOUR_ERA[t.id]}` : ''}`,
    stops: t.stops.length,
    themes: journeyThemes(t.id),
  })),
  ...VOYAGES.map((v) => ({
    kind: 'voyage' as const,
    id: v.id,
    title: v.name,
    sub: `${v.ship} · ${v.commander}`,
    meta: `${v.routeType === 'overland' ? 'Overland voyage' : 'Voyage'} · ${v.years}`,
    stops: voyageStops(v.id),
    color: v.color,
    themes: journeyThemes(v.id),
  })),
]

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

/** The Tours tab: every Guided Tour and Historic Voyage, searchable and filtered by theme, a tap from starting. */
export function ToursDirectory({ onLaunchVoyage, onLaunchTour, activeTourId }: Props) {
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | JourneyTheme>('all')
  const shown = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean)
    return ALL.filter((j) => (filter === 'all' || j.themes.includes(filter)) && words.every((w) => fold(`${j.title} ${j.sub} ${j.meta}`).includes(w)))
  }, [q, filter])
  const count = (f: 'all' | JourneyTheme) => (f === 'all' ? ALL.length : ALL.filter((j) => j.themes.includes(f)).length)

  return (
    <div className="flex flex-col gap-2.5" data-tours-directory>
      <label className="flex min-h-[44px] items-center gap-2 rounded-full border border-line px-3 focus-within:border-accent">
        <span aria-hidden="true" className="text-faint">
          ⌕
        </span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search tours & voyages"
          aria-label="Search tours and voyages"
          className="min-w-0 flex-1 bg-transparent font-serif text-[0.95rem] text-ink outline-none placeholder:text-faint"
        />
      </label>
      <div role="radiogroup" aria-label="Filter journeys" className="flex flex-wrap gap-1">
        {JOURNEY_FILTERS.map((f) => {
          const on = filter === f.id
          return (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setFilter(f.id)}
              className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full border px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] transition-colors ${
                on ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:text-ink'
              }`}
            >
              {f.label} <span className="text-faint">{count(f.id)}</span>
            </button>
          )
        })}
      </div>
      <p className="sr-only" aria-live="polite">
        {shown.length} journeys
      </p>
      {shown.length === 0 && <p className="px-1 font-serif text-[0.92rem] italic text-muted">No journeys match. Try another word or filter.</p>}
      <ul className="flex flex-col gap-1.5">
        {shown.map((j) => {
          const active = j.kind === 'tour' && activeTourId === j.id
          return (
            <li key={`${j.kind}:${j.id}`} className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2 ${active ? 'border-accent bg-accent-soft' : 'border-hairline'}`}>
              <span className="h-9 w-1 shrink-0 rounded-full" style={{ background: j.color ?? 'var(--kl-accent)' }} aria-hidden="true" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-serif text-[0.94rem] leading-tight text-ink">{j.title}</span>
                <span className="truncate font-mono text-[0.6rem] text-faint">
                  {j.meta} · {j.stops} stops
                </span>
                <span className="truncate font-serif text-[0.78rem] italic text-muted">{j.sub}</span>
              </span>
              <button
                type="button"
                onClick={() => (j.kind === 'tour' ? onLaunchTour(j.id) : onLaunchVoyage(j.id))}
                aria-label={`Start the ${j.kind}: ${j.title}`}
                className="kl-touch kl-focus inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1 rounded-full border border-accent px-3 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-accent hover:bg-accent-soft"
              >
                {active ? 'Restart' : 'Start'} <span aria-hidden="true">→</span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
