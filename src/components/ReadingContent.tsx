import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { peakCategory, STORM_CATEGORY_LABEL, STORM_COLORS, stormOf } from '../data/historicHurricanes'
import { MARITIME_CATEGORY_LABEL, findMaritime, type MaritimeCategory } from '../data/maritimeLandmarks'
import { FLOW_COLOR, FLOW_KIND_LABEL, findFlow } from '../data/oceanCurrents'
import { LIGHTHOUSES, lightState } from '../data/lighthouses'
import { findStream, liveEmbedUrl, STREAM_GROUPS } from '../data/livestreams'
import { PIRATE_CHAPTER_LABEL, PIRATE_SITES, pirateChapter } from '../data/pirates'
import { SHIPWRECKS } from '../data/shipwrecks'
import type { Lighthouse, PirateKind, PrimaryQuote, Waypoint, WreckSpecs } from '../data/types'
import { VOYAGES } from '../data/voyages'
import { isWaypoint } from '../lib/curves'
import { AVIATION_FLIGHTS, AVIATION_STOPS } from '../data/aviationRoutes'
import { aircraftById } from '../lib/aircraft'
import { flightLines } from '../lib/aviation'
import { nearestOnPath } from '../utils/crossovers'
import { canSpeak, pronunciationFor, speakName, worthHearing } from '../utils/pronunciation'
import { compassPoint, formatAzimuth, formatDM, formatDMS, formatSigned } from '../lib/format'
import { emblemSvg } from '../lib/markerElements'
import { oceanAt, seaAt } from '../data/seaRegions'
import { lightAnimation, lightParts, parseCharacter } from '../lib/lightCharacter'
import { describeLight, sunFrom } from '../lib/terminator'
import { vesselStore, type Vessel } from '../lib/vessels'
import { KeeperNote } from './ReaderTools'
import { LiveClock } from './LiveClock'
import { zoneAt } from '../lib/clock'
import { useStore } from '../lib/persisted'
import { treasures } from '../lib/treasures'
import { visitKey, visited } from '../lib/visited'
import { MediaGallery } from './MediaGallery'
import { DeepOceanProfile } from './DeepOceanProfile'
import { RiverBasinCard } from './RiverBasinCard'
import { Model3DBadge, Model3DCard } from './Model3DCard'
import { CuratedLinks, WreckVideoCard } from './WreckVideoCard'
import { VesselSilhouette } from './VesselSilhouette'
import { galleryFor, osmGallery } from '../utils/galleryQueries'
import { HorizonSightline } from './HorizonSightline'
import { PlaceCard } from './PlaceCard'
import { NationReading } from './IndigenousNationsLayer'
import { placeTitle, usePlace } from '../hooks/usePlace'
import { useModule } from '../hooks/useModule'
import { selectionKey, type CampaignSelection, type OsmSelection, type Selection } from '../state'
import { campaignSubject, factionColor, factionLabel, phaseIndex, turningBattle, type ArrowType, type CampaignPhase, type ControlStatus } from '../data/wartimeCampaigns'
import { activeCampaign, campaignPhase, startCampaign } from '../lib/wartime'
import { historicalSkyRequest } from '../lib/skyOverlays'
import { osmDate } from '../lib/eventDate'
import { fetchWikiSummary, type WikiSummary, type WikiTopic } from '../lib/wikipedia'
import { islandKind } from '../utils/globalIslands'
import { landmarkKind, landmarkSubtitle, worldLandmarks, type LandmarkKind } from '../utils/globalNauticalLandmarks'
import { WRECK_CATEGORY, worldWrecks } from '../utils/globalShipwrecks'
import { composeCharacter, worldLighthouses } from '../utils/globalLighthouses'
import { isWonder } from '../data/wonders'
import { BiblicalSiteCallout, WonderCertaintyBadge } from './WondersLayer'
import { thenVsNowFor } from '../data/thenVsNow'
import { coastalModel3d } from '../data/coastalLandmarks'
import {
  CROSSOVER_RADIUS_NM,
  findCrossovers,
  selectionPosition,
  thematicCrossovers,
  type ChartFootprint,
  type CrossoverKind,
} from '../utils/crossovers'

// The sky, weather and tide instruments load on first opening, off the main bundle.
// Code-split instrument panels (kept out of the main chunk); see hooks/useModule.
const loadSky = () => import('./SkyInspector')
const loadTide = () => import('./TideGaugeCard')
const loadMyth = () => import('./MythReadingCard')

interface Props {
  selection: Selection | null
  onSelect: (s: Selection) => void
  /** Opens a crossover: flies the globe in and opens the entry. */
  onCrossover: (s: Selection) => void
  charts: ChartFootprint[]
  onFlyToChart: (id: string) => void
  shipsOn: boolean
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

type EmblemKind = Parameters<typeof emblemSvg>[0]

/** Where the open reading is: every header shows the civil time there. */
const ReadingPlace = createContext<{ lat: number; lon: number } | null>(null)

function Header({ eyebrow, title, lede, emblem, at, badge }: { eyebrow: string; title: string; lede?: ReactNode; emblem?: EmblemKind; at?: { lat: number; lon: number; approx?: boolean; inland?: boolean }; badge?: ReactNode }) {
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

function Chapter({ numeral, title, children }: { numeral: string; title: string; children: ReactNode }) {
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

function PointReading({ lat, lng, onSelect }: { lat: number; lng: number; onSelect: Props['onSelect'] }) {
  const now = useNow()
  const ctx = usePlace(lat, lng)
  const title = placeTitle(ctx.place.state === 'ready' ? ctx.place.value : undefined)
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header
        eyebrow={`Reading · ${now.toISOString().slice(11, 16)} UTC`}
        title={title ?? 'An Unwritten Reach'}
        lede={title ? undefined : 'A position marked by the keeper’s lantern. The chart is fixed; its stories have yet to be set in type.'}
      />
      <PlaceCard ctx={ctx} onRetry={ctx.retry} lat={lat} lon={lng} onSelect={onSelect} />
      <Position lat={lat} lon={lng} />
      <p className="font-mono text-[0.72rem] tabular-nums text-faint">
        {lat.toFixed(5)}, {(((((lng + 180) % 360) + 360) % 360) - 180).toFixed(5)}
      </p>
    </article>
  )
}

/** Nautical miles to the sea horizon from a height in metres, with standard refraction (2.08 √h). */
const horizonNm = (m: number) => 2.08 * Math.sqrt(m)
/** A watchkeeper's eye on a small ship's deck. */
const EYE_M = 5

/** Lens, lamp, fog signal, keeper and the wreck behind the light, plus how far it can be seen. */
function EngineeringProfile({ l }: { l: Lighthouse }) {
  const all: [string, string | undefined][] = [
    ['Optic', l.lensOrder],
    ['First illuminant', l.originalIlluminant],
    ['Fog signal', l.fogSignal],
    ['Keeper', l.notableKeeper],
    ['Built after', l.triggeringWreck],
  ]
  const rows = all.filter((r): r is [string, string] => !!r[1])
  const h = l.focalPlaneM ?? l.heightM
  if (!rows.length && !h) return null
  return (
    <section aria-label="Optical and engineering profile" className="rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">Optical &amp; Engineering Profile</span>
      {rows.length > 0 && (
        <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">{label}</dt>
              <dd className="font-serif text-[0.98rem] text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {h !== undefined && (
        <div className="mt-2.5 border-t border-hairline pt-2">
          <span className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Geometric range</span>
          <p className="mt-0.5 font-serif text-[0.98rem] text-ink">
            {`${(horizonNm(h) + horizonNm(EYE_M)).toFixed(1)} nm (${Math.round((horizonNm(h) + horizonNm(EYE_M)) * 1.852)} km) to a lookout ${EYE_M} m above the sea`}
          </p>
          <p className="font-mono text-[0.66rem] tabular-nums text-faint">
            {`${l.focalPlaneM ? 'Focal plane' : 'Tower height'} ${h} m → its own horizon ${horizonNm(h).toFixed(1)} nm · 2.08 × (√${h} + √${EYE_M})`}
          </p>
        </div>
      )}
    </section>
  )
}

/** A period quotation at the head of a reading: italic, in a brass-bordered epigraph. */
function Epigraph({ q }: { q?: PrimaryQuote }) {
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

function ThenVsNowPanel({ kind, id }: { kind: string; id: string }) {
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

function LighthouseReading({ id }: { id: string }) {
  const l = LIGHTHOUSES.find((x) => x.id === id)
  if (!l) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Lighthouse · ${l.place}`} title={l.name} emblem="lighthouse" badge={<Model3DBadge model={l.model3d} />} />
      <Epigraph q={l.primaryQuote} />
      {lightState(l) === 'historical' && (
        <p className="self-start rounded-full border border-accent px-3 py-1 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">
          {l.extinguished ? 'Extinguished · historical monument' : 'Historical light'}
        </p>
      )}
      {l.character && lightState(l) === 'lit' ? (
        <LiveLamp character={l.character} />
      ) : (
        <p className="rounded-lg border border-hairline px-3 py-3 font-serif text-[0.92rem] italic text-muted">
          {lightState(l) === 'historical'
            ? 'Historical light: it no longer shows a flash pattern to shipping, so none is drawn here.'
            : 'The light’s present characteristic is not given here: see the national List of Lights for its flash pattern.'}
        </p>
      )}
      {l.status && <p className="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-accent">{l.status}</p>}
      <div className="grid grid-cols-3 gap-2">
        <Readout label={typeof l.built === 'number' ? 'First lit' : 'Built'} value={String(l.built)} />
        <Readout label="Tower" value={l.heightM ? `${l.heightM} m` : '—'} sub={l.heightM ? `${Math.round(l.heightM * 3.281)} ft` : undefined} />
        <Readout label="Focal plane" value={l.focalPlaneM ? `${l.focalPlaneM} m` : '—'} sub={l.focalPlaneM ? `${Math.round(l.focalPlaneM * 3.281)} ft` : undefined} />
      </div>
      <EngineeringProfile l={l} />
      <MediaGallery query={galleryFor({ kind: 'lighthouse', id: l.id })} />
      <Model3DCard key={`3d-l-${l.id}`} model={l.model3d} />
      <Chapter numeral="I." title="The Light">{l.story}</Chapter>
      <ThenVsNowPanel kind="lighthouse" id={l.id} />
      {l.keepers && <Chapter numeral="II." title="Keepers & Rescues">{l.keepers}</Chapter>}
      <Chapter numeral={l.keepers ? 'III.' : 'II.'} title="Wrecks & Lore">{l.wreckLore}</Chapter>
      <Position lat={l.lat} lon={l.lon} />
    </article>
  )
}

const SPEC_ROWS: [keyof WreckSpecs, string][] = [
  ['launched', 'Launched'],
  ['builder', 'Builder'],
  ['tonnage', 'Tonnage'],
  ['lengthM', 'Length'],
  ['captain', 'Command'],
  ['aboard', 'Aboard'],
  ['cargo', 'Cargo'],
  ['armament', 'Armament'],
  ['propulsion', 'Propulsion & rig'],
]

/** The ship as built and on her last voyage: only the figures the atlas has. */
function WreckSpecsTable({ specs }: { specs: WreckSpecs }) {
  const rows = SPEC_ROWS.filter(([k]) => specs[k] !== undefined)
  if (!rows.length) return null
  return (
    <section aria-label="Vessel specifications" className="rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">The Vessel</span>
      <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5">
        {rows.map(([k, label]) => (
          <div key={k} className="contents">
            <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">{label}</dt>
            <dd className="font-serif text-[0.98rem] text-ink">
              {k === 'lengthM' ? `${specs.lengthM} m (${Math.round(specs.lengthM! * 3.281)} ft)` : String(specs[k])}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** A brass link from one reading to a related one (a wreck to its voyage, and back). */
function CrossLink({ eyebrow, label, onClick }: { eyebrow: string; label: string; onClick: () => void }) {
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

function WreckReading({ id, onSelect }: { id: string; onSelect: Props['onSelect'] }) {
  const w = SHIPWRECKS.find((x) => x.id === id)
  if (!w) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header
        eyebrow={w.isPirate ? 'Pirate wreck' : 'Shipwreck'}
        title={w.name}
        lede={w.vessel}
        emblem={w.isPirate ? 'pirate' : 'wreck'}
        badge={<Model3DBadge model={w.model3d} />}
      />
      <Epigraph q={w.primaryQuote} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Lost" value={w.date} />
        <Readout label="Depth" value={w.depthM ? `${w.depthM.toLocaleString()} m` : '—'} sub={w.depthM ? `${Math.round(w.depthM * 3.281).toLocaleString()} ft` : undefined} />
      </div>
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Cause</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{w.cause}</p>
      </div>
      {w.vesselRigType && <VesselSilhouette rig={w.vesselRigType} />}
      {w.specs && <WreckSpecsTable specs={w.specs} />}
      <MediaGallery query={galleryFor({ kind: 'wreck', id: w.id })} />
      <Model3DCard key={`3d-w-${w.id}`} model={w.model3d} />
      <Chapter numeral="I." title="The Loss">{w.narrative}</Chapter>
      {w.discovery && <Chapter numeral="II." title="The Discovery">{w.discovery}</Chapter>}
      {w.notableArtifacts && w.notableArtifacts.length > 0 && (
        <aside aria-label="Recovered cargo and museum artifacts" className="rounded-lg border border-accent/50 bg-accent-soft px-3 py-2.5">
          <span className="kl-eyebrow">Recovered Cargo &amp; Museum Artifacts</span>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {w.notableArtifacts.map((a) => (
              <li key={a} className="flex gap-2 font-serif text-[0.98rem] leading-snug text-ink">
                <span aria-hidden="true" className="text-accent">◆</span>
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </aside>
      )}
      {w.voyageId && <CrossLink eyebrow="The Voyage" label={VOYAGES.find((v) => v.id === w.voyageId)?.name ?? 'Follow the voyage'} onClick={() => {
        const v = VOYAGES.find((x) => x.id === w.voyageId)
        const i = v ? (v.route.filter(isWaypoint) as Waypoint[]).findIndex((s) => s.wreckId === w.id) : -1
        // A wreck linked by the voyage's relatedIds (not by a stop) opens at the voyage's last stop.
        const last = v && v.relatedIds?.includes(w.id) ? v.route.filter(isWaypoint).length - 1 : 0
        onSelect({ kind: 'waypoint', voyageId: w.voyageId!, index: i >= 0 ? i : last })
      }} />}
      {w.expeditionVideo && <WreckVideoCard key={w.id} video={w.expeditionVideo} name={w.name} />}
      {w.links && <CuratedLinks links={w.links} />}
      <Position lat={w.lat} lon={w.lon} approx={w.approx} />
    </article>
  )
}

const KIND_LABEL: Record<PirateKind, string> = {
  haven: 'Pirate haven',
  battle: 'Battle & capture',
  treasure: 'Treasure',
  route: 'Sea route',
  justice: 'Trial, pardon & gallows',
}

function PirateReading({ id }: { id: string }) {
  const p = PIRATE_SITES.find((x) => x.id === id)
  if (!p) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`${PIRATE_CHAPTER_LABEL[pirateChapter(p)]} · ${KIND_LABEL[p.kind]} · ${p.era}`} title={p.name} emblem="pirate" />
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Figures</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{p.figures}</p>
      </div>
      {p.flagship && (
        <div className="rounded-lg border border-hairline px-3 py-2.5">
          <span className="kl-eyebrow">Flagship</span>
          <p className="mt-1 font-serif text-[1rem] italic text-ink">{p.flagship}</p>
        </div>
      )}
      <Chapter numeral="I." title="The Account">{p.narrative}</Chapter>
      <ThenVsNowPanel kind="pirate" id={p.id} />
      {p.periodExcerpt && (
        <figure className="kl-parchment rounded-md px-4 py-3.5" aria-label="Period document">
          <figcaption className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#6b4a22]">{p.periodExcerpt.title}</figcaption>
          <blockquote className="mt-2 whitespace-pre-line font-serif text-[1rem] italic leading-relaxed text-[#3b2a16]">{p.periodExcerpt.text}</blockquote>
          <p className="mt-2 border-t border-[#8a6a3a]/40 pt-1.5 font-serif text-[0.8rem] text-[#5a4122]">{p.periodExcerpt.source}</p>
        </figure>
      )}
      {p.expeditionVideo && <WreckVideoCard key={p.id} video={p.expeditionVideo} name={p.name} />}
      <MediaGallery query={galleryFor({ kind: 'pirate', id: p.id })} />
      <Position lat={p.lat} lon={p.lon} approx={p.approximateLocation} />
    </article>
  )
}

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

/**
 * Links to the other atlas entries an entry names in `relatedIds`: a harbour
 * light, a wreck, a voyage, a pirate site or another curated place.
 */
function RelatedLinks({ ids, onSelect }: { ids?: string[]; onSelect: Props['onSelect'] }) {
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

/** A curated maritime place: battle, strait, island, observatory, cable, museum or sea mystery (data/maritimeLandmarks). */
function MaritimeReading({ id, onSelect }: { id: string; onSelect: Props['onSelect'] }) {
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

/** An ocean current or wind belt: a compact card (data/oceanCurrents). */
function CurrentReading({ id, lat, lng }: { id: string; lat: number; lng: number }) {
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

function VoyageReading({ voyageId, index, onSelect }: { voyageId: string; index: number; onSelect: Props['onSelect'] }) {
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

function StreamReading({ id }: { id: string }) {
  // The player loads only when asked: a channel that is off the air shows YouTube's "unavailable" screen.
  const [playing, setPlaying] = useState<string | null>(null)
  const c = findStream(id)
  if (!c) return null
  const group = STREAM_GROUPS.find((g) => g.id === c.group)?.title
  const embed = liveEmbedUrl(c)
  const highlights = c.highlightsYoutubeId && /^[\w-]{11}$/.test(c.highlightsYoutubeId) ? c.highlightsYoutubeId : null
  const playingHighlights = !!highlights && playing === `${c.id}:highlights`
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Livestream · ${group}`} title={c.name} lede={c.view} />
      <div className="relative w-full overflow-hidden rounded-xl border border-line bg-[#05080E]" style={{ aspectRatio: '16 / 9' }}>
        {playingHighlights ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${highlights}?autoplay=1&rel=0`}
            title={`${c.name} highlights`}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : embed && playing === c.id ? (
          <iframe
            src={embed}
            title={`${c.name} live stream`}
            className="absolute inset-0 h-full w-full"
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full border-2 border-brass/80 text-brass">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
                <rect x="3" y="7" width="12" height="10" rx="1.6" />
                <path d="M15 10.5l5-2.8v8.6l-5-2.8z" strokeLinejoin="round" />
              </svg>
            </span>
            <p className="max-w-[22rem] font-serif text-[0.95rem] italic leading-snug text-[#C9C2B3]">
              {embed
                ? `${c.provider} broadcasts on YouTube when it is live. Play the channel’s live feed here, or open the direct page below.`
                : `${c.provider} plays this camera on its own page, so it opens there with its own controls.`}
            </p>
            {embed && (
              <button
                type="button"
                onClick={() => setPlaying(c.id)}
                className="kl-touch kl-focus rounded-full border border-brass px-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] text-brass hover:bg-brass/15"
              >
                ▶ Play live feed here
              </button>
            )}
            {highlights && (
              <button
                type="button"
                onClick={() => setPlaying(`${c.id}:highlights`)}
                className="kl-touch kl-focus rounded-full border border-line px-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-[#C9C2B3] hover:bg-brass/15"
              >
                ▶ Off the air? Watch highlights
              </button>
            )}
          </div>
        )}
      </div>
      <a
        href={c.pageUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="kl-touch kl-focus -mt-2 flex items-center justify-center gap-2 rounded-full border border-brass bg-brass px-5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.14em] text-[#0B131E] hover:brightness-110"
      >
        Open Direct Stream in New Tab
        <span aria-hidden="true">↗</span>
      </a>
      {highlights && (
        <a
          href={`https://www.youtube.com/watch?v=${highlights}`}
          target="_blank"
          rel="noopener noreferrer"
          className="kl-touch kl-focus -mt-4 inline-flex items-center justify-center rounded-full border border-line px-4 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          Expedition highlights on YouTube ↗
        </a>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Broadcaster" value={c.provider.split(' (')[0]} />
        <Readout label="Station" value={c.place} />
      </div>
      <Chapter numeral="I." title="On Watch">{c.note}</Chapter>
      {c.lore && (
        <Chapter numeral="II." title="What You’re Watching & Nearby Maritime Lore">
          {c.lore}
        </Chapter>
      )}
      {c.links && <CuratedLinks links={c.links} title="The expedition behind the camera" />}
      <Position lat={c.lat} lon={c.lon} approx={c.roaming} />
      {c.roaming && (
        <p className="-mt-4 font-serif text-[0.85rem] italic text-faint">This camera sails with its ship; the pin marks its usual waters.</p>
      )}
    </article>
  )
}

const SOURCE_LABEL: Record<Vessel['source'], string> = {
  openwaters: 'Live AIS · OpenWaters',
  aisstream: 'Live AIS · AISStream.io',
  digitraffic: 'Live AIS · Digitraffic (Finland)',
}

function ShipReading({ id, lat, lng, shipsOn }: { id: string; lat: number; lng: number; shipsOn: boolean }) {
  const now = useNow()
  const live = useSyncExternalStore(vesselStore.subscribe, () => vesselStore.get(id))
  const [last, setLast] = useState<Vessel | undefined>(live)
  if (live && live !== last) setLast(live)
  // A ship saved in Treasures keeps a snapshot, shown once the ship itself is gone.
  const chest = useStore(treasures)
  const saved = useMemo(() => Object.values(chest).find((t) => t.selection.kind === 'ship' && t.selection.id === id), [chest, id])
  const snapshot = !live && !last ? saved?.vessel : undefined
  const v = live ?? last ?? snapshot
  if (!v) {
    return (
      <article className="flex flex-col gap-6 pb-6">
        <Header eyebrow="Vessel" title="Signal lost" lede="This vessel has dropped out of the radar picture." />
        <Position lat={lat} lon={lng} />
      </article>
    )
  }
  const age = Math.max(0, Math.round((now.getTime() - v.time) / 60000))
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={SOURCE_LABEL[v.source] ?? 'Vessel'} title={v.name} lede={[v.shipType, v.destination && `bound ${v.destination}`].filter(Boolean).join(' · ') || undefined} />
      {snapshot && saved && (
        <p className="-mt-3 rounded-lg border border-accent/60 px-3 py-2 font-serif text-[0.9rem] italic text-muted">
          Saved snapshot from {new Date(saved.savedAt).toISOString().slice(0, 10)}. This ship is not on the radar now, so its last saved
          position, course and route are shown.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Speed over ground" value={v.sog !== undefined ? `${v.sog.toFixed(1)} kn` : '—'} sub={v.sog !== undefined ? `${(v.sog * 1.852).toFixed(1)} km/h` : undefined} />
        <Readout label="Course over ground" value={v.cog !== undefined ? formatAzimuth(v.cog) : '—'} sub={v.cog !== undefined ? compassPoint(v.cog) : undefined} />
        <Readout label="Heading" value={v.heading !== undefined ? formatAzimuth(v.heading) : '—'} />
        <Readout label="MMSI" value={v.mmsi ? String(v.mmsi) : '—'} />
      </div>
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Navigational status</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{v.navStatus ?? 'Not reported'}</p>
        <p className="mt-1 font-mono text-[0.68rem] text-faint" aria-live="polite">
          {live
            ? age < 1
              ? 'Fix under a minute old'
              : `Fix ${age} min old`
            : snapshot
              ? `Saved fix from ${new Date(v.time).toISOString().slice(0, 16).replace('T', ' ')} UTC`
              : shipsOn
                ? 'Out of range: showing the last fix'
                : 'Radar off: showing the last fix'}
        </p>
      </div>
      <Position lat={v.lat} lon={v.lon} />
    </article>
  )
}

/* ------------------------------------------------------------ crossovers */

const KIND_GLYPH: Record<CrossoverKind, string> = {
  lighthouse: '✦',
  wreck: '⚓',
  pirate: '☠',
  maritime: '⚔',
  waypoint: '◈',
  stream: '◉',
  ship: '▲',
  landmark: '✶',
}

function Crossovers({ selection, onCrossover, charts, onFlyToChart, shipsOn }: Omit<Props, 'onSelect'> & { selection: Selection }) {
  const version = useSyncExternalStore(vesselStore.subscribe, vesselStore.version)
  const lightsV = useSyncExternalStore(worldLighthouses.subscribe, worldLighthouses.version)
  const wrecksV = useSyncExternalStore(worldWrecks.subscribe, worldWrecks.version)
  const landmarksV = useSyncExternalStore(worldLandmarks.subscribe, worldLandmarks.version)
  const origin = selectionPosition(selection, vesselStore.get)
  const lat = origin?.lat
  const lon = origin?.lon
  const result = useMemo(
    () =>
      lat === undefined || lon === undefined
        ? null
        : findCrossovers(
            { lat, lon },
            {
              exclude: selection,
              vessels: shipsOn ? vesselStore.all() : [],
              charts,
              osmLighthouses: worldLighthouses.status().state === 'off' ? [] : worldLighthouses.features(),
              osmWrecks: worldWrecks.status().state === 'off' ? [] : worldWrecks.features().filter((f) => f.name),
              osmLandmarks: worldLandmarks.status().state === 'off' ? [] : worldLandmarks.features(),
            },
          ),
    // `version` refreshes the live ships; positions are read from the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lat, lon, selection, charts, shipsOn, version, lightsV, wrecksV, landmarksV],
  )
  const thematic = useMemo(() => thematicCrossovers(selection, lat === undefined || lon === undefined ? null : { lat, lon }), [selection, lat, lon])
  if (!result) return null
  const { items, charts: chartHits } = result
  return (
    <>
    <section className="flex flex-col gap-3 border-t border-hairline pt-5" aria-label="Crossovers">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Crossovers</h3>
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">within {CROSSOVER_RADIUS_NM} nm</span>
      </div>
      {items.length === 0 && chartHits.length === 0 && (
        <p className="font-serif text-[0.95rem] italic text-muted">No other entry of the atlas lies within {CROSSOVER_RADIUS_NM} nautical miles. Open water.</p>
      )}
      <ul className="flex flex-col gap-2">
        {chartHits.map(({ chart, distanceNm }) => (
          <li key={`chart:${chart.id}`}>
            <button
              type="button"
              onClick={() => onFlyToChart(chart.id)}
              className="kl-crossover kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass text-[1rem] text-brass" aria-hidden="true">
                ⌘
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="kl-eyebrow">Antique chart {distanceNm === 0 ? 'covers this place' : `· edge ${distanceNm.toFixed(1)} nm away`}</span>
                <span className="truncate font-serif text-[1rem] text-ink">{chart.displayTitle ?? chart.title}</span>
              </span>
              <span className="shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-accent">Fly to chart →</span>
            </button>
          </li>
        ))}
        {items.map((c) => (
          <li key={c.key}>
            <button
              type="button"
              onClick={() => onCrossover(c.selection)}
              className="kl-crossover kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass text-[1rem] text-brass" aria-hidden="true">
                {KIND_GLYPH[c.kind]}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-serif text-[1rem] text-ink">{c.title}</span>
                <span className="truncate font-mono text-[0.66rem] text-faint">{c.subtitle}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end">
                <span className="font-mono text-[0.82rem] tabular-nums text-ink">{c.distanceNm < 0.1 ? '< 0.1' : c.distanceNm.toFixed(1)} nm</span>
                <span className="font-mono text-[0.62rem] tabular-nums text-faint">
                  {compassPoint(c.bearing)} · {String(Math.round(c.bearing) % 360).padStart(3, '0')}°
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
    {thematic.length > 0 && (
      <section className="flex flex-col gap-3 border-t border-hairline pt-5" aria-label="Thematic and route crossovers">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Thematic &amp; Route Crossovers</h3>
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">linked by story</span>
        </div>
        <ul className="flex flex-col gap-2">
          {thematic.map((c) => (
            <li key={`theme:${c.key}`}>
              <button
                type="button"
                onClick={() => onCrossover(c.selection)}
                className="kl-crossover kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass text-[1rem] text-brass" aria-hidden="true">
                  {KIND_GLYPH[c.kind]}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="kl-eyebrow truncate">{c.theme}</span>
                  <span className="truncate font-serif text-[1rem] text-ink">{c.title}</span>
                  <span className="truncate font-mono text-[0.66rem] text-faint">{c.subtitle}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  <span className="font-mono text-[0.82rem] tabular-nums text-ink">{Math.round(c.distanceNm).toLocaleString()} nm</span>
                  <span className="font-mono text-[0.62rem] tabular-nums text-faint">
                    {compassPoint(c.bearing)} · {String(Math.round(c.bearing) % 360).padStart(3, '0')}°
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )}
    </>
  )
}


/* ------------------------------------------------------------ OpenStreetMap */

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

/** Wikipedia's summary of the place, with its picture, or a plain note when there is none. */
function WikiChapter({ selection, topic, numeral }: { selection: OsmSelection; topic: WikiTopic; numeral: string }) {
  const [state, setState] = useState<{ key: string; hit: WikiSummary | null; failed: boolean } | null>(null)
  const [attempt, setAttempt] = useState(0)
  const key = `${selection.layer}:${selection.id}`
  useEffect(() => {
    let live = true
    fetchWikiSummary(key, selection.tags, selection.name, topic)
      .then((hit) => live && setState({ key, hit, failed: false }))
      .catch(() => live && setState({ key, hit: null, failed: true }))
    return () => {
      live = false
    }
  }, [key, selection.tags, selection.name, topic, attempt])
  const done = state?.key === key
  const hit = done ? state.hit : null
  const failed = done && state.failed
  return (
    <section className="border-t border-hairline pt-5" aria-label="History from Wikipedia" aria-busy={!done}>
      <div className="mb-1.5 flex items-baseline gap-3">
        <span className="font-display text-[1.05rem] font-semibold text-accent">{numeral}</span>
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">{hit ? hit.title : 'History'}</h3>
      </div>
      {!done && <p className="font-serif text-[0.98rem] italic text-muted">Consulting the encyclopedia…</p>}
      {failed && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-serif text-[0.98rem] italic leading-relaxed text-muted">Wikipedia could not be reached just now.</p>
          <RetryButton
            onRetry={() => {
              setState(null)
              setAttempt((n) => n + 1)
            }}
          />
        </div>
      )}
      {done && !hit && !failed && (
        <p className="font-serif text-[0.98rem] italic leading-relaxed text-muted">
          {topic === 'lighthouse'
            ? 'No encyclopedia article could be found for this light. Its particulars above are as charted in OpenStreetMap’s seamark records.'
            : topic === 'wreck'
              ? 'No encyclopedia article could be found for this wreck. Its particulars above are as charted in OpenStreetMap.'
              : topic === 'landmark'
                ? 'No encyclopedia article could be found for this landmark. Its particulars above are as charted in OpenStreetMap.'
                : 'The encyclopedia could not be reached for this place just now.'}
        </p>
      )}
      {hit && (
        <div className="flex flex-col gap-3">
          {hit.description && <p className="kl-eyebrow">{hit.description}</p>}
          <p className="font-serif text-[1.04rem] leading-relaxed text-ink/90">{hit.extract}</p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
            <a href={hit.url} target="_blank" rel="noopener noreferrer" className="kl-focus text-accent hover:underline">
              Read on Wikipedia →
            </a>
            <span>Text CC BY-SA 4.0</span>
          </p>
        </div>
      )}
      {done && !failed && (
        <div className="mt-4">
          <MediaGallery query={osmGallery(selection, hit)} />
        </div>
      )}
    </section>
  )
}

const num = (v: string | undefined) => {
  const n = parseFloat(v ?? '')
  return Number.isFinite(n) ? n : undefined
}

function OsmSource({ id }: { id: string }) {
  if (id.startsWith('kl/')) {
    return <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">From the Keeper’s Lantern atlas · bundled, no network needed</p>
  }
  if (id.startsWith('wikidata/')) {
    return (
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
        From{' '}
        <a href={`https://www.wikidata.org/wiki/${id.slice(9)}`} target="_blank" rel="noopener noreferrer" className="kl-focus text-accent hover:underline">
          Wikidata
        </a>{' '}
        · CC0
      </p>
    )
  }
  return (
    <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
      Charted in{' '}
      <a href={`https://www.openstreetmap.org/${id}`} target="_blank" rel="noopener noreferrer" className="kl-focus text-accent hover:underline">
        OpenStreetMap
      </a>{' '}
      · © OpenStreetMap contributors, ODbL
    </p>
  )
}

function OsmLighthouseReading({ s }: { s: OsmSelection }) {
  const t = s.tags
  const light = (k: string) => t[`seamark:light:${k}`] ?? t[`seamark:light:1:${k}`]
  const character = composeCharacter(t)
  const range = num(light('range'))
  const height = num(light('height'))
  const period = num(light('period'))
  const sectors = new Set(Object.keys(t).map((k) => k.match(/^seamark:light:(\d+):/)?.[1]).filter(Boolean)).size
  const lit = osmDate(t.start_date)
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Lighthouse · ${t.operator ?? 'charted light'}`} title={s.name ?? 'Unnamed light'} />
      {character ? (
        <LiveLamp character={character} />
      ) : (
        <p className="rounded-lg border border-hairline px-3 py-2.5 font-serif text-[0.95rem] italic text-muted">
          No light characteristic is charted for this tower{t['disused:man_made'] || t.ruins ? '; it is recorded as disused' : ''}.
        </p>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <Readout label="Range" value={range !== undefined ? `${range} nm` : '—'} sub={range !== undefined ? `${(range * 1.852).toFixed(1)} km` : undefined} />
        <Readout label="Light height" value={height !== undefined ? `${height} m` : '—'} sub={height !== undefined ? `${Math.round(height * 3.281)} ft` : undefined} />
        <Readout label="Period" value={period !== undefined ? `${period} s` : '—'} sub={light('group') ? `group ${light('group')}` : undefined} />
        <Readout label="Colour" value={(light('colour') ?? '—').replace(/;/g, ' / ')} sub={sectors > 1 ? `${sectors} sectors` : undefined} />
        <Readout label="Established" value={lit ?? '—'} />
        <Readout label="Tower" value={num(t.height) !== undefined ? `${num(t.height)} m` : '—'} />
      </div>
      <OsmSource id={s.id} />
      <WikiChapter selection={s} topic="lighthouse" numeral="I." />
      <Position lat={s.lat} lon={s.lng} />
    </article>
  )
}

/** A wreck from NOAA's Office of Coast Survey database, with its hydrographic notes. */
function NoaaWreckReading({ s }: { s: OsmSelection }) {
  const t = s.tags
  const depth = num(t['noaa:depth'])
  const unit = t['noaa:depth_unit']
  const history = t['noaa:history']
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow="Official NOAA charted wreck" title={s.name ?? (t['noaa:kind'] ? `Unnamed ${t['noaa:kind'].toLowerCase()}` : 'Unnamed wreck')} lede={t['noaa:kind']} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Year sunk" value={t['noaa:year_sunk'] ?? '—'} />
        <Readout label="Charted depth" value={depth !== undefined ? `${depth}` : '—'} sub={depth !== undefined ? (unit ? unit.toLowerCase() : 'units as NOAA records them') : undefined} />
      </div>
      {t['noaa:position_quality'] && (
        <p className="font-mono text-[0.68rem] text-faint">Position quality (NOAA): {t['noaa:position_quality']}</p>
      )}
      {history && (
        <section className="flex flex-col gap-2">
          <span className="kl-eyebrow">NOAA hydrographic history</span>
          <p className="whitespace-pre-line rounded-lg border border-hairline px-3 py-2.5 font-mono text-[0.78rem] leading-relaxed text-ink/90">{history}</p>
        </section>
      )}
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">
        From{' '}
        <a href="https://nauticalcharts.noaa.gov/data/wrecks-and-obstructions.html" target="_blank" rel="noopener noreferrer" className="kl-focus text-accent hover:underline">
          NOAA Office of Coast Survey
        </a>{' '}
        · Wrecks &amp; Obstructions database · not for navigation
      </p>
      <Position lat={s.lat} lon={s.lng} />
    </article>
  )
}

function OsmWreckReading({ s }: { s: OsmSelection }) {
  if (s.tags.source === 'noaa') return <NoaaWreckReading s={s} />
  const t = s.tags
  const lost = osmDate(t['wreck:date_sunk'])
  const depth = num(t['wreck:depth']) ?? num(t['seamark:wreck:value_of_sounding'])
  const category = WRECK_CATEGORY[t['seamark:wreck:category'] ?? ''] ?? t['seamark:wreck:category']
  const facts: [string, string | undefined][] = [
    ['Vessel type', t['wreck:type']],
    ['Cargo', t['wreck:cargo']],
    ['Visible at low tide', t['wreck:visible_at_low_tide'] ?? t['wreck:visible_at_high_tide']],
    ['Note', t.description ?? t.inscription],
  ]
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={t.historic === 'wreck' ? 'Historic wreck' : 'Charted wreck'} title={s.name ?? 'Unnamed wreck'} lede={category} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Lost" value={lost ?? t['wreck:date_sunk'] ?? '—'} />
        <Readout label="Depth" value={depth !== undefined ? `${depth} m` : '—'} sub={depth !== undefined ? `${Math.round(depth * 3.281)} ft` : undefined} />
      </div>
      {facts.some(([, v]) => v) && (
        <dl className="flex flex-col gap-1.5 rounded-lg border border-hairline px-3 py-2.5">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex flex-wrap gap-x-2">
                <dt className="kl-eyebrow">{k}</dt>
                <dd className="font-serif text-[0.98rem] text-ink">{v}</dd>
              </div>
            ))}
        </dl>
      )}
      <OsmSource id={s.id} />
      <WikiChapter selection={s} topic="wreck" numeral="I." />
      <Position lat={s.lat} lon={s.lng} />
    </article>
  )
}

const ISLAND_WORD = { island: 'Island', archipelago: 'Archipelago', cape: 'Historic cape' }

function OsmIslandReading({ s }: { s: OsmSelection }) {
  const kind = islandKind(s.tags)
  const ele = num(s.tags.ele)
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={ISLAND_WORD[kind]} title={s.name ?? 'Unnamed island'} />
      {(ele !== undefined || s.tags.population) && (
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Highest point" value={ele !== undefined ? `${ele} m` : '—'} />
          <Readout label="Population" value={s.tags.population ? Number(s.tags.population).toLocaleString() : '—'} />
        </div>
      )}
      <WikiChapter selection={s} topic="island" numeral="I." />
      <OsmSource id={s.id} />
      <Position lat={s.lat} lon={s.lng} />
    </article>
  )
}

const HERITAGE: Record<string, string> = { '1': 'World Heritage', '2': 'National monument', '3': 'Regional monument', '4': 'Local monument' }

const tidy = (v: string | undefined) => v?.replace(/_/g, ' ').replace(/;/g, ' · ')

function OsmLandmarkReading({ s }: { s: OsmSelection }) {
  const t = s.tags
  const kind = landmarkKind(t)
  const built = osmDate(t.start_date ?? t.construction_date)
  const facts: [string, string | undefined][] = [
    ['Built', built ?? undefined],
    ['Type', tidy(t.fortification_type ?? t.castle_type ?? t['seamark:harbour:category'] ?? t['ship:type'])],
    ['Defences', tidy(t.defensive_works)],
    ['Operator', t.operator],
    ['Berths', t.capacity],
    ['Lift', t['lock:height'] ? `${t['lock:height']} m` : undefined],
    ['Depth', t.depth ? `${t.depth} m` : undefined],
    ['Elevation', t.ele ? `${t.ele} m` : undefined],
    ['Heritage', t.heritage ? (HERITAGE[t.heritage] ?? `Protected (level ${t.heritage})`) : undefined],
    ['Reference', t.ref],
    ['Note', t.description],
  ]
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header
        eyebrow={`${landmarkSubtitle(t)} · nautical landmark`}
        title={s.name ?? 'Unnamed landmark'}
        lede={kind ? LANDMARK_LEDE[kind] : undefined}
        badge={<Model3DBadge model={coastalModel3d(s.id)} />}
      />
      {facts.some(([, v]) => v) && (
        <dl className="grid grid-cols-1 gap-1.5 rounded-lg border border-hairline px-3 py-2.5 sm:grid-cols-2">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex min-w-0 flex-wrap gap-x-2">
                <dt className="kl-eyebrow">{k}</dt>
                <dd className="min-w-0 break-words font-serif text-[0.98rem] text-ink">{v}</dd>
              </div>
            ))}
        </dl>
      )}
      <OsmSource id={s.id} />
      <Model3DCard key={`3d-o-${s.id}`} model={coastalModel3d(s.id)} />
      <WikiChapter selection={s} topic="landmark" numeral="I." />
      <Position lat={s.lat} lon={s.lng} />
    </article>
  )
}

const LANDMARK_LEDE: Record<LandmarkKind, string> = {
  fort: 'A coastal defence that watched these approaches.',
  harbour: 'A harbour, haven or marina on this coast.',
  lock: 'A lock that lifts vessels between two water levels.',
  canal: 'A ship canal cut to join two seas or waterways.',
  lightship: 'A light vessel or preserved ship.',
  hazard: 'A charted danger to navigation.',
  strait: 'A narrow passage between two seas or shores.',
}

function OsmReading({ s }: { s: OsmSelection }) {
  if (s.layer === 'landmark') return <OsmLandmarkReading s={s} />
  if (s.layer === 'lighthouse') return <OsmLighthouseReading s={s} />
  if (s.layer === 'wreck') return <OsmWreckReading s={s} />
  return <OsmIslandReading s={s} />
}

/* ------------------------------------------------------------ dispatcher */

function Reading({ selection, onSelect, shipsOn }: { selection: Selection; onSelect: Props['onSelect']; shipsOn: boolean }) {
  switch (selection.kind) {
    case 'point':
      return <PointReading lat={selection.lat} lng={selection.lng} onSelect={onSelect} />
    case 'lighthouse':
      return <LighthouseReading id={selection.id} />
    case 'wreck':
      return <WreckReading id={selection.id} onSelect={onSelect} />
    case 'pirate':
      return <PirateReading id={selection.id} />
    case 'maritime':
      return <MaritimeReading id={selection.id} onSelect={onSelect} />
    case 'waypoint':
      return <VoyageReading voyageId={selection.voyageId} index={selection.index} onSelect={onSelect} />
    case 'stream':
      return <StreamReading id={selection.id} />
    case 'ship':
      return <ShipReading id={selection.id} lat={selection.lat} lng={selection.lng} shipsOn={shipsOn} />
    case 'current':
      return <CurrentReading id={selection.id} lat={selection.lat} lng={selection.lng} />
    case 'osm':
      return <OsmReading s={selection} />
    case 'aircraft':
      return <AircraftReading s={selection} onSelect={onSelect} />
    case 'campaign':
      return <CampaignReading s={selection} onSelect={onSelect} />
    case 'nation':
      return <NationReading id={selection.id} onSelect={onSelect} />
  }
}

/* ------------------------------------------------------------ wartime dispatch */

const ARROW_LABEL: Record<ArrowType, string> = { offensive: 'Offensive', amphibious: 'Amphibious landing', 'naval-blockade': 'Naval blockade', retreat: 'Retreat' }
const STATUS_LABEL: Record<ControlStatus, string> = { core: 'Held', occupied: 'Occupied', contested: 'Contested' }

function inRing(lon: number, lat: number, ring: number[][]) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** The zone a point lies in on that date: occupied or contested ground before the core lands beneath it. */
function zoneAtPoint(phase: CampaignPhase, lon: number, lat: number) {
  const hits = phase.zones.features.filter((f) => f.geometry.coordinates.some((poly) => inRing(lon, lat, poly[0])))
  return hits.find((f) => f.properties.controlStatus !== 'core') ?? hits[0]
}

/** Scrolls the reading pane to the sky chart once it has drawn (as a tour stop does). */
function scrollToSkyChart() {
  let tries = 0
  const go = () => {
    const el = document.querySelector('svg[aria-label^="Sky chart"]')
    let pane = el?.parentElement ?? null
    while (pane && !/(auto|scroll)/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement
    if (!el || !pane) {
      if (++tries < 20) window.setTimeout(go, 200)
      return
    }
    const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop
    pane.scrollTo({ top: Math.max(0, Math.round(top - 64)), behavior: 'smooth' })
  }
  window.setTimeout(go, 150)
}

/** The Theater & Frontline Dispatch Card: a battle, a zone of control or a phase of a campaign. */
function CampaignReading({ s, onSelect }: { s: CampaignSelection; onSelect: Props['onSelect'] }) {
  const { campaign: c, phase, battle, zone } = campaignSubject(s)
  const active = useStore(activeCampaign)
  const shownPhase = useStore(campaignPhase)
  const skyReq = useStore(historicalSkyRequest)
  if (!c || !phase) return <Header eyebrow="Theater & Frontline Dispatch" title="Dispatch not found" />
  const held = zone ?? (battle ? zoneAtPoint(phase, battle.lon, battle.lat)?.properties : zoneAtPoint(phase, s.lng, s.lat)?.properties)
  const heldColor = held ? factionColor(c, held.faction) : undefined
  const onGlobe = active === c.id && shownPhase === phase.phaseId
  const key = selectionKey(s)
  const skyOn = !!key && skyReq === key
  const title = battle?.name ?? zone?.name ?? phase.title
  const date = battle?.dateLabel ?? phase.dateLabel
  const tb = turningBattle(phase)
  // The data files list battles as they were written, which is not always in
  // date order; show them chronologically and keep the original index for the pin.
  const orderedBattles = [...phase.keyBattles].sort((a, b) => a.isoDate.localeCompare(b.isoDate))
  const open = (i: number) => {
    const b = phase.keyBattles[i]
    onSelect({ kind: 'campaign', id: c.id, phaseId: phase.phaseId, battle: i, lng: b.lon, lat: b.lat })
  }
  return (
    <article className="flex flex-col gap-6 pb-6" data-campaign-dispatch={`${c.id}:${phase.phaseId}`}>
      <Header
        eyebrow={`Theater & Frontline Dispatch · ${c.short}`}
        title={title}
        emblem="battle"
        lede={
          <>
            <span className="font-mono text-[0.78rem] uppercase tracking-[0.12em] text-faint">
              {date} · {phase.title}
            </span>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5" style={heldColor ? { borderColor: `${heldColor}aa` } : undefined}>
          <span className="kl-eyebrow">Controlling power, {phase.dateLabel}</span>
          <span className="flex items-center gap-2 font-mono text-[0.98rem] font-medium text-ink">
            {heldColor && <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: heldColor }} />}
            {held ? factionLabel(c, held.faction) : 'Front line / open sea'}
          </span>
          {held && <span className="font-mono text-[0.7rem] text-faint">{STATUS_LABEL[held.controlStatus]} · {held.name}</span>}
        </div>
        <Readout label="Phase" value={`${phaseIndex(c, phase.phaseId) + 1} of ${c.phases.length}`} sub={phase.badge} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (!key) return
            historicalSkyRequest.set(key)
            scrollToSkyChart()
          }}
          aria-pressed={skyOn}
          className="kl-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-accent/60 px-4 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-ink hover:bg-accent-soft"
          data-sky-on-event-date
        >
          <span aria-hidden="true">✦</span> Sky on Event Date
        </button>
        {!onGlobe && (
          <button
            type="button"
            onClick={() => startCampaign(c.id, phase.phaseId)}
            className="kl-focus inline-flex min-h-[44px] items-center gap-2 rounded-full border border-hairline px-4 font-mono text-[0.72rem] uppercase tracking-[0.1em] text-muted hover:bg-accent-soft hover:text-ink"
          >
            ⚔ Show this phase on the globe
          </button>
        )}
      </div>
      {battle && <Chapter numeral="I." title="The Dispatch">{battle.dispatch}</Chapter>}
      <Chapter numeral={battle ? 'II.' : 'I.'} title="The Theater">
        {phase.strategicSummary}
      </Chapter>
      <section className="flex flex-col gap-2 border-t border-hairline pt-5" aria-label="Commanders">
        <span className="kl-eyebrow">Commanders</span>
        {phase.commanders.map((cm) => (
          <div key={cm.faction} className="flex items-start gap-2">
            <span aria-hidden="true" className="mt-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: factionColor(c, cm.faction) }} />
            <p className="font-serif text-[1rem] leading-relaxed text-ink/90">
              <span className="font-semibold">{factionLabel(c, cm.faction)}:</span> {cm.names.join(', ')}
            </p>
          </div>
        ))}
      </section>
      <section className="flex flex-col gap-2 border-t border-hairline pt-5" aria-label="Key battles of this phase">
        <span className="kl-eyebrow">Turning point · {phase.turningPointBattle}</span>
        {orderedBattles.map((b) => {
          const i = phase.keyBattles.indexOf(b)
          return (
          <button
            key={b.name}
            type="button"
            onClick={() => open(i)}
            aria-current={s.battle === i ? 'true' : undefined}
            className={`kl-focus flex min-h-[44px] w-full items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left hover:bg-accent-soft ${s.battle === i ? 'border-accent' : 'border-hairline'}`}
          >
            <span className="flex min-w-0 flex-col">
              <span className="kl-eyebrow">{b.dateLabel}{tb?.index === i ? ' · turning point' : ''}</span>
              <span className="truncate font-serif text-[1rem] text-ink">{b.name}</span>
            </span>
            <span aria-hidden="true" className="text-accent">⚔</span>
          </button>
          )
        })}
      </section>
      {phase.campaignArrows.features.length > 0 && (
        <section className="flex flex-col gap-1.5 border-t border-hairline pt-5" aria-label="Movements">
          <span className="kl-eyebrow">Movements on the map</span>
          <ul className="flex flex-col gap-1 font-serif text-[0.98rem] text-ink/90">
            {phase.campaignArrows.features.map((a, i) => (
              <li key={i} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-1.5 inline-block h-0.5 w-4 shrink-0" style={{ background: factionColor(c, a.properties.faction) }} />
                <span>
                  {a.properties.label} <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-faint">· {ARROW_LABEL[a.properties.type]}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="font-mono text-[0.68rem] leading-relaxed text-faint">{c.sources}</p>
    </article>
  )
}

/** Historic flights whose course passes within this distance of a live aircraft. */
const FLIGHT_NEAR_NM = 200

/** A live aircraft from OpenSky: its flight data, and the historic flights it is retracing. */
function AircraftReading({ s, onSelect }: { s: Extract<Selection, { kind: 'aircraft' }>; onSelect: Props['onSelect'] }) {
  const a = aircraftById.get(s.id)
  const lat = a?.lat ?? s.lat
  const lon = a?.lon ?? s.lng
  const altM = a?.altM ?? s.altM
  const speed = a?.speedKn ?? s.speedKn
  const track = a?.trackDeg ?? s.trackDeg
  const near = useMemo(
    () =>
      AVIATION_FLIGHTS.map((f) => {
        const { flown, lost } = flightLines(f)
        const path = [...flown, ...lost]
        return path.length ? { f, nm: nearestOnPath({ lat, lon }, path).nm } : null
      })
        .filter((x): x is { f: (typeof AVIATION_FLIGHTS)[number]; nm: number } => !!x && x.nm <= FLIGHT_NEAR_NM)
        .sort((x, y) => x.nm - y.nm),
    [lat, lon],
  )
  const callsign = (a?.callsign ?? s.callsign) || s.id.toUpperCase()
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`Live aircraft · ${a?.country ?? s.country}`} title={callsign} lede={`ICAO ${s.id.toUpperCase()} · OpenSky Network`} />
      <div className="grid grid-cols-2 gap-2">
        <Readout label="Altitude" value={`${Math.round(altM * 3.28084).toLocaleString()} ft`} sub={`${Math.round(altM).toLocaleString()} m`} />
        <Readout label="Groundspeed" value={speed === null ? '—' : `${speed} kn`} />
        <Readout label="Heading" value={track === null ? '—' : `${formatAzimuth(track)}`} sub={track === null ? undefined : compassPoint(track)} />
        <Readout label="Origin country" value={a?.country ?? s.country ?? '—'} />
      </div>
      {near.length > 0 && (
        <section className="flex flex-col gap-2" data-flight-crossovers>
          <span className="kl-eyebrow">Retracing history · within {FLIGHT_NEAR_NM} nm of a historic flight</span>
          <ul className="flex flex-col gap-1.5">
            {near.map(({ f, nm }) => {
              const first = AVIATION_STOPS.find((x) => x.flightId === f.id)
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    disabled={!first}
                    onClick={() => first && onSelect({ kind: 'maritime', id: first.id })}
                    className="kl-focus flex min-h-[44px] w-full flex-col items-start rounded-lg border border-hairline px-3 py-2 text-left hover:bg-accent-soft"
                  >
                    <span className="font-serif text-[0.98rem] text-ink">{f.name}</span>
                    <span className="font-mono text-[0.66rem] text-faint">
                      {f.span} · {f.aircraft} · course {Math.round(nm)} nm away
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Position as last reported · not for navigation</p>
      <Position lat={lat} lon={lon} />
    </article>
  )
}

/** Which readings show the astronomical tide: coastal places always; a tapped point only near a coast. */
function tideFor(s: Selection): 'always' | 'if-coastal' | null {
  switch (s.kind) {
    case 'lighthouse':
    case 'wreck':
    case 'pirate':
    case 'waypoint':
    case 'osm':
      return 'always'
    case 'maritime':
      // Myths stand on volcano rims and headlands as well as at sea.
      return findMaritime(s.id)?.myth ? 'if-coastal' : 'always'
    case 'point':
    case 'stream':
      return 'if-coastal'
    default:
      return null
  }
}

/** Where a Horizon Sightline can be taken from, and how high the eye stands. */
function sightFrom(s: Selection): { eyeM: number; skipKey: string | null } | null {
  switch (s.kind) {
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      return l ? { eyeM: l.focalPlaneM ?? l.heightM ?? 20, skipKey: `lighthouse:${l.id}` } : null
    }
    case 'osm': {
      if (s.layer === 'wreck') return null
      if (s.layer === 'landmark') {
        const h = parseFloat(s.tags.ele ?? '')
        const k = landmarkKind(s.tags)
        if (k === 'hazard' || k === 'strait' || k === 'lock') return null
        return { eyeM: Number.isFinite(h) && h > 0 ? Math.min(h + 10, 2000) : k === 'fort' ? 15 : 3, skipKey: `osm:${s.id}` }
      }
      const raw = s.layer === 'lighthouse' ? (s.tags['seamark:light:height'] ?? s.tags.height) : s.tags.ele
      const h = parseFloat(raw ?? '')
      return { eyeM: Number.isFinite(h) && h > 0 ? Math.min(h, 2000) : s.layer === 'lighthouse' ? 15 : 2, skipKey: `osm:${s.id}` }
    }
    case 'point':
    case 'pirate':
      return { eyeM: 2, skipKey: null }
    default:
      return null
  }
}

/**
 * The brass "Charted" stamp on a featured place, voyage leg or landmark: its
 * first-explored date, or "Newly charted" when this is the first opening.
 */
function ChartedStamp({ selection }: { selection: Selection }) {
  const log = useStore(visited)
  const key = visitKey(selection)
  // Read once, before this opening is logged, to tell a return visit from a first.
  const [before] = useState(() => (key ? visited.get()[key] : undefined))
  if (!key || !log[key]) return null
  const date = new Date(before ?? log[key]).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
  return (
    <div className="pointer-events-none flex justify-end">
      <span
        role="note"
        aria-label={before ? `Explored on ${date}` : 'Newly explored: added to your Atlas Progress'}
        className="kl-stamp inline-flex -rotate-3 items-center gap-1.5 rounded-md border-2 border-double px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-[0.16em]"
      >
        <span aria-hidden="true">✦</span>
        {before ? `Explored · ${date}` : 'Newly explored'}
      </span>
    </div>
  )
}

/** The scrolling pane that holds the reading (bottom sheet or side panel). */
function scrollPane(node: HTMLElement | null) {
  let pane = node?.parentElement ?? null
  while (pane && !/(auto|scroll)/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement
  return pane
}

export function ReadingContent(props: Props) {
  const { selection, onSelect, shipsOn } = props
  const root = useRef<HTMLDivElement>(null)
  // A moving ship keeps one reading; anything else is a new reading per selection.
  const readingId = !selection ? null : selection.kind === 'ship' ? `ship:${selection.id}` : JSON.stringify(selection)
  // A new reading opens at its top: the marker's own story first, the tide and sky below it.
  useLayoutEffect(() => {
    if (readingId) scrollPane(root.current)?.scrollTo({ top: 0 })
  }, [readingId])
  if (!selection) {
    return (
      <div className="flex flex-col gap-2 py-1">
        <span className="kl-eyebrow">The atlas awaits</span>
        <p className="font-serif text-[1.02rem] italic leading-relaxed text-muted">
          Touch a lantern, a wreck, a voyage stop, a camera — or any sea, shore or summit — to open its reading.
        </p>
      </div>
    )
  }
  const at = selectionPosition(selection, vesselStore.get)
  const sight = sightFrom(selection)
  // A moving ship only asks again for its place when it crosses into a new tenth of a degree.
  const fix = placeKey(at)
  return (
    <ReadingPlace.Provider value={fix}>
    <div ref={root} className="flex flex-col gap-1 pb-6">
      <ChartedStamp key={visitKey(selection) ?? 'none'} selection={selection} />
      {/* 1–2. Header, narrative, specs and gallery */}
      <Reading key={selection.kind === 'ship' ? `ship:${selection.id}` : undefined} selection={selection} onSelect={onSelect} shipsOn={shipsOn} />
      {/* 3. Place, physiography and historic sovereignty (a bare point carries it inside its reading) */}
      {fix && selection.kind !== 'point' && <ReadingLocation lat={fix.lat} lon={fix.lon} />}
      {/* 4. Nearby landmarks, lights and wrecks */}
      <div className="h-2" />
      <Crossovers {...props} selection={selection} />
      <div className="h-5" />
      <KeeperNote selection={selection} />
      {/* 5. The live instruments last: horizon sightline, tide, sky, moon and cloud */}
      {at && sight && (
        <div className="mt-6">
          <HorizonSightline
            key={JSON.stringify(selection)}
            lat={at.lat}
            lon={at.lon}
            defaultEyeM={sight.eyeM}
            skipKey={sight.skipKey}
            onSelect={props.onCrossover}
          />
        </div>
      )}
      {at && (
        <div className="mt-6">
          <Instruments selection={selection} lat={at.lat} lon={at.lon} />
        </div>
      )}
    </div>
    </ReadingPlace.Provider>
  )
}

/** The place card for any reading: waters, country, features, sovereignty and Wikipedia's history. */
function ReadingLocation({ lat, lon }: { lat: number; lon: number }) {
  const ctx = usePlace(lat, lon)
  return (
    <div className="mb-6">
      <PlaceCard ctx={ctx} onRetry={ctx.retry} lat={lat} lon={lon} />
    </div>
  )
}

/** The tide gauge and the Sky & Sea inspector, loaded on first use. */
function Instruments({ selection, lat, lon }: { selection: Selection; lat: number; lon: number }) {
  const sky = useModule(loadSky)
  const tide = useModule(loadTide)
  const key = JSON.stringify(selection)
  const want = tideFor(selection)
  if (!sky || (want && !tide)) {
    return <div className="h-40 animate-pulse rounded-xl border border-hairline bg-accent-soft/40" aria-label="Loading the instruments…" />
  }
  return (
    <>
      {want && tide && <tide.TideGaugeCard key={key} lat={lat} lon={lon} coastalOnly={want === 'if-coastal'} />}
      <sky.SkyInspector key={key} selection={selection} lat={lat} lon={lon} />
    </>
  )
}

/** A stable context value: a moving ship's clock only changes zone, not every fix. */
const places = new Map<string, { lat: number; lon: number }>()
function placeKey(at: { lat: number; lon: number } | null | undefined) {
  if (!at) return null
  const k = `${at.lat.toFixed(1)},${at.lon.toFixed(1)}`
  let v = places.get(k)
  if (!v) {
    v = { lat: at.lat, lon: at.lon }
    if (places.size > 500) places.clear()
    places.set(k, v)
  }
  return v
}
