import { useEffect, useState, type ReactNode } from 'react'
import { LIGHTHOUSES } from '../data/lighthouses'
import { PIRATE_SITES } from '../data/pirates'
import { SHIPWRECKS } from '../data/shipwrecks'
import type { PirateKind, Waypoint } from '../data/types'
import { VOYAGES } from '../data/voyages'
import { isWaypoint } from '../lib/curves'
import { compassPoint, formatAzimuth, formatDM, formatDMS, formatSigned } from '../lib/format'
import { lightAnimation, parseCharacter } from '../lib/lightCharacter'
import { describeLight, sunFrom } from '../lib/terminator'
import type { Selection } from '../state'

interface Props {
  selection: Selection | null
  onSelect: (s: Selection) => void
}

/* ------------------------------------------------------------ shared bits */

function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

function Readout({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

function Header({ eyebrow, title, lede }: { eyebrow: string; title: string; lede?: ReactNode }) {
  return (
    <header className="flex flex-col gap-2">
      <span className="kl-eyebrow">{eyebrow}</span>
      <h2 className="font-display text-[2.1rem] font-bold leading-[1.05] text-ink">{title}</h2>
      {lede && <p className="font-serif text-[1.05rem] leading-relaxed text-muted">{lede}</p>}
    </header>
  )
}

function Chapter({ numeral, title, children }: { numeral: string; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-hairline pt-5">
      <div className="mb-1.5 flex items-baseline gap-3">
        <span className="font-display text-[1.05rem] font-semibold text-accent">{numeral}</span>
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">{title}</h3>
      </div>
      <div className="font-serif text-[1.04rem] leading-relaxed text-ink/90">{children}</div>
    </section>
  )
}

function Position({ lat, lon, approx }: { lat: number; lon: number; approx?: boolean }) {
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
function LiveLamp({ character }: { character: string }) {
  const pattern = parseCharacter(character)
  return (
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
  )
}

/* ------------------------------------------------------------ variants */

function PointReading({ lat, lng }: { lat: number; lng: number }) {
  const now = useNow()
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header
        eyebrow={`Reading · ${now.toISOString().slice(11, 16)} UTC`}
        title="An Unwritten Reach"
        lede="A position marked by the keeper’s lantern. The chart is fixed; its stories have yet to be set in type."
      />
      <Position lat={lat} lon={lng} />
      <p className="font-mono text-[0.72rem] tabular-nums text-faint">
        {lat.toFixed(5)}, {(((((lng + 180) % 360) + 360) % 360) - 180).toFixed(5)}
      </p>
    </article>
  )
}

function LighthouseReading({ id }: { id: string }) {
  const l = LIGHTHOUSES.find((x) => x.id === id)
  if (!l) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Lighthouse · ${l.place}`} title={l.name} />
      <LiveLamp character={l.character} />
      {l.status && <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-accent">{l.status}</p>}
      <div className="grid grid-cols-3 gap-2">
        <Readout label="First lit" value={String(l.built)} />
        <Readout label="Tower" value={l.heightM ? `${l.heightM} m` : '—'} sub={l.heightM ? `${Math.round(l.heightM * 3.281)} ft` : undefined} />
        <Readout label="Focal plane" value={l.focalPlaneM ? `${l.focalPlaneM} m` : '—'} sub={l.focalPlaneM ? `${Math.round(l.focalPlaneM * 3.281)} ft` : undefined} />
      </div>
      <Chapter numeral="I." title="The Light">{l.story}</Chapter>
      <Chapter numeral="II." title="Wrecks & Lore">{l.wreckLore}</Chapter>
      <Position lat={l.lat} lon={l.lon} />
    </article>
  )
}

function WreckReading({ id }: { id: string }) {
  const w = SHIPWRECKS.find((x) => x.id === id)
  if (!w) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={w.isPirate ? 'Pirate wreck' : 'Shipwreck'} title={w.name} lede={w.vessel} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Lost" value={w.date} />
        <Readout label="Depth" value={w.depthM ? `${w.depthM.toLocaleString()} m` : '—'} sub={w.depthM ? `${Math.round(w.depthM * 3.281).toLocaleString()} ft` : undefined} />
      </div>
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Cause</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{w.cause}</p>
      </div>
      <Chapter numeral="I." title="The Loss">{w.narrative}</Chapter>
      <Position lat={w.lat} lon={w.lon} approx={w.approx} />
    </article>
  )
}

const KIND_LABEL: Record<PirateKind, string> = {
  haven: 'Pirate haven',
  battle: 'Battle & capture',
  treasure: 'Treasure',
  route: 'Treasure route',
}

function PirateReading({ id }: { id: string }) {
  const p = PIRATE_SITES.find((x) => x.id === id)
  if (!p) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`${KIND_LABEL[p.kind]} · ${p.era}`} title={p.name} />
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Figures</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{p.figures}</p>
      </div>
      <Chapter numeral="I." title="The Account">{p.narrative}</Chapter>
      <Position lat={p.lat} lon={p.lon} />
    </article>
  )
}

function VoyageReading({ voyageId, index, onSelect }: { voyageId: string; index: number; onSelect: Props['onSelect'] }) {
  const v = VOYAGES.find((x) => x.id === voyageId)
  if (!v) return null
  const stops = v.route.filter(isWaypoint) as Waypoint[]
  const wp = stops[index]
  const go = (i: number) => onSelect({ kind: 'waypoint', voyageId, index: i })
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Voyage · ${v.years}`} title={v.name} lede={v.summary} />
      <p className="-mt-3 font-mono text-[0.72rem] text-faint">
        {v.ship} — {v.commander}
      </p>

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

/* ------------------------------------------------------------ dispatcher */

export function ReadingContent({ selection, onSelect }: Props) {
  if (!selection) {
    return (
      <div className="flex flex-col gap-2 py-1">
        <span className="kl-eyebrow">The atlas awaits</span>
        <p className="font-serif text-[1.02rem] italic leading-relaxed text-muted">
          Touch a lantern, a wreck, a voyage stop — or any sea, shore or summit — to open its reading.
        </p>
      </div>
    )
  }
  switch (selection.kind) {
    case 'point':
      return <PointReading lat={selection.lat} lng={selection.lng} />
    case 'lighthouse':
      return <LighthouseReading id={selection.id} />
    case 'wreck':
      return <WreckReading id={selection.id} />
    case 'pirate':
      return <PirateReading id={selection.id} />
    case 'waypoint':
      return <VoyageReading voyageId={selection.voyageId} index={selection.index} onSelect={onSelect} />
  }
}
