import { useEffect, useState } from 'react'
import { MediaGallery } from '../MediaGallery'
import { Model3DBadge, Model3DCard } from '../Model3DCard'
import { osmGallery } from '../../utils/galleryQueries'
import { type OsmSelection } from '../../state'
import { osmDate } from '../../lib/eventDate'
import { fetchWikiSummary, type WikiSummary, type WikiTopic } from '../../lib/wikipedia'
import { islandKind } from '../../utils/globalIslands'
import { landmarkKind, landmarkSubtitle, type LandmarkKind } from '../../utils/globalNauticalLandmarks'
import { WRECK_CATEGORY } from '../../utils/globalShipwrecks'
import { composeCharacter } from '../../utils/globalLighthouses'
import { coastalModel3d } from '../../data/places/coastalLandmarks'
import { Header, LiveLamp, Position, Readout, RetryButton } from './parts'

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

export function OsmReading({ s }: { s: OsmSelection }) {
  if (s.layer === 'landmark') return <OsmLandmarkReading s={s} />
  if (s.layer === 'lighthouse') return <OsmLighthouseReading s={s} />
  if (s.layer === 'wreck') return <OsmWreckReading s={s} />
  return <OsmIslandReading s={s} />
}

/* ------------------------------------------------------------ dispatcher */
