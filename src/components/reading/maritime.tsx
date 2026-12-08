import { peakCategory, STORM_CATEGORY_LABEL, STORM_COLORS, stormOf } from '../../data/wrecks/historicHurricanes'
import { MARITIME_CATEGORY_LABEL, findMaritime, type MaritimeCategory } from '../../data/places/maritimeLandmarks'
import { FLOW_COLOR, FLOW_KIND_LABEL, findFlow } from '../../data/earth/oceanCurrents'
import { formatDM } from '../../lib/format'
import { MediaGallery } from '../MediaGallery'
import { DeepOceanProfile } from '../DeepOceanProfile'
import { RiverBasinCard } from '../RiverBasinCard'
import { Model3DBadge, Model3DCard } from '../Model3DCard'
import { galleryFor } from '../../utils/galleryQueries'
import { useModule } from '../../hooks/useModule'
import { isWonder } from '../../data/places/wonders'
import { BiblicalSiteCallout, WonderCertaintyBadge } from '../WondersLayer'
import { type Props, loadMyth } from './helpers'
import { Chapter, Epigraph, Header, Position, Readout, RelatedLinks, ThenVsNowPanel } from './parts'

const MARITIME_CHAPTER: Record<MaritimeCategory, string> = {
  battle: 'The Battle',
  strait: 'The Passage',
  island: 'The Island',
  observatory: 'The Observatory',
  cable: 'The Line',
  museum: 'The Ship & Collection',
  mystery: 'The Mystery',
  myth: 'The Myth',
  'ancient-wonder': 'The Wonder',
  'modern-wonder': 'The Wonder',
  'lost-legend': 'The Legend',
  'biblical-speculated': 'The Site & the Story',
  'sky-monument': 'The Monument & the Sky',
  'trade-route': 'The Waystation',
  aviation: 'The Flight',
  hurricane: 'The Storm',
  'lost-city': 'The City',
  'norse-site': 'The Site & the Saga',
  river: 'The River Port',
  'deep-ocean': 'The Deep',
  quarantine: 'The Station & Its People',
}
const ROUTE_SWATCH = { cable: '#D9B062', drift: '#9FB7C9', legend: '#B9A7D6', course: '#C98C6B', river: '#2EC4C9' } as const

/** A curated maritime place: battle, strait, island, observatory, cable, museum or sea mystery (data/places/maritimeLandmarks). */
export function MaritimeReading({ id, onSelect }: { id: string; onSelect: Props['onSelect'] }) {
  const m = findMaritime(id)
  if (!m) return null
  if (m.myth) return <MythReading m={m} onSelect={onSelect} />
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header
        eyebrow={`${MARITIME_CATEGORY_LABEL[m.category]} · ${m.place}`}
        title={m.name}
        lede={m.lede}
        emblem={m.category}
        at={{ lat: m.lat, lon: m.lon, approx: m.approx, inland: m.category === 'observatory' || m.category === 'river' || m.category === 'quarantine' || isWonder(m) }}
        badge={<Model3DBadge model={m.model3d} />}
      />
      <Epigraph q={m.primaryQuote} />
      {isWonder(m) && <WonderCertaintyBadge wonder={m} />}
      {isWonder(m) && m.category === 'biblical-speculated' && <BiblicalSiteCallout wonder={m} />}
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">{m.dateWhat}</span>
        <p className="mt-1 font-mono text-[1rem] text-ink">{m.date}</p>
      </div>
      <dl className="flex flex-col divide-y divide-hairline rounded-lg border border-hairline">
        {m.facts.map((f) => (
          <div key={f.label} className="flex flex-col gap-0.5 px-3 py-2.5">
            <dt className="kl-eyebrow">{f.label}</dt>
            <dd className="font-serif text-[1rem] leading-snug text-ink">{f.value}</dd>
          </div>
        ))}
      </dl>
      {m.category === 'river' && <RiverBasinCard stopId={m.id} onSelect={onSelect} />}
      {m.depthM != null && <DeepOceanProfile m={m} />}
      <MediaGallery query={galleryFor({ kind: 'maritime', id: m.id })} />
      <Model3DCard key={`3d-m-${m.id}`} model={m.model3d} />
      <Chapter numeral="I." title={MARITIME_CHAPTER[m.category]}>
        {m.story}
      </Chapter>
      <ThenVsNowPanel kind="maritime" id={m.id} />
      {m.weather && (
        <Chapter numeral="II." title="Wind & Weather">
          {m.weather}
        </Chapter>
      )}
      {m.theories && (
        <Chapter numeral="II." title="Competing Explanations">
          <ol className="flex flex-col gap-2.5" data-theories>
            {m.theories.map((t) => (
              <li key={t.name} className="rounded-lg border border-hairline px-3 py-2.5">
                <span className="kl-eyebrow">{t.name}</span>
                <p className="mt-1 text-[0.98rem] leading-snug">{t.text}</p>
              </li>
            ))}
          </ol>
        </Chapter>
      )}
      {m.routeNote && (
        <p className="flex items-center gap-2 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-faint" data-route-note>
          <span aria-hidden="true" className="inline-block w-6 border-t-2 border-dashed" style={{ borderColor: ROUTE_SWATCH[m.routeKind ?? 'course'], borderTopStyle: m.routeKind === 'river' ? 'solid' : undefined }} />
          On the globe: {m.routeNote}
        </p>
      )}
      {m.category === 'hurricane' && <StormTrack entryId={m.id} />}
      <RelatedLinks ids={m.relatedIds} onSelect={onSelect} />
      <Position lat={m.lat} lon={m.lon} approx={m.approx} />
    </article>
  )
}

/** A historic storm's dated positions, with winds and category. */
function StormTrack({ entryId }: { entryId: string }) {
  const s = stormOf(entryId)
  if (!s) return null
  const peak = peakCategory(s)
  return (
    <section className="flex flex-col gap-2" data-storm-track={s.id}>
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Kind" value={s.kind} />
        <Readout label="Peak" value={STORM_CATEGORY_LABEL[peak]} sub={s.peak} />
      </div>
      <span className="kl-eyebrow">The track · dated positions of the eye</span>
      <ol className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5 font-mono text-[0.78rem] tabular-nums">
        {s.track.map((f, i) => (
          <li key={i} className="grid grid-cols-[auto_1fr_auto] items-center gap-x-2.5">
            <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: STORM_COLORS[f.cat] }} />
            <span className="text-ink">
              {f.date} <span className="text-faint">· {Math.abs(f.lat).toFixed(1)}°{f.lat >= 0 ? 'N' : 'S'} {Math.abs(f.lon).toFixed(1)}°{f.lon >= 0 ? 'E' : 'W'}</span>
            </span>
            <span className="text-right text-muted">{f.windKt ? `${f.windKt} kt · ` : ''}{STORM_CATEGORY_LABEL[f.cat]}</span>
          </li>
        ))}
      </ol>
      <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
        {s.schematic
          ? 'Schematic track: before 1851 no one plotted a storm’s centre, so the line follows where ships and islands met it. Winds were never measured.'
          : 'Simplified from published reconstructions (HURDAT and historical studies); winds are 1-minute sustained estimates.'}
      </p>
    </section>
  )
}

/** A myth or sea legend: the header here, the two halves from MythReadingCard (loaded on first use). */
function MythReading({ m, onSelect }: { m: NonNullable<ReturnType<typeof findMaritime>>; onSelect: Props['onSelect'] }) {
  const card = useModule(loadMyth)
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`${MARITIME_CATEGORY_LABEL[m.category]} · ${m.place}`} title={m.name} lede={m.lede} emblem="myth" at={{ lat: m.lat, lon: m.lon, approx: m.approx }} />
      <Epigraph q={m.primaryQuote} />
      {card ? (
        <card.MythReadingCard key={m.id} m={m} onSelect={onSelect} />
      ) : (
        <div className="h-64 animate-pulse rounded-xl border border-hairline bg-accent-soft/40" aria-label="Unrolling the scroll…" />
      )}
      <Position lat={m.lat} lon={m.lon} approx={m.approx} />
    </article>
  )
}

/** An ocean current or wind belt: a compact card (data/earth/oceanCurrents). */
export function CurrentReading({ id, lat, lng }: { id: string; lat: number; lng: number }) {
  const f = findFlow(id)
  if (!f) return null
  const rows: [string, string][] = [
    ['Clipper & trade routes', f.routes],
    ['Pirate chokepoints', f.chokepoints],
    ['Wrecks & lore', f.wrecks],
  ]
  return (
    <article className="flex flex-col gap-4 pb-6" data-current-card={f.id}>
      <header className="flex flex-col gap-2">
        <span className="kl-eyebrow flex items-center gap-2">
          <span aria-hidden="true" className="inline-block h-0 w-6 border-t-[3px] border-dashed" style={{ borderColor: FLOW_COLOR[f.kind] }} />
          {FLOW_KIND_LABEL[f.kind]} · Trade Winds &amp; Currents
        </span>
        <h2 className="font-display text-[2rem] font-bold leading-[1.05] text-ink">{f.name}</h2>
      </header>
      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
        <div className="rounded-lg border border-hairline px-3 py-2.5">
          <span className="kl-eyebrow">{f.kind === 'wind' || f.kind === 'calm' ? 'Wind speed (knots)' : 'Speed (knots)'}</span>
          <p className="mt-1 font-serif text-[0.98rem] leading-snug text-ink">{f.speed}</p>
        </div>
        <div className="rounded-lg border border-hairline px-3 py-2.5">
          <span className="kl-eyebrow">Temperature profile</span>
          <p className="mt-1 font-serif text-[0.98rem] leading-snug text-ink">{f.temperature}</p>
        </div>
      </div>
      <dl className="flex flex-col divide-y divide-hairline rounded-lg border border-hairline">
        {rows.map(([k, v]) => (
          <div key={k} className="flex flex-col gap-0.5 px-3 py-2.5">
            <dt className="kl-eyebrow">{k}</dt>
            <dd className="font-serif text-[0.98rem] leading-snug text-ink">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="font-serif text-[0.85rem] italic text-faint">
        Lines are generalised: currents meander and wind belts move north and south with the seasons. Tapped near {formatDM(lat, 'lat')} · {formatDM(((((lng + 180) % 360) + 360) % 360) - 180, 'lon')}.
      </p>
    </article>
  )
}
