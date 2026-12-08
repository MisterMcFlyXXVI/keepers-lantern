import { SHIPWRECKS } from '../../data/wrecks/shipwrecks'
import type { Waypoint } from '../../data/types'
import { VOYAGES } from '../../data/voyages/voyages'
import { isWaypoint } from '../../lib/curves'
import { MediaGallery } from '../MediaGallery'
import { galleryFor } from '../../utils/galleryQueries'
import type { Props } from './helpers'
import { CrossLink, Epigraph, Header, Position } from './parts'

export function VoyageReading({ voyageId, index, onSelect }: { voyageId: string; index: number; onSelect: Props['onSelect'] }) {
  const v = VOYAGES.find((x) => x.id === voyageId)
  if (!v) return null
  const stops = v.route.filter(isWaypoint) as Waypoint[]
  const wp = stops[index]
  const go = (i: number) => onSelect({ kind: 'waypoint', voyageId, index: i })
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`${v.routeType === 'overland' ? 'Overland expedition' : 'Voyage'} · ${v.years}`} title={v.name} lede={v.summary} />
      <p className="-mt-3 font-mono text-[0.72rem] text-faint">
        {v.ship} — {v.commander}
      </p>
      <Epigraph q={v.primaryQuote} />

      <section className="rounded-xl border border-line px-4 py-4" style={{ borderColor: v.color }}>
        <div className="flex items-baseline justify-between gap-3">
          <span className="kl-eyebrow">
            Stop {index + 1} of {stops.length}
          </span>
          <span className="font-mono text-[0.78rem] text-ink">{wp.date}</span>
        </div>
        <h3 className="mt-1 font-display text-[1.6rem] font-semibold leading-tight text-ink">{wp.name}</h3>
        <p className="mt-2 font-serif text-[1.04rem] italic leading-relaxed text-ink/90">{wp.log}</p>
        <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.14em] text-faint">Log précis — paraphrased</p>
        {wp.primaryQuote && (
          <figure className="kl-parchment mt-3 rounded-md px-3.5 py-3">
            <blockquote className="font-serif text-[0.98rem] italic leading-relaxed text-[#3b2a16]">“{wp.primaryQuote.text}”</blockquote>
            <figcaption className="mt-1.5 font-serif text-[0.8rem] text-[#5a4122]">— {wp.primaryQuote.source}</figcaption>
          </figure>
        )}
        {(wp.prevailingWindOrCurrent || wp.navigationMethod || wp.legDistanceNm || wp.routeType === 'overland') && (
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-hairline pt-2.5" aria-label="Seamanship on this leg">
            {wp.routeType === 'overland' && index > 0 && (
              <div className="contents">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Route</dt>
                <dd className="font-serif text-[0.96rem] text-ink">River, lake &amp; portage leg: the line crosses land on purpose</dd>
              </div>
            )}
            {wp.legDistanceNm !== undefined && index > 0 && (
              <div className="contents">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Leg</dt>
                <dd className="font-serif text-[0.96rem] text-ink">
                  {`≈ ${wp.legDistanceNm.toLocaleString()} nm from ${stops[index - 1].name}`}
                  <span className="ml-1 font-mono text-[0.66rem] text-faint">{`(${Math.round(wp.legDistanceNm * 1.852).toLocaleString()} km, along the drawn track)`}</span>
                </dd>
              </div>
            )}
            {wp.prevailingWindOrCurrent && (
              <div className="contents">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Wind &amp; current</dt>
                <dd className="font-serif text-[0.96rem] text-ink">
                  {wp.prevailingWindOrCurrent}
                  <span className="ml-1 font-mono text-[0.66rem] text-faint">(typical for these waters and season)</span>
                </dd>
              </div>
            )}
            {wp.navigationMethod && (
              <div className="contents">
                <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Navigation</dt>
                <dd className="font-serif text-[0.96rem] text-ink">{wp.navigationMethod}</dd>
              </div>
            )}
          </dl>
        )}
        {wp.wreckId && (
          <div className="mt-3">
            <CrossLink eyebrow="The Wreck" label={SHIPWRECKS.find((x) => x.id === wp.wreckId)?.name ?? 'Read the wreck'} onClick={() => onSelect({ kind: 'wreck', id: wp.wreckId! })} />
          </div>
        )}
        <div className="mt-3 flex justify-between gap-2">
          <button
            type="button"
            disabled={index === 0}
            onClick={() => go(index - 1)}
            className="kl-touch kl-focus rounded-full border border-line px-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink disabled:opacity-30"
          >
            ← Previous
          </button>
          <button
            type="button"
            disabled={index === stops.length - 1}
            onClick={() => go(index + 1)}
            className="kl-touch kl-focus rounded-full border border-line px-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-ink disabled:opacity-30"
          >
            Next →
          </button>
        </div>
      </section>

      {v.relatedIds && v.relatedIds.length > 0 && (
        <div className="flex flex-col gap-2">
          {v.relatedIds.map((id) => {
            const w = SHIPWRECKS.find((x) => x.id === id)
            return w ? <CrossLink key={id} eyebrow="The Wreck" label={w.name} onClick={() => onSelect({ kind: 'wreck', id })} /> : null
          })}
        </div>
      )}

      <MediaGallery query={galleryFor({ kind: 'waypoint', voyageId, index })} />

      <Position lat={wp.lat} lon={wp.lon} />

      <section className="border-t border-hairline pt-4">
        <span className="kl-eyebrow">All stops</span>
        <ol className="mt-2 flex flex-col">
          {stops.map((s, i) => (
            <li key={`${s.name}-${i}`}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-current={i === index}
                className={`kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-accent-soft ${i === index ? 'bg-accent-soft' : ''}`}
              >
                <span
                  className="grid h-6 min-w-6 place-items-center rounded-full border px-1 font-mono text-[0.68rem]"
                  style={{ borderColor: v.color, background: i === index ? v.color : 'transparent', color: i === index ? '#0B131E' : undefined }}
                >
                  {i + 1}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-serif text-[0.98rem] text-ink">{s.name}</span>
                  <span className="font-mono text-[0.65rem] text-faint">{s.date}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </article>
  )
}
