import { persistedStore } from './persisted'

/**
 * The Historic Era Slider: a global "up to this year" filter for the atlas's
 * dated layers (wrecks, voyages, lighthouses, pirate history, naval battles and
 * world wonders).
 * Off, every era shows.
 */

export const ERA_MIN = 1500
/** The present year: the slider runs from 1500 to today. */
export const ERA_MAX = new Date().getFullYear()

export const eraOn = persistedStore<boolean>('kl.era.on', false, (v): v is boolean => typeof v === 'boolean')
export const eraYear = persistedStore<number>(
  'kl.era.year',
  ERA_MAX,
  (v): v is number => typeof v === 'number' && Number.isFinite(v) && v >= ERA_MIN && v <= ERA_MAX,
)

/** The jump ticks under the slider: each sets the year to the end of its era. */
export const ERA_TICKS: { label: string; year: number }[] = [
  // The slider's floor: everything dated before 1500, the ancient and lost wonders among them.
  { label: 'Antiquity (Pre-1500)', year: ERA_MIN },
  { label: '1600s Age of Sail', year: 1699 },
  { label: '1715 Golden Age Piracy', year: 1715 },
  { label: '1805 Napoleonic Seas', year: 1805 },
  { label: '1850s Clipper & Lighthouse Era', year: 1859 },
  { label: '1914–1945 World Wars', year: 1945 },
]

/** The first year written in a date ("28 Jul 1609", "c. 1300", "480 BC", 1854), or null. */
export function firstYear(v: string | number | undefined): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (!v) return null
  const m = v.match(/(\d{1,4})(?:\s*(BCE?|BC))?/)
  if (!m) return null
  const y = Number(m[1])
  return m[2] ? -y : y
}

/** Whether a thing dated to `year` shows under the slider (undated things always do). */
export function inEra(year: number | null | undefined, on: boolean, limit: number): boolean {
  return !on || year === null || year === undefined || year <= limit
}
