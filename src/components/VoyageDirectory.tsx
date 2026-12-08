import { useState } from 'react'
import { listedCount, TOUR_ERA, TOUR_GROUPS, VOYAGE_GROUPS, voyageStops } from '../data/tours/directory'
import { tourById } from '../data/tours/voyageOfTheWeek'
import { VOYAGES } from '../data/voyages/voyages'

interface Props {
  onLaunchVoyage: (id: string) => void
  onLaunchTour: (id: string) => void
  /** Which list opens first. */
  initial?: 'voyages' | 'tours'
  /** The tour now running, marked in the list. */
  activeTourId?: string | null
  /** Taller list where there is room (the Explore panel); shorter inside the tour card. */
  maxHeight?: string
}

const launch =
  'kl-touch kl-focus inline-flex shrink-0 items-center justify-center gap-1 rounded-full border border-accent px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent hover:bg-accent-soft'

/** Every historic voyage and guided tour, grouped by region, each a tap from launching. */
export function VoyageDirectory({ onLaunchVoyage, onLaunchTour, initial = 'voyages', activeTourId, maxHeight = 'min(440px, 52vh)' }: Props) {
  const [tab, setTab] = useState<'voyages' | 'tours'>(initial)
  const tabBtn = (id: 'voyages' | 'tours', label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => setTab(id)}
      className={`kl-focus min-h-[44px] flex-1 rounded-full px-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors ${
        tab === id ? 'bg-accent text-on-accent' : 'text-muted hover:bg-accent-soft hover:text-ink'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="flex flex-col gap-2" data-directory>
      <div role="tablist" aria-label="Voyages and tours" className="flex gap-1 rounded-full border border-hairline p-1">
        {tabBtn('voyages', `Voyages · ${listedCount(VOYAGE_GROUPS)}`)}
        {tabBtn('tours', `Guided Tours · ${listedCount(TOUR_GROUPS)}`)}
      </div>
      <div role="tabpanel" aria-label={tab === 'voyages' ? 'Historic voyages' : 'Guided tours'} tabIndex={0} className="kl-focus -mx-1 overflow-y-auto overscroll-contain px-1" style={{ maxHeight }}>
        {(tab === 'voyages' ? VOYAGE_GROUPS : TOUR_GROUPS).map((g) => (
          <section key={g.title} aria-label={g.title} className="pb-1">
            <h4 className="kl-eyebrow sticky top-0 z-[1] bg-[var(--kl-panel-solid)] px-1 pb-1 pt-2 backdrop-blur-sm">{g.title}</h4>
            <ul className="flex flex-col gap-1">
              {g.ids.map((id) => {
                if (tab === 'voyages') {
                  const v = VOYAGES.find((x) => x.id === id)
                  if (!v) return null
                  return (
                    <li key={id} className="flex items-center gap-2.5 rounded-lg border border-hairline px-2.5 py-1.5">
                      <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: v.color }} aria-hidden="true" />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-serif text-[0.92rem] leading-tight text-ink">{v.name}</span>
                        <span className="truncate font-mono text-[0.6rem] text-faint">
                          {v.routeType === 'overland' ? 'Overland · ' : ''}{v.years} · {voyageStops(id)} stops · {v.ship}
                        </span>
                      </span>
                      <button type="button" className={launch} onClick={() => onLaunchVoyage(id)} aria-label={`Start the voyage: ${v.name}`}>
                        Start <span aria-hidden="true">→</span>
                      </button>
                    </li>
                  )
                }
                const t = tourById(id)
                if (!t) return null
                const active = activeTourId === id
                return (
                  <li key={id} className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-1.5 ${active ? 'border-accent bg-accent-soft' : 'border-hairline'}`}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="font-serif text-[0.92rem] leading-tight text-ink">{t.title}</span>
                      <span className="font-mono text-[0.6rem] text-faint">
                        {TOUR_ERA[id]} · {t.stops.length} stops
                      </span>
                      <span className="truncate font-serif text-[0.78rem] italic text-muted">{t.subtitle}</span>
                    </span>
                    <button type="button" className={launch} onClick={() => onLaunchTour(id)} aria-label={`Start the tour: ${t.title}`}>
                      {active ? 'Restart' : 'Start'} <span aria-hidden="true">→</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
