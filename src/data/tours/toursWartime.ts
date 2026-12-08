import type { Selection } from '../../state'
import type { Tour, TourStop } from './voyageOfTheWeek'
import { turningBattle, WARTIME_CAMPAIGNS, type Campaign, type CampaignPhase } from '../wartime/wartimeCampaigns'

/**
 * The six Guided Wartime Tours (Tours › Wartime Campaigns): one stop per phase
 * of a campaign. Each stop flies to the theater, puts that phase of the campaign
 * on the globe (zones, frontlines and arrows) and opens the dispatch of its
 * turning-point battle in the reading.
 */

const NUMERALS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X']

const TITLES: Record<string, { title: string; subtitle: string }> = {
  'ww2-europe': { title: 'Blitzkrieg to Berlin', subtitle: 'The Second World War in Europe and North Africa, 1939–1945, in eight fronts' },
  'ww2-pacific': { title: 'The Pacific War', subtitle: 'Pearl Harbor, Midway, Guadalcanal, Leyte Gulf and the surrender, 1941–1945' },
  ww1: { title: 'The Western Front & Beyond', subtitle: 'The Great War from the Marne to the Armistice, 1914–1918' },
  'american-revolution': { title: 'The World Turned Upside Down', subtitle: 'The American Revolution from Lexington to the Treaty of Paris, 1775–1783' },
  'civil-war': { title: 'A House Divided', subtitle: 'The American Civil War from Fort Sumter to Appomattox, 1861–1865' },
  rome: { title: 'Rome Against the World', subtitle: 'From the First Punic War to Trajan’s furthest frontier, 264 BC–AD 117' },
}

function stopFor(c: Campaign, phase: CampaignPhase, i: number): TourStop {
  const tb = turningBattle(phase)
  const selection: Selection = tb
    ? { kind: 'campaign', id: c.id, phaseId: phase.phaseId, battle: tb.index, lng: tb.battle.lon, lat: tb.battle.lat }
    : { kind: 'campaign', id: c.id, phaseId: phase.phaseId, lng: phase.focus.center[0], lat: phase.focus.center[1] }
  return {
    chapter: NUMERALS[i] ?? String(i + 1),
    title: `${phase.dateLabel} · ${phase.title}`,
    narration: phase.strategicSummary,
    selection,
    zoom: phase.focus.zoom,
    campaign: { id: c.id, phase: phase.phaseId },
    center: phase.focus.center,
  }
}

export const tourIdFor = (campaignId: string) => `war-${campaignId}`

export const TOURS_WARTIME: Tour[] = WARTIME_CAMPAIGNS.map((c) => ({
  id: tourIdFor(c.id),
  title: TITLES[c.id]?.title ?? c.title,
  subtitle: TITLES[c.id]?.subtitle ?? c.span,
  stops: c.phases.map((p, i) => stopFor(c, p, i)),
}))

/** The span each wartime tour covers, for the directory's era line. */
export const WARTIME_TOUR_ERA: Record<string, string> = Object.fromEntries(WARTIME_CAMPAIGNS.map((c) => [tourIdFor(c.id), c.span]))
