import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { MARITIME_CATEGORY_LABEL, MARITIME_LANDMARKS } from '../data/places/maritimeLandmarks'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import type { Selection } from '../state'
import { isWaypoint } from './curves'

/**
 * "On This Day in Maritime History": every entry in the atlas with a day-exact
 * date (wrecks, pirate battles and captures, naval battles, sea mysteries,
 * cables, voyage stops, lighthouses), matched by calendar month and day as the
 * date is recorded (old dates stay in the calendar of their time).
 */

export interface DatedEvent {
  selection: Selection
  title: string
  /** What happened: "Lost", "Naval battle", "Beagle here". */
  what: string
  /** The date as the atlas writes it. */
  label: string
  month: number
  day: number
  /** Astronomical-style year for sorting (31 BC is −30). */
  year: number
  yearLabel: string
  lat: number
  lon: number
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const DAY_DATE = /(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?\s+(\d{1,4})(\s*BC)?/

function parseDay(text: string | number): { month: number; day: number; year: number; yearLabel: string } | null {
  const s = String(text)
  // A span ("3–5 Jun 1942") or "c." has no single day to keep.
  if (/–|—|\bto\b|\bc\.|circa/i.test(s)) return null
  const m = s.match(DAY_DATE)
  if (!m) return null
  const month = MONTHS.indexOf(m[2].toLowerCase()) + 1
  const day = Number(m[1])
  if (month < 1 || day < 1 || day > 31) return null
  const y = Number(m[3])
  const bc = !!m[4]
  return { month, day, year: bc ? 1 - y : y, yearLabel: bc ? `${y} BC` : String(y) }
}

let index: DatedEvent[] | null = null

/** Every day-dated entry in the atlas (built once). */
export function datedEvents(): DatedEvent[] {
  if (index) return index
  const out: DatedEvent[] = []
  const add = (selection: Selection, title: string, what: string, label: string | number, lat: number, lon: number) => {
    const d = parseDay(label)
    if (d) out.push({ selection, title, what, label: String(label), lat, lon, ...d })
  }
  for (const w of SHIPWRECKS) add({ kind: 'wreck', id: w.id }, w.name, /abandon/i.test(w.date) ? 'Abandoned' : 'Lost', w.date, w.lat, w.lon)
  for (const l of LIGHTHOUSES)
    add({ kind: 'lighthouse', id: l.id }, l.name, typeof l.built === 'number' ? 'First lit' : 'Built', l.built, l.lat, l.lon)
  for (const p of PIRATE_SITES) {
    if (p.kind === 'route') continue
    add({ kind: 'pirate', id: p.id }, p.name, p.kind === 'battle' ? 'Pirate battle' : 'Pirate history', p.era, p.lat, p.lon)
  }
  for (const m of MARITIME_LANDMARKS) add({ kind: 'maritime', id: m.id }, m.name, m.dateWhat || MARITIME_CATEGORY_LABEL[m.category], m.date, m.lat, m.lon)
  for (const v of VOYAGES) {
    v.route.filter(isWaypoint).forEach((wp, i) => add({ kind: 'waypoint', voyageId: v.id, index: i }, wp.name, `${v.ship}: ${v.name}`, wp.date, wp.lat, wp.lon))
  }
  index = out
  return out
}

/** Signed days from `from` to `to` around the calendar year (−182 … +182), ignoring the year. */
function dayOffset(from: { month: number; day: number }, to: { month: number; day: number }): number {
  // A leap reference year keeps 29 February.
  const a = Date.UTC(2000, from.month - 1, from.day)
  const b = Date.UTC(2000, to.month - 1, to.day)
  let d = Math.round((b - a) / 86_400_000)
  if (d > 183) d -= 366
  if (d < -183) d += 366
  return d
}

export interface Dispatch {
  month: number
  day: number
  /** True when at least two events fall on the day itself; otherwise the window widens to ±2 days. */
  exact: boolean
  events: (DatedEvent & { offset: number })[]
}

/** The day's events (or those within two days, when the day itself has fewer than two). */
export function dispatchFor(today: Date, max = 6): Dispatch {
  const t = { month: today.getMonth() + 1, day: today.getDate() }
  const all = datedEvents().map((e) => ({ ...e, offset: dayOffset(t, e) }))
  const exactly = all.filter((e) => e.offset === 0)
  const exact = exactly.length >= 2
  const pool = exact ? exactly : all.filter((e) => Math.abs(e.offset) <= 2)
  // Nearest day first, then oldest first.
  pool.sort((a, b) => Math.abs(a.offset) - Math.abs(b.offset) || a.offset - b.offset || a.year - b.year)
  return { ...t, exact, events: pool.slice(0, max) }
}

export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
