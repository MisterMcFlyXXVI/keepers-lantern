import { useMemo, useState, type ReactNode } from 'react'
import type { MaritimePoi } from '../data/places/maritimeLandmarks'
import { MYTH_TRADITION_LABEL, voyagesThrough } from '../data/places/maritimeMyths'
import { useConditions } from '../hooks/useConditions'
import { compassPoint, formatAzimuth } from '../lib/format'
import { readSky, tonight } from '../lib/sky'
import type { Selection } from '../state'
import { classifyClouds } from '../utils/cloudClassifier'
import { findCrossovers, type Crossover } from '../utils/crossovers'
import { MediaGallery } from './MediaGallery'

/**
 * The reading of a myth or sea legend, in two halves: the story as its sources
 * tell it, with classical art from Wikimedia Commons, and the Mariner's Reality,
 * the sea, volcano or sky that set the story here, read beside the live weather,
 * tonight's stars and the nearest light and wreck in the atlas.
 *
 * Loaded on first use (hooks/useModule), so the main bundle stays small.
 */

interface Props {
  m: MaritimePoi
  onSelect: (s: Selection) => void
}

/** Wikipedia titles use a straight apostrophe. */
const straight = (t: string) => t.replace(/[‘’]/g, "'")

function Half({ numeral, title, kicker, children, id }: { numeral: string; title: string; kicker: string; children: ReactNode; id: string }) {
  return (
    <section className="flex flex-col gap-4 border-t border-hairline pt-5" aria-labelledby={id} data-myth-half={numeral}>
      <div className="flex flex-col gap-1">
        <span className="kl-eyebrow">{kicker}</span>
        <div className="flex items-baseline gap-3">
          <span className="font-display text-[1.05rem] font-semibold text-accent">{numeral}</span>
          <h3 id={id} className="font-display text-[1.45rem] font-semibold leading-tight text-ink">
            {title}
          </h3>
        </div>
      </div>
      {children}
    </section>
  )
}

const Paras = ({ text }: { text: string }) => (
  <div className="flex flex-col gap-3 font-serif text-[1.04rem] leading-relaxed text-ink/90">
    {text.split(/\n\n+/).map((p, i) => (
      <p key={i}>{p}</p>
    ))}
  </div>
)

export function MythReadingCard({ m, onSelect }: Props) {
  const lore = m.myth!
  const artQuery = useMemo(() => ({ key: `myth-art:${m.id}`, wikiTitle: straight(lore.art.wiki), search: lore.art.search, context: lore.art.context, max: 4 }), [m.id, lore.art])
  const placeQuery = useMemo(() => ({ key: `myth-place:${m.id}`, wikiTitle: straight(m.wiki), search: m.place.split(/[,(]/)[0].trim(), max: 2 }), [m.id, m.wiki, m.place])
  return (
    <div className="flex flex-col gap-6" data-myth-card={m.id} data-tradition={lore.tradition}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="kl-myth-badge rounded-full border px-3 py-1 font-mono text-[0.6rem] uppercase tracking-[0.14em]" data-myth-badge>
          {MYTH_TRADITION_LABEL[lore.tradition]}
        </span>
        <span className="font-mono text-[0.68rem] text-faint">
          {m.dateWhat}: {m.date}
        </span>
      </div>

      <Half numeral="I." title="The Myth & Classical Lore" kicker="As the sources tell it" id={`myth-lore-${m.id}`}>
        <Paras text={m.story} />
        <figure className="kl-myth-source rounded-xl border px-4 py-3" data-myth-source>
          <span className="kl-eyebrow">Primary source</span>
          <p className="mt-1 font-display text-[1.15rem] italic leading-snug text-ink">{lore.source}</p>
          {lore.sourceNote && <figcaption className="mt-1 font-serif text-[0.92rem] leading-snug text-muted">{lore.sourceNote}</figcaption>}
        </figure>
        <dl className="flex flex-col divide-y divide-hairline rounded-lg border border-hairline">
          {m.facts.map((f) => (
            <div key={f.label} className="flex flex-col gap-0.5 px-3 py-2.5">
              <dt className="kl-eyebrow">{f.label}</dt>
              <dd className="font-serif text-[1rem] leading-snug text-ink">{f.value}</dd>
            </div>
          ))}
        </dl>
        <MediaGallery query={artQuery} title="Classical Art & Engravings" />
        <MythicVoyagePanel id={m.id} onSelect={onSelect} />
      </Half>

      <Half numeral="II." title={lore.realityTitle ?? 'The Mariner’s Reality'} kicker={lore.realityKicker ?? 'Why sailors set the story here'} id={`myth-reality-${m.id}`}>
        <Paras text={lore.reality} />
        <LiveWaters lat={m.lat} lon={m.lon} />
        <NearestInAtlas m={m} onSelect={onSelect} />
        <MediaGallery query={placeQuery} title="The Place Today" />
      </Half>
    </div>
  )
}

/** Where this myth sits on a mythic voyage, with the way to the stops before and after. */
function MythicVoyagePanel({ id, onSelect }: { id: string; onSelect: Props['onSelect'] }) {
  const on = voyagesThrough(id)
  const [openId, setOpenId] = useState<string | null>(null)
  if (!on.length) return null
  return (
    <>
      {on.map(({ voyage: v, index }) => {
        const stops = v.stops
        const prev = stops.slice(0, index).reverse().find((s) => s.mythId)
        const next = stops.slice(index + 1).find((s) => s.mythId)
        const open = openId === v.id
        return (
          <section key={v.id} className="kl-myth-voyage rounded-xl border px-4 py-3.5" data-mythic-voyage={v.id}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="kl-eyebrow flex items-center gap-2">
                <span aria-hidden="true" className="inline-block w-6 border-t-2 border-dashed" style={{ borderColor: '#E2BE78' }} />
                Mythic voyage
              </span>
              <span className="font-mono text-[0.68rem] text-faint" data-stop>
                Stop {index + 1} of {stops.length}
              </span>
            </div>
            <h4 className="mt-1 font-display text-[1.2rem] font-semibold leading-tight text-ink">{v.name}</h4>
            <p className="mt-1 font-serif text-[0.98rem] italic leading-snug text-ink/90">{stops[index].note}</p>
            <div className="mt-3 flex flex-wrap justify-between gap-2">
              <button
                type="button"
                disabled={!prev}
                onClick={() => prev && onSelect({ kind: 'maritime', id: prev.mythId! })}
                className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-30"
              >
                ‹ {prev ? prev.name : 'Start'}
              </button>
              <button
                type="button"
                disabled={!next}
                onClick={() => next && onSelect({ kind: 'maritime', id: next.mythId! })}
                className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-30"
              >
                {next ? next.name : 'End'} ›
              </button>
            </div>
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpenId(open ? null : v.id)}
              className="kl-focus mt-2 flex min-h-[44px] items-center gap-1.5 rounded-lg font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:text-ink"
            >
              {open ? 'Hide' : 'Show'} all {stops.length} stops
            </button>
            {open && (
              <>
                <p className="mb-2 font-serif text-[0.9rem] leading-snug text-muted">{v.summary}</p>
                <ol className="flex flex-col gap-1" data-voyage-stops>
                  {stops.map((s, i) => (
                    <li key={s.name} className="flex items-start gap-2.5">
                      <span className={`mt-0.5 w-5 shrink-0 text-right font-mono text-[0.7rem] tabular-nums ${i === index ? 'text-accent' : 'text-faint'}`}>{i + 1}</span>
                      {s.mythId && i !== index ? (
                        <button type="button" onClick={() => onSelect({ kind: 'maritime', id: s.mythId! })} className="kl-focus text-left font-serif text-[0.95rem] leading-snug text-ink underline decoration-hairline underline-offset-2 hover:decoration-accent">
                          {s.name}
                        </button>
                      ) : (
                        <span className={`font-serif text-[0.95rem] leading-snug ${i === index ? 'font-semibold text-ink' : 'text-muted'}`}>{s.name}</span>
                      )}
                    </li>
                  ))}
                </ol>
                <p className="mt-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">{v.source} · the line on the globe is generalised</p>
              </>
            )}
          </section>
        )
      })}
    </>
  )
}

/** Wind, glass and cloud now, and tonight's sky, from the same sources as Sky & Sea below. */
function LiveWaters({ lat, lon }: { lat: number; lon: number }) {
  const w = useConditions(lat, lon)
  const [now] = useState(() => new Date())
  const sky = useMemo(() => readSky(lat, lon, tonight(lat, lon, now)), [lat, lon, now])
  const bright = useMemo(() => sky.stars.filter((s) => s.alt > 10).sort((a, b) => a.mag - b.mag).slice(0, 3), [sky])
  const verdict = w.state === 'ok' ? classifyClouds({ low: w.c.cloudLow, mid: w.c.cloudMid, high: w.c.cloudHigh, total: w.c.cloudCover, pressureHpa: w.c.pressureHpa, pressureMslHpa: w.c.pressureMslHpa, humidity: w.c.humidity, weatherCode: w.c.weatherCode, precipMm: w.c.precipMm }) : null
  const hpa = w.state === 'ok' ? (Number.isFinite(w.c.pressureMslHpa) ? w.c.pressureMslHpa : w.c.pressureHpa) : NaN
  return (
    <section className="flex flex-col gap-2" aria-label="In these waters now" data-live-waters>
      <span className="kl-eyebrow">In these waters now</span>
      <div className="grid grid-cols-2 gap-2">
        <Cell label="Wind" value={w.state === 'ok' ? `${Math.round(w.c.windKn)} kn` : w.state === 'loading' ? '…' : '—'} sub={w.state === 'ok' ? `from ${formatAzimuth(w.c.windFrom)} ${compassPoint(w.c.windFrom)}` : undefined} />
        <Cell label="Barometer" value={Number.isFinite(hpa) ? `${Math.round(hpa)} hPa` : w.state === 'loading' ? '…' : '—'} sub={verdict?.glass?.word} />
        <Cell
          label="Cloud overhead"
          value={w.state === 'ok' ? (verdict?.genus ? `${verdict.genus.name}` : 'Clear') : w.state === 'loading' ? '…' : '—'}
          sub={w.state === 'ok' ? `${Math.round(w.c.cloudCover)}% cover · model estimate` : undefined}
          data="cloud"
        />
        <Cell label="Tonight’s Moon" value={`${Math.round(sky.moon.illumination * 100)}% lit`} sub={`${sky.moon.phaseName}${sky.moon.alt > 0 ? '' : ', below the horizon'}`} />
      </div>
      <div className="rounded-lg border border-hairline px-3 py-2.5" data-tonight-stars>
        <span className="kl-eyebrow">Tonight’s stars, as a sailor here would see them</span>
        <p className="mt-1 font-serif text-[0.98rem] leading-snug text-ink">
          {bright.length
            ? bright.map((s, i) => (
                <span key={s.name}>
                  {i > 0 && (i === bright.length - 1 ? ' and ' : ', ')}
                  {s.name} {Math.round(s.alt)}° high in the {compassPoint(s.az)}
                </span>
              ))
            : 'No bright navigational star stands well above the horizon tonight.'}
          {bright.length > 0 && '.'}
        </p>
      </div>
      {w.state === 'error' && <p className="font-serif text-[0.85rem] italic text-faint">Open-Meteo could not be reached just now; the sky above is computed on the device.</p>}
    </section>
  )
}

function Cell({ label, value, sub, data }: { label: string; value: string; sub?: string; data?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5" data-cell={data}>
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.95rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.66rem] text-faint">{sub}</span>}
    </div>
  )
}

/** The nearest featured lighthouse and shipwreck, however far: the atlas's own crossovers, widened. */
function NearestInAtlas({ m, onSelect }: { m: MaritimePoi; onSelect: Props['onSelect'] }) {
  const near = useMemo(() => {
    const { items } = findCrossovers({ lat: m.lat, lon: m.lon }, { radiusNm: 3000, exclude: { kind: 'maritime', id: m.id } })
    const first = (k: Crossover['kind']) => items.filter((c) => c.kind === k).sort((a, b) => a.distanceNm - b.distanceNm)[0]
    return [first('lighthouse'), first('wreck')].filter(Boolean) as Crossover[]
  }, [m.lat, m.lon, m.id])
  if (!near.length) return null
  return (
    <section className="flex flex-col gap-2" aria-label="Nearest light and wreck in the atlas" data-myth-nearest>
      <span className="kl-eyebrow">Nearest light and wreck in the atlas</span>
      <ul className="flex flex-col gap-1.5">
        {near.map((c) => (
          <li key={c.key}>
            <button
              type="button"
              onClick={() => onSelect(c.selection)}
              className="kl-touch kl-focus flex w-full items-center justify-between gap-3 rounded-xl border border-hairline px-3 py-2 text-left hover:bg-accent-soft"
            >
              <span className="flex min-w-0 flex-col">
                <span className="truncate font-display text-[1.02rem] font-semibold leading-tight text-ink">{c.title}</span>
                <span className="truncate font-mono text-[0.62rem] text-faint">{c.subtitle}</span>
              </span>
              <span className="shrink-0 text-right font-mono text-[0.72rem] tabular-nums text-muted">
                {Math.round(c.distanceNm)} nm
                <br />
                {formatAzimuth(c.bearing)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
