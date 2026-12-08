import { WW2_EUROPE } from './wartimeWW2Europe'
import { WW2_PACIFIC } from './wartimeWW2Pacific'
import { WW1 } from './wartimeWW1'
import { REVOLUTION } from './wartimeRevolution'
import { CIVIL_WAR } from './wartimeCivilWar'
import { ROME } from './wartimeRome'
import type { Campaign, CampaignPhase, Faction, KeyBattle } from './wartimeGeo'

export type {
  ArrowProps,
  ArrowType,
  Campaign,
  CampaignPhase,
  CampaignSide,
  ControlStatus,
  DatePrecision,
  Faction,
  FrontProps,
  KeyBattle,
  LonLat,
  PhaseCommanders,
  ZoneProps,
} from './wartimeGeo'

/**
 * Wartime Frontlines & Campaigns: six campaigns, each told in dated phases.
 * Every phase carries zones of control (MultiPolygon, with faction and
 * controlStatus 'core' | 'occupied' | 'contested'), frontlines (LineString),
 * campaign arrows (LineString, type 'offensive' | 'amphibious' |
 * 'naval-blockade' | 'retreat') and key battles with their dispatches.
 * The isoDate of a phase or battle feeds "Sky on Event Date".
 */
export const WARTIME_CAMPAIGNS: Campaign[] = [WW2_EUROPE, WW2_PACIFIC, WW1, REVOLUTION, CIVIL_WAR, ROME]

export const findCampaign = (id: string | null | undefined): Campaign | undefined => (id ? WARTIME_CAMPAIGNS.find((c) => c.id === id) : undefined)

export function findPhase(campaign: Campaign | undefined, phaseId: string | null | undefined): CampaignPhase | undefined {
  if (!campaign) return undefined
  return campaign.phases.find((p) => p.phaseId === phaseId) ?? campaign.phases[0]
}

export const phaseIndex = (campaign: Campaign, phaseId: string | null | undefined): number => Math.max(0, campaign.phases.findIndex((p) => p.phaseId === phaseId))

/** The phase's turning-point battle, or its first battle when the names differ. */
export function turningBattle(phase: CampaignPhase): { battle: KeyBattle; index: number } | undefined {
  if (!phase.keyBattles.length) return undefined
  const want = phase.turningPointBattle.toLowerCase()
  let i = phase.keyBattles.findIndex((b) => want.includes(b.name.toLowerCase()) || b.name.toLowerCase().includes(want))
  if (i < 0) {
    const words = want.split(/[^a-z]+/).filter((w) => w.length > 4)
    i = phase.keyBattles.findIndex((b) => words.some((w) => b.name.toLowerCase().includes(w)))
  }
  if (i < 0) i = 0
  return { battle: phase.keyBattles[i], index: i }
}

const FALLBACK: Record<Faction, string> = {
  allied: '#2B5B84',
  axis: '#8B2635',
  central: '#8B2635',
  contested: '#C9A13B',
  neutral: '#8E8A7E',
  continental: '#2B5B84',
  crown: '#8B2635',
  union: '#2F4F8F',
  confederacy: '#80575B',
  rome: '#66023C',
  'carthage-parthia-gaul': '#C8892B',
}

export const factionColor = (c: Campaign, f: Faction): string => c.palette[f] ?? FALLBACK[f]

const DEFAULT_LABELS: Partial<Record<Faction, string>> = { contested: 'Contested', neutral: 'Neutral' }

export function factionLabel(c: Campaign, f: Faction): string {
  const side = c.sides.find((s) => s.faction === f)
  return side?.label ?? c.labels?.[f] ?? DEFAULT_LABELS[f] ?? f
}

/** All battles of a campaign, with the phase they belong to. */
export function campaignBattles(c: Campaign): { phase: CampaignPhase; battle: KeyBattle; index: number }[] {
  return c.phases.flatMap((phase) => phase.keyBattles.map((battle, index) => ({ phase, battle, index })))
}

/** What a campaign dispatch is about: a battle, a zone of control, or the phase. */
export function campaignSubject(s: { id: string; phaseId: string; battle?: number; zone?: number }) {
  const campaign = findCampaign(s.id)
  const phase = findPhase(campaign, s.phaseId)
  const battle = s.battle != null ? phase?.keyBattles[s.battle] : undefined
  const zone = s.zone != null ? phase?.zones.features[s.zone]?.properties : undefined
  const title = battle?.name ?? zone?.name ?? phase?.title ?? 'Wartime dispatch'
  const subtitle = campaign && phase ? `${campaign.short} · ${battle?.dateLabel ?? phase.dateLabel}` : 'Wartime Frontlines'
  return { campaign, phase, battle, zone, title, subtitle }
}
