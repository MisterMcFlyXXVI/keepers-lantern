import { findCampaign, findPhase, phaseIndex } from '../data/wartime/wartimeCampaigns'
import { bordersOn, bordersPlaying } from './historicBorders'
import { memoryStore } from './persisted'

/**
 * Wartime Frontlines & Campaigns: which campaign is on the globe, which phase
 * of it, and Play Campaign. While a campaign is active the floating year bar of
 * Historic Borders gives way to the Campaign Phase Scrubber, and the borders
 * themselves are set aside (and brought back on Exit Campaign), so the two
 * maps never draw over each other.
 */

/** The campaign on the globe (a WARTIME_CAMPAIGNS id), or null. */
export const activeCampaign = memoryStore<string | null>(null)
/** The phase shown (a phaseId of the active campaign). */
export const campaignPhase = memoryStore<string | null>(null)
/** Play Campaign is running: one phase every PLAY_STEP_MS. */
export const campaignPlaying = memoryStore<boolean>(false)
/** A camera move asked for by the controls; WartimeLayer flies there. */
export const campaignCamera = memoryStore<{ center: [number, number]; zoom: number; n: number } | null>(null)

export const PLAY_STEP_MS = 3500

let bordersWereOn = false
let cameraN = 0

function flyTo(campaignId: string, phaseId: string) {
  const phase = findPhase(findCampaign(campaignId), phaseId)
  if (phase) campaignCamera.set({ center: phase.focus.center, zoom: phase.focus.zoom, n: ++cameraN })
}

/** Puts a campaign on the globe at a phase (its first by default). */
export function startCampaign(id: string, phaseId?: string, opts: { fly?: boolean; play?: boolean } = {}) {
  const c = findCampaign(id)
  if (!c) return
  if (!activeCampaign.get()) {
    bordersWereOn = bordersOn.get()
    bordersPlaying.set(false)
    if (bordersWereOn) bordersOn.set(false)
  }
  const phase = findPhase(c, phaseId) ?? c.phases[0]
  activeCampaign.set(c.id)
  campaignPhase.set(phase.phaseId)
  campaignPlaying.set(opts.play ?? false)
  if (opts.fly !== false) flyTo(c.id, phase.phaseId)
}

/** Shows a phase of the active campaign. A hand on the controls stops Play Campaign. */
export function setCampaignPhase(phaseId: string, opts: { fly?: boolean; fromPlay?: boolean } = {}) {
  const id = activeCampaign.get()
  if (!id) return
  if (!opts.fromPlay) campaignPlaying.set(false)
  campaignPhase.set(phaseId)
  if (opts.fly !== false) flyTo(id, phaseId)
}

/** Moves one phase on (+1) or back (-1). Returns false at either end. */
export function stepCampaign(dir: 1 | -1, opts: { fromPlay?: boolean } = {}): boolean {
  const c = findCampaign(activeCampaign.get())
  if (!c) return false
  const i = phaseIndex(c, campaignPhase.get()) + dir
  if (i < 0 || i >= c.phases.length) return false
  setCampaignPhase(c.phases[i].phaseId, { fromPlay: opts.fromPlay })
  return true
}

/** Starts or pauses Play Campaign. At the last phase it starts over from the first. */
export function togglePlayCampaign() {
  if (campaignPlaying.get()) return campaignPlaying.set(false)
  const c = findCampaign(activeCampaign.get())
  if (!c) return
  if (phaseIndex(c, campaignPhase.get()) >= c.phases.length - 1) setCampaignPhase(c.phases[0].phaseId)
  campaignPlaying.set(true)
}

/** Takes the campaign off the globe and brings the borders back if they were on. */
export function exitCampaign() {
  if (!activeCampaign.get()) return
  campaignPlaying.set(false)
  activeCampaign.set(null)
  campaignPhase.set(null)
  if (bordersWereOn) bordersOn.set(true)
  bordersWereOn = false
}

/** Turning the borders on during a campaign ends the campaign (they share the year bar). */
bordersOn.subscribe(() => {
  if (bordersOn.get() && activeCampaign.get()) {
    bordersWereOn = false
    exitCampaign()
  }
})
