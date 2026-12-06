import tzlookup from '@photostructure/tz-lookup'
import { persistedStore } from './persisted'

/**
 * Which clock the forecast and twilight times are read in.
 * - local: the civil time zone of the place (IANA zone from tz-lookup, so national
 *   borders and daylight saving apply), formatted with Intl.DateTimeFormat. On the
 *   open sea tz-lookup gives the nautical zone (Etc/GMT±n, 15° wide).
 * - lmt: local mean (solar) time, UTC + longitude / 15 h, as the sky inspector uses.
 */
export type ClockMode = 'local' | 'lmt'

export const clockMode = persistedStore<ClockMode>('kl.clock', 'local', (v): v is ClockMode => v === 'local' || v === 'lmt')

export interface Clock {
  mode: ClockMode
  /** Short name of the clock: "UTC−5", "UTC+5:30", "LMT". */
  label: string
  /** The clock, spelled out for captions. */
  long: string
  hhmm: (ms: number) => string
  day: (ms: number) => string
  hour: (ms: number) => number
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

const wrapLon = (lon: number) => ((((lon + 180) % 360) + 360) % 360) - 180

/** The nautical zone offset for a longitude, in whole hours (−12 … +12). */
export function zoneHours(lon: number): number {
  return Math.max(-12, Math.min(12, Math.round(wrapLon(lon) / 15)))
}

/** IANA zone name for a position: political zones on land, nautical zones at sea. */
export function zoneAt(lat: number, lon: number): string {
  try {
    return tzlookup(Math.max(-90, Math.min(90, lat)), wrapLon(lon))
  } catch {
    const h = zoneHours(lon)
    return h === 0 ? 'Etc/GMT' : h > 0 ? `Etc/GMT-${h}` : `Etc/GMT+${-h}`
  }
}

interface Formatters {
  time: Intl.DateTimeFormat
  seconds: Intl.DateTimeFormat
  day: Intl.DateTimeFormat
  hour: Intl.DateTimeFormat
  offset: Intl.DateTimeFormat
  abbr: Intl.DateTimeFormat
}
const formatters = new Map<string, Formatters>()
function formattersFor(zone: string): Formatters {
  let f = formatters.get(zone)
  if (!f) {
    f = {
      time: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
      seconds: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }),
      day: new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'short' }),
      hour: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }),
      offset: new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }),
      abbr: new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'short' }),
    }
    formatters.set(zone, f)
  }
  return f
}

const part = (f: Intl.DateTimeFormat, ms: number) => f.formatToParts(ms).find((p) => p.type === 'timeZoneName')?.value ?? ''

/** "UTC−5", "UTC+5:30", "UTC+0" for a zone at an instant (daylight saving included). */
export function offsetLabel(zone: string, ms = Date.now()): string {
  const m = /GMT([+-])(\d\d):(\d\d)/.exec(part(formattersFor(zone).offset, ms))
  if (!m) return 'UTC+0'
  const h = Number(m[2])
  return `UTC${m[1] === '-' ? '−' : '+'}${h}${m[3] === '00' ? '' : `:${m[3]}`}`
}

/** Offset in minutes east of UTC for a zone at an instant. */
export function offsetMinutes(zone: string, ms = Date.now()): number {
  const m = /GMT([+-])(\d\d):(\d\d)/.exec(part(formattersFor(zone).offset, ms))
  if (!m) return 0
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3]))
}

/** A named abbreviation such as "EST" or "BST", or null where Intl only knows an offset. */
export function zoneAbbr(zone: string, ms = Date.now()): string | null {
  const a = part(formattersFor(zone).abbr, ms)
  return a && !/^(GMT|UTC)/.test(a) ? a : null
}

/** "America/New_York" → "New York"; nautical zones → "Nautical zone". */
export function zoneCity(zone: string): string {
  if (zone.startsWith('Etc/')) return 'Nautical zone'
  const last = zone.split('/').pop() ?? zone
  return last.replace(/_/g, ' ')
}

/** Wall-clock time in a zone: "14:05:09". */
export const wallClock = (zone: string, ms = Date.now()) => formattersFor(zone).seconds.format(ms)

export function clockFor(mode: ClockMode, lat: number, lon: number): Clock {
  if (mode === 'lmt') {
    const shift = (ms: number) => new Date(ms + (wrapLon(lon) / 15) * 3600_000)
    return {
      mode,
      label: 'LMT',
      long: 'local mean (solar) time',
      hhmm: (ms) => shift(ms).toISOString().slice(11, 16),
      day: (ms) => DAYS[shift(ms).getUTCDay()],
      hour: (ms) => shift(ms).getUTCHours(),
    }
  }
  const zone = zoneAt(lat, lon)
  const now = Date.now()
  const label = offsetLabel(zone, now)
  const abbr = zoneAbbr(zone, now)
  const f = formattersFor(zone)
  return {
    mode,
    label: abbr ? `${abbr} · ${label}` : label,
    long: `local clock (${zone.startsWith('Etc/') ? `nautical zone ${label}` : `${zone.replace(/_/g, ' ')}, ${label}`}, daylight saving included)`,
    hhmm: (ms) => f.time.format(ms),
    day: (ms) => f.day.format(ms),
    hour: (ms) => Number(f.hour.format(ms)) % 24,
  }
}
