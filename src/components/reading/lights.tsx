import { LIGHTHOUSES, lightState } from '../../data/lights/lighthouses'
import type { Lighthouse } from '../../data/types'
import { MediaGallery } from '../MediaGallery'
import { Model3DBadge, Model3DCard } from '../Model3DCard'
import { galleryFor } from '../../utils/galleryQueries'
import { Chapter, Epigraph, Header, LiveLamp, Position, Readout, ThenVsNowPanel } from './parts'
import { EYE_M, horizonNm } from './helpers'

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

export function LighthouseReading({ id }: { id: string }) {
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
