import { persistedStore } from './persisted'

/**
 * Which clock the forecast and twilight times are read in.
 * - local: the standard time zone for the place's longitude (UTC ± whole hours),
 *   formatted with Intl.DateTimeFormat. No time-zone database is bundled, so
 *   national zone borders and daylight saving are not applied.
 * - lmt: local mean (solar) time, UTC + longitude / 15 h, as the sky inspector uses.
 */
export type ClockMode = 'local' | 'lmt'

export const clockMode = persistedStore<ClockMode>('kl.clock', 'local', (v): v is ClockMode => v === 'local' || v === 'lmt')

export interface Clock {
  mode: ClockMode
  /** Short name of the clock: "UTC−5", "UTC", "LMT". */
  label: string
  /** The clock, spelled out for captions. */
  long: string
  hhmm: (ms: number) => string
  day: (ms: number) => string
  hour: (ms: number) => number
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** The standard zone offset for a longitude, in whole hours (−12 … +12). */
export function zoneHours(lon: number): number {
  const l = ((((lon + 180) % 360) + 360) % 360) - 180
  return Math.max(-12, Math.min(12, Math.round(l / 15)))
}

const formatters = new Map<string, { time: Intl.DateTimeFormat; day: Intl.DateTimeFormat; hour: Intl.DateTimeFormat }>()
function formattersFor(zone: string) {
  let f = formatters.get(zone)
  if (!f) {
    f = {
      time: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
      day: new Intl.DateTimeFormat('en-GB', { timeZone: zone, weekday: 'short' }),
      hour: new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: 'numeric', hourCycle: 'h23' }),
    }
    formatters.set(zone, f)
  }
  return f
}

export function clockFor(mode: ClockMode, lon: number): Clock {
  if (mode === 'lmt') {
    const shift = (ms: number) => new Date(ms + (lon / 15) * 3600_000)
    return {
      mode,
      label: 'LMT',
      long: 'local mean (solar) time',
      hhmm: (ms) => shift(ms).toISOString().slice(11, 16),
      day: (ms) => DAYS[shift(ms).getUTCDay()],
      hour: (ms) => shift(ms).getUTCHours(),
    }
  }
  const h = zoneHours(lon)
  // IANA's Etc zones count the other way: Etc/GMT+5 is five hours behind UTC.
  const zone = h === 0 ? 'Etc/GMT' : h > 0 ? `Etc/GMT-${h}` : `Etc/GMT+${-h}`
  const label = h === 0 ? 'UTC' : `UTC${h > 0 ? '+' : '−'}${Math.abs(h)}`
  const f = formattersFor(zone)
  return {
    mode,
    label,
    long: `local clock (${label}, the standard zone for this longitude; national borders and daylight saving not applied)`,
    hhmm: (ms) => f.time.format(ms),
    day: (ms) => f.day.format(ms),
    hour: (ms) => Number(f.hour.format(ms)) % 24,
  }
}
