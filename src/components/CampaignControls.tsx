import type { CSSProperties } from 'react'
import type { CatalogEntry } from '../data/catalogRegistry'
import { factionColor, findCampaign, findPhase, phaseIndex, WARTIME_CAMPAIGNS, type Campaign } from '../data/wartime/wartimeCampaigns'
import { useStore } from '../lib/persisted'
import { activeCampaign, campaignPhase, campaignPlaying, exitCampaign, setCampaignPhase, startCampaign, stepCampaign, togglePlayCampaign } from '../lib/wartime'

/**
 * The controls of Wartime Frontlines & Campaigns:
 * - WartimeCampaignsPanel, the section in Explore & Layers › Time & Maps with a
 *   pill for each campaign;
 * - CampaignScrubberBar, the floating bar at the bottom of the globe. It takes
 *   the place of the Historic Borders year bar while a campaign is active
 *   (HistoricYearScrubberBar steps aside), in the same spot and the same glass.
 */

const BRASS = '#C8A252'
const FRONT_RED = '#D94E34'

const pill = (on: boolean) =>
  `kl-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 font-mono text-[0.66rem] uppercase tracking-[0.08em] transition-colors ${
    on ? 'border-accent bg-accent text-on-accent' : 'border-hairline text-muted hover:bg-accent-soft hover:text-ink'
  }`

/** The Time & Maps section: one pill per campaign; the active one ends it. */
export function WartimeCampaignsPanel({ entry }: { entry: CatalogEntry }) {
  const active = useStore(activeCampaign)
  const phaseId = useStore(campaignPhase)
  const c = findCampaign(active)
  const phase = findPhase(c, phaseId)
  return (
    <section className="flex flex-col gap-2 px-1 pb-1" aria-label={entry.label} data-wartime-panel>
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-[1rem] text-ink">
          <span aria-hidden="true" style={{ color: BRASS }}>
            ⚔
          </span>{' '}
          {entry.label} ({entry.count})
        </span>
        <span className="font-mono text-[0.62rem] leading-snug text-faint">{entry.hint}</span>
      </div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Choose a campaign">
        {WARTIME_CAMPAIGNS.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === active}
            onClick={() => (x.id === active ? exitCampaign() : startCampaign(x.id))}
            className={pill(x.id === active)}
            title={`${x.title} · ${x.span}`}
            data-campaign-pill={x.id}
          >
            {x.short}
          </button>
        ))}
      </div>
      {c && phase && (
        <p className="font-mono text-[0.62rem] leading-snug text-muted">
          {c.title} · {c.span} · showing {phase.dateLabel}, {phase.title}. Step the phases with the bar at the foot of the globe; tap a battle or a zone for its dispatch.
        </p>
      )}
    </section>
  )
}

/** A small swatch for the legend: solid, hatched, or a dashed front. */
function Swatch({ kind, color }: { kind: 'fill' | 'hatch' | 'front'; color: string }) {
  const style: CSSProperties =
    kind === 'fill'
      ? { background: `${color}99`, border: `1px solid ${color}` }
      : kind === 'hatch'
        ? { background: `repeating-linear-gradient(135deg, ${color}cc 0 2px, transparent 2px 5px)`, border: `1px solid ${color}88` }
        : { background: `repeating-linear-gradient(90deg, ${FRONT_RED} 0 5px, transparent 5px 8px)`, boxShadow: `0 0 0 2px ${BRASS}55`, height: 3, marginTop: 4 }
  return <span aria-hidden="true" className="inline-block h-2.5 w-4 shrink-0 rounded-[2px]" style={style} />
}

/** The Faction Legend Pill: the two sides, occupied ground and the frontline. */
function FactionLegend({ c }: { c: Campaign }) {
  const [a, b] = c.sides
  const items: { label: string; kind: 'fill' | 'hatch' | 'front'; color: string }[] = [
    { label: a.label, kind: 'fill', color: factionColor(c, a.faction) },
    { label: b.label, kind: 'fill', color: factionColor(c, b.faction) },
    { label: 'Occupied', kind: 'hatch', color: factionColor(c, b.faction) },
    { label: 'Frontline', kind: 'front', color: FRONT_RED },
  ]
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-full border border-hairline px-3 py-1" aria-label="Faction legend" data-faction-legend>
      {items.map((i) => (
        <span key={i.label} className="inline-flex items-center gap-1.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] text-muted">
          <Swatch kind={i.kind} color={i.color} />
          {i.label}
        </span>
      ))}
    </div>
  )
}

const ctrl =
  'kl-focus inline-flex min-h-[44px] items-center justify-center gap-1 rounded-full border border-hairline px-3 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-ink hover:bg-accent-soft disabled:opacity-40'

/** The Campaign Phase Scrubber: title and phase badge, Prev / Play / Next, the phase nodes, the legend and Exit. */
export function CampaignScrubberBar({ isDesktop, drawerOpen }: { isDesktop: boolean; drawerOpen: boolean }) {
  const active = useStore(activeCampaign)
  const phaseId = useStore(campaignPhase)
  const playing = useStore(campaignPlaying)
  const c = findCampaign(active)
  const phase = findPhase(c, phaseId)
  if (!c || !phase) return null
  const i = phaseIndex(c, phase.phaseId)
  const last = c.phases.length - 1
  const style: CSSProperties = isDesktop
    ? { left: drawerOpen ? 'calc((100vw - 468px) / 2)' : '50%', bottom: 'calc(var(--kl-ded-h, 0px) + 24px)', transform: 'translateX(-50%)', width: 'min(640px, calc(100vw - 520px))', minWidth: 440 }
    : { left: 12, right: 12, bottom: 'calc(var(--kl-bottom-h, calc(var(--kl-ded-h, 0px) + env(safe-area-inset-bottom, 0px))) + 64px)' }
  return (
    <div
      role="region"
      aria-label="Campaign Phase Scrubber"
      className="kl-glass fixed z-[24] flex flex-col gap-1.5 rounded-2xl px-3 pb-2 pt-1.5"
      style={{ ...style, borderColor: `${BRASS}99` }}
      data-campaign-scrubber
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="font-mono text-[0.56rem] uppercase tracking-[0.14em] text-faint">⚔ Wartime Campaign · Phase {i + 1} of {c.phases.length}</span>
          <span className="truncate font-serif text-[0.98rem] leading-tight text-ink" aria-live="polite">
            {c.short} · {phase.dateLabel} — <span style={{ color: BRASS }}>{phase.badge}</span>
          </span>
        </div>
        <button type="button" onClick={exitCampaign} className={`${ctrl} shrink-0 text-muted`} aria-label="Exit the campaign" data-exit-campaign>
          ✕ Exit Campaign
        </button>
      </div>

      {/* The phase nodes along the timeline */}
      <div className="relative flex items-start justify-between px-2 pt-1" role="group" aria-label="Campaign phases">
        <span aria-hidden="true" className="absolute left-4 right-4 top-[22px] h-px" style={{ background: `${BRASS}66` }} />
        <span
          aria-hidden="true"
          className="absolute left-4 top-[22px] h-px transition-[width] duration-500"
          style={{ background: BRASS, width: last ? `calc((100% - 2rem) * ${i / last})` : 0 }}
        />
        {c.phases.map((p, k) => {
          const on = k === i
          return (
            <button
              key={p.phaseId}
              type="button"
              onClick={() => setCampaignPhase(p.phaseId)}
              aria-current={on ? 'step' : undefined}
              aria-label={`${p.dateLabel}: ${p.title}`}
              title={`${p.dateLabel} · ${p.title}`}
              className="kl-focus relative flex min-h-[44px] min-w-[36px] flex-col items-center gap-1"
            >
              <span
                aria-hidden="true"
                className="block rounded-full border-2 transition-all"
                style={{
                  width: on ? 13 : 9,
                  height: on ? 13 : 9,
                  marginTop: on ? 16 : 18,
                  borderColor: BRASS,
                  background: k <= i ? BRASS : '#0B131E',
                  boxShadow: on ? `0 0 0 3px ${BRASS}44` : undefined,
                }}
              />
              <span className={`font-mono text-[0.54rem] tabular-nums ${on ? 'text-ink' : 'text-faint'} ${!on && !isDesktop ? 'sr-only' : ''}`}>{p.dateLabel}</span>
            </button>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => stepCampaign(-1)} disabled={i === 0} className={ctrl} aria-label="Previous phase">
            ◀ {isDesktop ? 'Prev Phase' : 'Prev'}
          </button>
          <button
            type="button"
            onClick={togglePlayCampaign}
            aria-pressed={playing}
            className={`${ctrl} ${playing ? 'border-accent bg-accent text-on-accent' : 'border-accent/60'}`}
            data-play-campaign
          >
            {playing ? '❚❚ Pause' : '▶ Play Campaign'}
          </button>
          <button type="button" onClick={() => stepCampaign(1)} disabled={i === last} className={ctrl} aria-label="Next phase">
            {isDesktop ? 'Next Phase' : 'Next'} ▶
          </button>
        </div>
        <FactionLegend c={c} />
      </div>
    </div>
  )
}
