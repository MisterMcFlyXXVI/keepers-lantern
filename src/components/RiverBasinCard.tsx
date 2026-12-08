import { RIVER_COLOR, RIVER_STOPS, riverOf } from '../data/places/riverSystems'
import type { Selection } from '../state'

/**
 * River Basin & Navigation Profile: the basin metadata of a great river
 * (length, source region, mouth, historic vessels, notable hazard), shown in the
 * reading of each of its delta and port waypoints, with the river's other
 * waypoints from the sea upstream.
 */
export function RiverBasinCard({ stopId, onSelect }: { stopId: string; onSelect: (s: Selection) => void }) {
  const river = riverOf(stopId)
  const stop = RIVER_STOPS.find((s) => s.id === stopId)
  if (!river || !stop) return null
  const rows: [string, string][] = [
    ['Source region', river.sourceRegion],
    ['Mouth & sea', river.mouthSea],
    ['Countries', river.countries],
    ['Notable hazard', river.notableHazard],
  ]
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-hairline px-3.5 py-3.5" data-river-basin={river.id}>
      <div className="flex flex-col gap-1">
        <span className="kl-eyebrow flex items-center gap-2">
          <span aria-hidden="true" className="inline-block w-6 border-t-[3px]" style={{ borderColor: RIVER_COLOR }} />
          River Basin &amp; Navigation Profile
        </span>
        <h3 className="font-display text-[1.35rem] font-semibold leading-tight text-ink">{river.name}</h3>
        <p className="font-serif text-[0.98rem] leading-snug text-ink/90">{river.summary}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
          <span className="kl-eyebrow">Length</span>
          <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">≈ {river.lengthKm.toLocaleString('en-GB')} km</span>
          <span className="font-mono text-[0.7rem] tabular-nums text-faint">≈ {Math.round(river.lengthKm * 0.621371).toLocaleString('en-GB')} mi</span>
        </div>
        <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
          <span className="kl-eyebrow">This stop</span>
          <span className="font-serif text-[0.98rem] leading-snug text-ink">{stop.role}</span>
        </div>
      </div>
      {river.lengthNote && <p className="font-mono text-[0.64rem] leading-relaxed text-faint">{river.lengthNote}</p>}
      <dl className="flex flex-col divide-y divide-hairline rounded-lg border border-hairline">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 px-3 py-2.5">
            <dt className="kl-eyebrow">{k}</dt>
            <dd className="font-serif text-[0.98rem] leading-snug text-ink">{v}</dd>
          </div>
        ))}
        <div className="flex flex-col gap-1 px-3 py-2.5">
          <dt className="kl-eyebrow">Historic vessels</dt>
          <dd>
            <ul className="flex flex-col gap-1 font-serif text-[0.98rem] leading-snug text-ink">
              {river.historicVessels.map((v) => (
                <li key={v} className="flex gap-2">
                  <span aria-hidden="true" style={{ color: RIVER_COLOR }}>
                    ~
                  </span>
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
      <div className="flex flex-col gap-1.5">
        <span className="kl-eyebrow">Along the river, from the sea</span>
        <ol className="flex flex-col gap-1">
          {river.stops.map((id) => {
            const s = RIVER_STOPS.find((x) => x.id === id)
            if (!s) return null
            const here = id === stopId
            return (
              <li key={id}>
                <button
                  type="button"
                  disabled={here}
                  aria-current={here}
                  onClick={() => onSelect({ kind: 'maritime', id })}
                  className={`kl-focus flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border px-3 py-1.5 text-left ${here ? 'border-hairline bg-accent-soft' : 'border-line hover:bg-accent-soft'}`}
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-serif text-[0.98rem] text-ink">{s.name}</span>
                    <span className="font-mono text-[0.62rem] uppercase tracking-[0.1em] text-faint">
                      {s.role} · {s.date}
                    </span>
                  </span>
                  {!here && <span aria-hidden="true" className="text-muted">›</span>}
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
