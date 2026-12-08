import { useContext, useMemo, type ReactNode } from 'react'
import { MARITIME_CATEGORY_LABEL, findMaritime } from '../../data/places/maritimeLandmarks'
import { LIGHTHOUSES } from '../../data/lights/lighthouses'
import { PIRATE_SITES } from '../../data/pirates/pirates'
import { SHIPWRECKS } from '../../data/wrecks/shipwrecks'
import type { PrimaryQuote } from '../../data/types'
import { VOYAGES } from '../../data/voyages/voyages'
import { canSpeak, pronunciationFor, speakName, worthHearing } from '../../utils/pronunciation'
import { compassPoint, formatAzimuth, formatDM, formatDMS, formatSigned } from '../../lib/format'
import { emblemSvg } from '../../lib/markerElements'
import { oceanAt, seaAt } from '../../data/earth/seaRegions'
import { lightAnimation, lightParts, parseCharacter } from '../../lib/lightCharacter'
import { describeLight, sunFrom } from '../../lib/terminator'
import { LiveClock } from '../LiveClock'
import { zoneAt } from '../../lib/clock'
import { thenVsNowFor } from '../../data/places/thenVsNow'
import { type EmblemKind, type Props, ReadingPlace, useNow } from './helpers'

export function Readout({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

export function Header({ eyebrow, title, lede, emblem, at, badge }: { eyebrow: string; title: string; lede?: ReactNode; emblem?: EmblemKind; at?: { lat: number; lon: number; approx?: boolean; inland?: boolean }; badge?: ReactNode }) {
  const water = at ? (seaAt(at.lat, at.lon)?.name ?? (at.inland ? null : oceanAt(at.lat, at.lon))) : null
  const place = useContext(ReadingPlace)
  const zone = useMemo(() => (place ? zoneAt(place.lat, place.lon) : null), [place])
  return (
    <header className="flex flex-col gap-2">
      <div className="flex items-start gap-3">
        {emblem && (
          // The artwork is the atlas's own static SVG, the same as the pin on the globe.
          <span className={`kl-emblem kl-emblem-${emblem}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: emblemSvg(emblem) }} />
        )}
        <div className="flex min-w-0 flex-col gap-2">
          <span className="kl-eyebrow">{eyebrow}</span>
          <h2 className="font-display text-[2.1rem] font-bold leading-[1.05] text-ink">{title}</h2>
          {badge && <div className="flex flex-wrap items-center gap-2">{badge}</div>}
          <SayIt name={title} />
        </div>
      </div>
      {(at || zone) && (
        <div className="flex flex-wrap gap-1.5" aria-label="Where and when">
          {at && water && <span className="kl-badge">{water}</span>}
          {at && (
            <span className="kl-badge tabular-nums">
              {at.approx ? '≈ ' : ''}
              {formatDM(at.lat, 'lat')} · {formatDM(((((at.lon + 180) % 360) + 360) % 360) - 180, 'lon')}
            </span>
          )}
          {zone && <LiveClock zone={zone} className="kl-badge kl-badge-clock" />}
        </div>
      )}
      {lede && <p className="font-serif text-[1.05rem] leading-relaxed text-muted">{lede}</p>}
    </header>
  )
}

/** The pronunciation helper under a reading's title: a curated respelling and a speaker button. */
function SayIt({ name }: { name: string }) {
  const p = pronunciationFor(name)
  if (!p && !worthHearing(name)) return null
  const speak = canSpeak()
  if (!p && !speak) return null
  return (
    <div className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] text-faint" data-pronounce>
      {speak && (
        <button
          type="button"
          onClick={() => speakName(name)}
          aria-label={`Hear how to say ${name}`}
          title="Hear it spoken"
          className="kl-focus inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-hairline text-[0.9rem] hover:bg-accent-soft"
        >
          <span aria-hidden="true">🔊</span>
        </button>
      )}
      {p && (
        <span>
          <span className="text-ink">{p.phonetic}</span> · {p.lang}
          {p.note ? ` · ${p.note}` : ''}
        </span>
      )}
    </div>
  )
}

export function Chapter({ numeral, title, children }: { numeral: string; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-hairline pt-5">
      <div className="mb-1.5 flex items-baseline gap-3">
        <span className="font-display text-[1.05rem] font-semibold text-accent">{numeral}</span>
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">{title}</h3>
      </div>
      <div className="flex flex-col gap-3 font-serif text-[1.04rem] leading-relaxed text-ink/90">
        {typeof children === 'string' ? children.split(/\n\n+/).map((para, i) => <p key={i}>{para}</p>) : children}
      </div>
    </section>
  )
}

export function Position({ lat, lon, approx }: { lat: number; lon: number; approx?: boolean }) {
  const now = useNow()
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const sun = sunFrom(lat, lng, now)
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        <Readout label={approx ? 'Latitude ≈' : 'Latitude'} value={formatDM(lat, 'lat')} sub={formatDMS(lat, 'lat')} />
        <Readout label={approx ? 'Longitude ≈' : 'Longitude'} value={formatDM(lng, 'lon')} sub={formatDMS(lng, 'lon')} />
        <Readout label="Sun azimuth" value={formatAzimuth(sun.azimuth)} sub={`bearing ${compassPoint(sun.azimuth)}`} />
        <Readout label="Sun altitude" value={formatSigned(sun.altitude)} sub={describeLight(sun.altitude)} />
      </div>
      {approx && (
        <p className="font-serif text-[0.85rem] italic text-faint">
          Position generalised — the published fix is imprecise or the site is protected.
        </p>
      )}
    </div>
  )
}

/** A tiny lamp that flashes in the light's real rhythm. */
export function LiveLamp({ character }: { character: string }) {
  const pattern = parseCharacter(character)
  const parts = lightParts(character)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-4 rounded-lg border border-hairline px-3 py-3">
        <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#05080E] ring-1 ring-line">
          <span
            className="absolute inset-1 rounded-full"
            style={{
              background: 'radial-gradient(circle, currentColor 0 22%, transparent 70%)',
              animation: lightAnimation(character),
              color: pattern.color,
            }}
          />
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="font-mono text-[1.05rem] font-medium text-ink">{character}</span>
          <span className="font-serif text-[0.9rem] italic text-muted">{pattern.description}</span>
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2" aria-label="Light characteristic">
        <Readout label="Character" value={parts.kind ?? '—'} />
        <Readout label="Period" value={parts.period ?? '—'} />
        <Readout label="Colour" value={parts.colour ?? '—'} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ variants */

/** A period quotation at the head of a reading: italic, in a brass-bordered epigraph. */
export function Epigraph({ q }: { q?: PrimaryQuote }) {
  if (!q) return null
  return (
    <figure className="-mt-2 border-l-2 border-[#B08A47] pl-3.5" data-epigraph>
      <blockquote className="font-display text-[1.08rem] italic leading-snug text-ink">“{q.text}”</blockquote>
      <figcaption className="mt-1 font-mono text-[0.62rem] leading-relaxed text-faint">
        — {q.attribution}
        {q.year ? `, ${q.year}` : ''}
      </figcaption>
    </figure>
  )
}

export function ThenVsNowPanel({ kind, id }: { kind: string; id: string }) {
  const t = thenVsNowFor(kind, id)
  if (!t) return null
  return (
    <section className="flex flex-col gap-2" data-then-vs-now aria-label="Then and now">
      <span className="kl-eyebrow">Then &amp; Now</span>
      <div className="grid gap-2 sm:grid-cols-2">
        <div className="kl-parchment rounded-md px-3.5 py-3">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#6b4a22]">Then · {t.thenLabel}</p>
          <p className="mt-1.5 font-serif text-[0.95rem] leading-snug text-[#3b2a16]">{t.then}</p>
        </div>
        <div className="rounded-md border border-hairline px-3.5 py-3">
          <p className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-faint">Now</p>
          <p className="mt-1.5 font-serif text-[0.95rem] leading-snug text-ink">{t.now}</p>
        </div>
      </div>
    </section>
  )
}

/** A brass link from one reading to a related one (a wreck to its voyage, and back). */
export function CrossLink({ eyebrow, label, onClick }: { eyebrow: string; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="kl-focus flex min-h-[44px] items-center justify-between gap-3 rounded-lg border border-accent/60 px-3 py-2 text-left hover:bg-accent-soft w-full">
      <span className="flex min-w-0 flex-col">
        <span className="kl-eyebrow">{eyebrow}</span>
        <span className="truncate font-serif text-[1rem] text-ink">{label}</span>
      </span>
      <span aria-hidden="true" className="text-accent">→</span>
    </button>
  )
}

/**
 * Links to the other atlas entries an entry names in `relatedIds`: a harbour
 * light, a wreck, a voyage, a pirate site or another curated place.
 */
export function RelatedLinks({ ids, onSelect }: { ids?: string[]; onSelect: Props['onSelect'] }) {
  if (!ids?.length) return null
  const links = ids
    .map((id) => {
      const l = LIGHTHOUSES.find((x) => x.id === id)
      if (l) return { id, eyebrow: 'Harbour light', label: l.name, go: () => onSelect({ kind: 'lighthouse', id }) }
      const w = SHIPWRECKS.find((x) => x.id === id)
      if (w) return { id, eyebrow: 'Wreck', label: w.name, go: () => onSelect({ kind: 'wreck', id }) }
      const v = VOYAGES.find((x) => x.id === id)
      if (v) return { id, eyebrow: v.routeType === 'overland' ? 'Expedition' : 'Voyage', label: v.name, go: () => onSelect({ kind: 'waypoint', voyageId: id, index: 0 }) }
      const p = PIRATE_SITES.find((x) => x.id === id)
      if (p) return { id, eyebrow: 'Pirate lore', label: p.name, go: () => onSelect({ kind: 'pirate', id }) }
      const m = findMaritime(id)
      if (m) return { id, eyebrow: MARITIME_CATEGORY_LABEL[m.category], label: m.name, go: () => onSelect({ kind: 'maritime', id }) }
      return null
    })
    .filter((x) => x !== null)
  if (!links.length) return null
  return (
    <section className="flex flex-col gap-2" data-related-links>
      <span className="kl-eyebrow">Connected in the atlas</span>
      {links.map((x) => (
        <CrossLink key={x.id} eyebrow={x.eyebrow} label={x.label} onClick={x.go} />
      ))}
    </section>
  )
}

export function RetryButton({ onRetry, label = 'Retry' }: { onRetry: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onRetry}
      className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
    >
      ↻ {label}
    </button>
  )
}
