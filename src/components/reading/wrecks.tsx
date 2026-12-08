import { SHIPWRECKS } from '../../data/wrecks/shipwrecks'
import type { Waypoint, WreckSpecs } from '../../data/types'
import { VOYAGES } from '../../data/voyages/voyages'
import { isWaypoint } from '../../lib/curves'
import { MediaGallery } from '../MediaGallery'
import { Model3DBadge, Model3DCard } from '../Model3DCard'
import { CuratedLinks, WreckVideoCard } from '../WreckVideoCard'
import { VesselSilhouette } from '../VesselSilhouette'
import { galleryFor } from '../../utils/galleryQueries'
import type { Props } from './helpers'
import { Chapter, CrossLink, Epigraph, Header, Position, Readout } from './parts'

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

export function WreckReading({ id, onSelect }: { id: string; onSelect: Props['onSelect'] }) {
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
