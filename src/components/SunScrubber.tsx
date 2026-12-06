import { useEffect, useState } from 'react'
import { useStore } from '../lib/persisted'
import { sunTime } from '../lib/sunlight'

const pad = (n: number) => String(n).padStart(2, '0')
const DAY_FMT = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })

/** The minute ticking over, for the live position of the scrubber. */
function useMinute() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

/**
 * Time-of-Day Scrubber: 24 hours of today (UTC) in five-minute steps. Moving it
 * redraws the twilight bands and night lights for that instant; Reset to Live
 * returns to the clock.
 */
export function SunScrubber({ compact = false }: { compact?: boolean }) {
  const picked = useStore(sunTime)
  const now = useMinute()
  const at = picked ?? now
  const dayStart = Math.floor(at / 86_400_000) * 86_400_000
  const minutes = Math.round((at - dayStart) / 60_000)
  const d = new Date(at)
  const label = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`
  const live = picked === null

  return (
    <div className={`flex flex-col gap-1.5 ${compact ? '' : 'pl-11 pr-1'}`} data-sun-scrubber>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[0.68rem] tabular-nums text-ink" aria-live="polite">
          {live ? (
            <>
              <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-[#E5484D] align-middle" aria-hidden="true" />
              Live · {label}
            </>
          ) : (
            <>
              Sun at {label} · {DAY_FMT.format(d)}
            </>
          )}
        </span>
        <button
          type="button"
          onClick={() => sunTime.set(null)}
          disabled={live}
          className="kl-touch kl-focus rounded-full border border-accent px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent hover:bg-accent-soft disabled:border-line disabled:text-faint disabled:opacity-60"
        >
          Reset to Live
        </button>
      </div>
      <input
        type="range"
        min={0}
        max={1435}
        step={5}
        value={minutes - (minutes % 5)}
        onChange={(e) => sunTime.set(dayStart + Number(e.target.value) * 60_000)}
        aria-label="Time of day for the sunlight, UTC"
        aria-valuetext={`${label}${live ? ', live' : ''}`}
        className="kl-range kl-sun-range w-full"
      />
      <div className="flex justify-between font-mono text-[0.55rem] text-faint" aria-hidden="true">
        <span>00:00</span>
        <span>06:00</span>
        <span>12:00</span>
        <span>18:00</span>
        <span>24:00</span>
      </div>
    </div>
  )
}
