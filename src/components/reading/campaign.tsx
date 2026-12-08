import { useStore } from '../../lib/persisted'
import { selectionKey, type CampaignSelection } from '../../state'
import { campaignSubject, factionColor, factionLabel, phaseIndex, turningBattle, type ArrowType, type CampaignPhase, type ControlStatus } from '../../data/wartime/wartimeCampaigns'
import { activeCampaign, campaignPhase, startCampaign } from '../../lib/wartime'
import { historicalSkyRequest } from '../../lib/skyOverlays'
import { type Props, scrollToSkyChart } from './helpers'
import { Chapter, Header, Readout } from './parts'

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

/** The Theater & Frontline Dispatch Card: a battle, a zone of control or a phase of a campaign. */
export function CampaignReading({ s, onSelect }: { s: CampaignSelection; onSelect: Props['onSelect'] }) {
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
