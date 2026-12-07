import { persistedStore } from './persisted'

/**
 * The Historic Era Slider: a global "up to this year" filter for the atlas's
 * dated layers (wrecks, voyages, lighthouses, pirate history, naval battles and
 * world wonders). Off, every era shows.
 *
 * The slider runs from 3000 BC to today on a broken scale: the long stretch
 * before 1500 is squeezed into the first part of the track in 25-year steps,
 * so the Age of Sail and after keep year-by-year room. Years are historical:
 * -2560 is 2560 BC (there is no year 0 to land on but the BC/AD joint).
 */

/** The earliest year on the slider (3000 BC). */
export const ERA_MIN = -3000
/** Where the compressed ancient stretch meets the year-by-year scale. */
export const ERA_SPLIT = 1500
/** The present year: the slider runs to today. */
export const ERA_MAX = new Date().getFullYear()
/** The share of the track given to ERA_MIN–ERA_SPLIT. */
export const ERA_ANCIENT_SHARE = 0.22
const ANCIENT_STEP = 25
/** The slider's raw positions run 0–ERA_POSITIONS. */
export const ERA_POSITIONS = 1000

/** A year as a fraction (0–1) of the way along the broken scale. */
export function eraFraction(year: number): number {
  const y = Math.min(ERA_MAX, Math.max(ERA_MIN, year))
  if (y <= ERA_SPLIT) return ((y - ERA_MIN) / (ERA_SPLIT - ERA_MIN)) * ERA_ANCIENT_SHARE
  return ERA_ANCIENT_SHARE + ((y - ERA_SPLIT) / (ERA_MAX - ERA_SPLIT)) * (1 - ERA_ANCIENT_SHARE)
}

/** The slider's raw position for a year. */
export const yearToEraPosition = (year: number) => Math.round(eraFraction(year) * ERA_POSITIONS)

/** The year at a raw slider position: 25-year steps before 1500, single years after. */
export function eraPositionToYear(pos: number): number {
  const f = Math.min(1, Math.max(0, pos / ERA_POSITIONS))
  if (f <= ERA_ANCIENT_SHARE) {
    const y = ERA_MIN + (f / ERA_ANCIENT_SHARE) * (ERA_SPLIT - ERA_MIN)
    return Math.min(ERA_SPLIT, Math.round(y / ANCIENT_STEP) * ANCIENT_STEP)
  }
  return Math.round(ERA_SPLIT + ((f - ERA_ANCIENT_SHARE) / (1 - ERA_ANCIENT_SHARE)) * (ERA_MAX - ERA_SPLIT))
}

/** A slider year as written: "2500 BC", "AD 80", "1715". */
export function formatEraYear(year: number): string {
  if (year <= 0) return `${Math.abs(year) || 1} BC`
  if (year < 1000) return `AD ${year}`
  return String(year)
}

export const eraOn = persistedStore<boolean>('kl.era.on', false, (v): v is boolean => typeof v === 'boolean')
export const eraYear = persistedStore<number>(
  'kl.era.year',
  ERA_MAX,
  (v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= ERA_MIN && v <= ERA_MAX,
)

/** The jump ticks under the slider: each sets the year to the end of its era. */
export const ERA_TICKS: { label: string; year: number }[] = [
  { label: '2500 BC Pyramid Age', year: -2500 },
  { label: '400 BC Classical World', year: -400 },
  // Everything dated before 1500, the ancient and lost wonders among them.
  { label: 'Antiquity (Pre-1500)', year: 1499 },
  { label: '1600s Age of Sail', year: 1699 },
  { label: '1715 Golden Age Piracy', year: 1715 },
  { label: '1805 Napoleonic Seas', year: 1805 },
  { label: '1850s Clipper & Lighthouse Era', year: 1859 },
  { label: '1914–1945 World Wars', year: 1945 },
]

/**
 * The first year written in a date ("28 Jul 1609", "21 Oct 1805", "c. 1300", "480 BC",
 * "AD 79", 1854), or null. A day of the month is never taken for a year: a BC year is
 * read first, then the first three- or four-digit number, then an AD/CE year.
 */
export function firstYear(v: string | number | undefined): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (!v) return null
  const bc = v.match(/\b(\d{1,4})\s*(?:BCE|BC)\b/)
  const full = v.match(/\b(\d{3,4})\b/)
  // A BC year counts when it comes before any full year ("480 BC–AD 1571"), not after ("1805 … 50 BC").
  if (bc && (!full || (bc.index ?? 0) <= (full.index ?? 0))) return -Number(bc[1])
  if (full) return Number(full[1])
  const ad = v.match(/\b(?:AD|CE)\s*(\d{1,4})\b|\b(\d{1,4})\s*(?:AD|CE)\b/)
  if (ad) return Number(ad[1] ?? ad[2])
  const century = v.match(/\b(\d{1,2})(?:st|nd|rd|th)[\s-]+century(\s*BCE?)?/i)
  if (century) return century[2] ? -Number(century[1]) * 100 : (Number(century[1]) - 1) * 100
  return null
}

/** Whether a thing dated to `year` shows under the slider (undated things always do). */
export function inEra(year: number | null | undefined, on: boolean, limit: number): boolean {
  return !on || year === null || year === undefined || year <= limit
}
