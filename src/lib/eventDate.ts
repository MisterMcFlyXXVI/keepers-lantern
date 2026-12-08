import { LIGHTHOUSES } from '../data/lights/lighthouses'
import { findMaritime } from '../data/places/maritimeLandmarks'
import { PIRATE_SITES } from '../data/pirates/pirates'
import { SHIPWRECKS } from '../data/wrecks/shipwrecks'
import { VOYAGES } from '../data/voyages/voyages'
import { campaignSubject } from '../data/wartime/wartimeCampaigns'
import type { Selection } from '../state'
import { isWaypoint } from './curves'
import { localSolar } from './sky'

/**
 * Turns the atlas's written dates ("10 Nov 1975", "Jun 1718", "c. 1848", 1791)
 * into a moment for the historical sky.
 *
 * - The hour is never recorded, so the sky is shown at 9 pm local mean solar time.
 * - A month without a day uses the 15th; a year alone uses 1 July.
 * - Dates before 15 Oct 1582 are read as Julian-calendar dates and converted.
 * - Spans ("1706–1718"), centuries and BC dates have no single night, so none is shown.
 */

export type DatePrecision = 'day' | 'month' | 'year'

export interface EventDate {
  /** The moment shown (UTC). */
  date: Date
  /** The date as the atlas records it. */
  label: string
  /** What happened on it, e.g. "Wrecked" or "First lit". */
  what: string
  precision: DatePrecision
  approximate: boolean
  /** Shown under the chart when the calendar needs a caveat. */
  note?: string
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

/** Julian Day Number of a Julian-calendar date. */
function julianCalendarJdn(y: number, m: number, d: number) {
  const a = Math.floor((14 - m) / 12)
  const yy = y + 4800 - a
  const mm = m + 12 * a - 3
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083
}

/** UTC midnight of a civil date, read as Julian before the Gregorian reform. */
function civilMidnightUtc(y: number, m: number, d: number): number {
  const gregorianStart = y > 1582 || (y === 1582 && (m > 10 || (m === 10 && d >= 15)))
  if (gregorianStart) {
    const t = new Date(0)
    t.setUTCFullYear(y, m - 1, d)
    t.setUTCHours(0, 0, 0, 0)
    return t.getTime()
  }
  return (julianCalendarJdn(y, m, d) - 2440588) * 86_400_000
}

export function parseEventDate(text: string | number, lon: number, what: string): EventDate | null {
  const label = String(text)
  const s = label.toLowerCase()
  if (/bc|century|centuries|–|—|-|\bto\b|\d{3,4}s\b/.test(s)) return null
  const approximate = /\bc\.|circa|about|≈/.test(s)
  const m = s.match(/(?:(\d{1,2})\s+)?(?:([a-z]{3})[a-z]*\.?\s+)?(\d{3,4})\b/)
  if (!m) return null
  const year = Number(m[3])
  const monthIdx = m[2] ? MONTHS.indexOf(m[2]) : -1
  if (m[2] && monthIdx < 0) return null
  const day = m[1] ? Number(m[1]) : undefined
  const precision: DatePrecision = day && monthIdx >= 0 ? 'day' : monthIdx >= 0 ? 'month' : 'year'
  const month = monthIdx >= 0 ? monthIdx + 1 : 7
  const dd = precision === 'day' ? day! : precision === 'month' ? 15 : 1

  const midnight = civilMidnightUtc(year, month, dd)
  const date = localSolar(new Date(midnight + 12 * 3600_000 - (lon / 15) * 3600_000), lon, 21)

  const notes: string[] = []
  if (precision === 'year') notes.push('Only the year is recorded: the sky is shown for 1 July.')
  if (precision === 'month') notes.push('Only the month is recorded: the sky is shown for the 15th.')
  if (year < 1582 || (year === 1582 && month < 10)) notes.push('Read as a Julian-calendar date, as recorded at the time.')
  else if (year < 1752 && precision === 'day')
    notes.push('English records of this era often used the Julian (Old Style) calendar, 10–11 days behind; the Moon’s phase may differ.')

  return { date, label, what, precision, approximate, note: notes.join(' ') || undefined }
}

/**
 * A date before the written form can carry it (an ancient battle): a proleptic
 * Julian date with an astronomical year (480 BC is -479), shown at 9 pm local
 * mean solar time like every other event.
 */
export function ancientEventDate(d: { year: number; month: number; day: number; note: string }, lon: number, label: string, what: string): EventDate {
  const midnight = (julianCalendarJdn(d.year, d.month, d.day) - 2440588) * 86_400_000
  const date = localSolar(new Date(midnight + 12 * 3600_000 - (lon / 15) * 3600_000), lon, 21)
  return { date, label, what, precision: 'day', approximate: true, note: d.note }
}

/**
 * A date written YYYY-MM-DD with an astronomical year (-0215 is 216 BCE), as the
 * wartime campaigns carry it. Before 15 Oct 1582 it is a Julian-calendar date.
 * A month-only date is shown for the 15th, a year-only date for 1 July.
 */
export function isoEventDate(iso: string, precision: DatePrecision, lon: number, label: string, what: string): EventDate | null {
  const m = iso.match(/^(-?\d+)-(\d\d)-(\d\d)$/)
  if (!m) return null
  const year = Number(m[1])
  const month = precision === 'year' ? 7 : Number(m[2])
  const day = precision === 'day' ? Number(m[3]) : precision === 'month' ? 15 : 1
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  const midnight = civilMidnightUtc(year, month, day)
  const date = localSolar(new Date(midnight + 12 * 3600_000 - (lon / 15) * 3600_000), lon, 21)
  const notes: string[] = []
  if (precision === 'year') notes.push('Only the year is recorded: the sky is shown for 1 July.')
  if (precision === 'month') notes.push('Only the month is recorded: the sky is shown for the 15th.')
  if (year < 1582 || (year === 1582 && month < 10)) notes.push('Read as a Julian-calendar date, as recorded at the time.')
  return { date, label, what, precision, approximate: precision !== 'day', note: notes.join(' ') || undefined }
}

const WRECK_VERB = (date: string) => (/abandon/i.test(date) ? 'Abandoned' : 'Lost')

/** The historical moment behind a selection, if it has one the sky can be shown for. */
export function eventDateFor(s: Selection): EventDate | null {
  switch (s.kind) {
    case 'lighthouse': {
      const l = LIGHTHOUSES.find((x) => x.id === s.id)
      return l ? parseEventDate(l.built, l.lon, 'First lit') : null
    }
    case 'wreck': {
      const w = SHIPWRECKS.find((x) => x.id === s.id)
      return w ? parseEventDate(w.date, w.lon, WRECK_VERB(w.date)) : null
    }
    case 'pirate': {
      const p = PIRATE_SITES.find((x) => x.id === s.id)
      if (!p || p.kind === 'route') return null
      return parseEventDate(p.era, p.lon, p.kind === 'battle' ? 'Battle' : 'Event')
    }
    case 'maritime': {
      const m = findMaritime(s.id)
      if (!m) return null
      if (m.ancient) return ancientEventDate(m.ancient, m.lon, m.date, m.dateWhat)
      if (m.eventDate) return isoEventDate(m.eventDate, 'day', m.lon, m.date, m.dateWhat)
      return parseEventDate(m.date, m.lon, m.dateWhat)
    }
    case 'waypoint': {
      const v = VOYAGES.find((x) => x.id === s.voyageId)
      const wp = v?.route.filter(isWaypoint)[s.index]
      return wp ? parseEventDate(wp.date, wp.lon, `${v!.ship} here`) : null
    }
    case 'osm': {
      if (s.layer === 'wreck') {
        const d = osmDate(s.tags['wreck:date_sunk'] ?? s.tags.start_date)
        return d ? parseEventDate(d, s.lng, 'Lost') : null
      }
      if (s.layer === 'lighthouse') {
        const d = osmDate(s.tags.start_date)
        return d ? parseEventDate(d, s.lng, 'First lit') : null
      }
      if (s.layer === 'landmark') {
        const d = osmDate(s.tags.start_date ?? s.tags.construction_date)
        return d ? parseEventDate(d, s.lng, 'Built') : null
      }
      return null
    }
    case 'campaign': {
      const { phase, battle } = campaignSubject(s)
      if (battle) return isoEventDate(battle.isoDate, battle.precision ?? 'day', battle.lon, battle.dateLabel, 'Battle')
      if (phase) return isoEventDate(phase.isoDate, phase.precision ?? 'day', s.lng, phase.dateLabel, phase.title)
      return null
    }
    default:
      return null
  }
}

/** OSM dates ("1912-04-15", "1912-04", "1912", "~1850") in the atlas's written form. */
export function osmDate(v: string | undefined): string | null {
  if (!v) return null
  const m = v.trim().match(/^(~|c\.\s*)?(\d{3,4})(?:-(\d{2}))?(?:-(\d{2}))?$/)
  if (!m) return null
  const month = m[3] ? MONTHS[Number(m[3]) - 1] : undefined
  if (m[3] && !month) return null
  const parts = [m[4] ? String(Number(m[4])) : '', month ? month[0].toUpperCase() + month.slice(1) : '', m[2]].filter(Boolean)
  return `${m[1] ? 'c. ' : ''}${parts.join(' ')}`
}

/** Whether a day can be looked up in the ERA5 reanalysis: it runs from 1940 to about five days ago. */
export const hasReanalysis = (d: Date) => d.getUTCFullYear() >= 1940 && d.getTime() < Date.now() - 6 * 86_400_000
