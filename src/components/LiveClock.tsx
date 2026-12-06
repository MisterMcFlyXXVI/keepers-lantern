import { useEffect, useState } from 'react'
import { offsetLabel, wallClock, zoneAbbr, zoneCity } from '../lib/clock'

/** One ticking second shared by every clock on screen. */
const subscribers = new Set<(ms: number) => void>()
let timer = 0
function subscribe(fn: (ms: number) => void) {
  subscribers.add(fn)
  if (!timer) timer = window.setInterval(() => subscribers.forEach((s) => s(Date.now())), 1000)
  return () => {
    subscribers.delete(fn)
    if (subscribers.size === 0) {
      window.clearInterval(timer)
      timer = 0
    }
  }
}

function useSecond(): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => subscribe(setNow), [])
  return now
}

/**
 * The wall-clock time now in an IANA zone, ticking every second, with its
 * abbreviation and UTC offset (daylight saving included).
 */
export function LiveClock({ zone, className = 'kl-badge', showCity = false }: { zone: string; className?: string; showCity?: boolean }) {
  const now = useSecond()
  const off = offsetLabel(zone, now)
  const abbr = zoneAbbr(zone, now)
  const time = wallClock(zone, now)
  const city = zoneCity(zone)
  return (
    <span
      className={`${className} tabular-nums`}
      data-zone={zone}
      data-offset={off}
      title={`${zone.startsWith('Etc/') ? `Nautical time zone ${off}` : zone.replace(/_/g, ' ')} · daylight saving included`}
      aria-label={`Local time ${time.slice(0, 5)}, ${abbr ? `${abbr}, ` : ''}${off}${showCity ? `, ${city}` : ''}`}
    >
      <svg viewBox="0 0 12 12" className="mr-1 inline-block h-[0.8em] w-[0.8em] -translate-y-px" aria-hidden="true">
        <circle cx="6" cy="6" r="5" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M6 3v3l2 1.4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
      <span aria-hidden="true">
        {time} {abbr ? `${abbr} · ` : ''}
        {off}
        {showCity && <span className="opacity-70"> · {city}</span>}
      </span>
    </span>
  )
}
