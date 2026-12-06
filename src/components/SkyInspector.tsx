import { useMemo, useState } from 'react'
import { eventDateFor, type EventDate } from '../lib/eventDate'
import { compassPoint } from '../lib/format'
import { readSky, tonight, type SkyReading } from '../lib/sky'
import type { Selection } from '../state'
import { CelestialDome, MoonGlyph } from './CelestialDome'
import { SkyForecast } from './SkyForecast'
import { useConditions } from '../hooks/useConditions'
import { Telemetry } from './WeatherTelemetry'

/* ================================================================ inspector */

function MoonPanel({ sky }: { sky: SkyReading }) {
  return (
    <div className="flex items-center gap-4 rounded-lg border border-hairline px-3 py-3">
      <svg viewBox="-24 -24 48 48" className="h-14 w-14 shrink-0" aria-hidden="true">
        <MoonGlyph phaseAngle={sky.moon.phaseAngle} illumination={sky.moon.illumination} r={21} />
      </svg>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="kl-eyebrow">Moon</span>
        <span className="font-display text-[1.2rem] font-semibold leading-tight text-ink">{sky.moon.phaseName}</span>
        <span className="font-mono text-[0.7rem] tabular-nums text-faint">
          {Math.round(sky.moon.illumination * 100)}% illuminated ·{' '}
          {sky.moon.alt > 0 ? `up, ${sky.moon.alt.toFixed(0)}° high in the ${compassPoint(sky.moon.az)}` : 'below the horizon'}
        </span>
      </div>
    </div>
  )
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const GREGORIAN_START = Date.UTC(1582, 9, 15)

/**
 * The calendar day of a moment. Before the Gregorian reform (15 Oct 1582) the
 * day is given in the Julian calendar, as the atlas's old dates are written;
 * ISO strings would silently shift them to the proleptic Gregorian calendar.
 */
function civilDay(local: Date): string {
  if (local.getTime() >= GREGORIAN_START) return local.toISOString().slice(0, 10)
  const jdn = Math.floor(local.getTime() / 86_400_000) + 2440588
  const c = jdn + 32082
  const dd = Math.floor((4 * c + 3) / 1461)
  const e = c - Math.floor((1461 * dd) / 4)
  const m = Math.floor((5 * e + 2) / 153)
  const day = e - Math.floor((153 * m + 2) / 5) + 1
  const month = m + 3 - 12 * Math.floor(m / 10)
  const year = dd - 4800 + Math.floor(m / 10)
  return `${day} ${MON[month - 1]} ${year > 0 ? year : `${1 - year} BC`} (Julian)`
}

function whenText(d: Date, lon: number) {
  const local = new Date(d.getTime() + (lon / 15) * 3600_000)
  const day = civilDay(local)
  const hm = local.toISOString().slice(11, 16)
  return `${day} · ${hm} local mean time · ${d.toISOString().slice(11, 16)} UTC`
}

interface Props {
  selection: Selection
  lat: number
  lon: number
}

/** The Universal Sky, Clouds & Celestial Inspector for any position. */
export function SkyInspector({ selection, lat, lon }: Props) {
  const lng = ((((lon + 180) % 360) + 360) % 360) - 180
  const event: EventDate | null = useMemo(() => eventDateFor(selection), [selection])
  const [mode, setMode] = useState<'tonight' | 'historical'>('tonight')
  const [now] = useState(() => new Date())
  const historical = mode === 'historical' && !!event
  const date = useMemo(() => (historical ? event!.date : tonight(lat, lng, now)), [historical, event, lat, lng, now])
  const sky = useMemo(() => readSky(lat, lng, date), [lat, lng, date])
  const weather = useConditions(lat, lng)

  return (
    <section className="flex flex-col gap-5 border-t border-hairline pt-5" aria-label="Sky and sea inspector">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-[1.05rem] font-semibold text-accent">✧</span>
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Sky &amp; Sea</h3>
      </div>

      <div className="flex flex-col gap-3">
        <span className="kl-eyebrow">Cloud decks &amp; sea state · now</span>
        <Telemetry w={weather} />
      </div>

      <div className="flex flex-col gap-3">
        <span className="kl-eyebrow">Next 48 hours · cloud, wind, visibility &amp; darkness</span>
        <SkyForecast hourly={weather.state === 'ok' ? weather.c.hourly : weather.state === 'error' ? [] : null} lat={lat} lon={lng} />
      </div>

      <div className="flex flex-col gap-3">
        <span className="kl-eyebrow">Navigation dome</span>
        {event && (
          <div role="radiogroup" aria-label="Time-Travel Sky" className="grid grid-cols-2 gap-1 rounded-full border border-line p-1">
            {(
              [
                ['tonight', 'Tonight’s Sky', 'at this coordinate'],
                ['historical', 'Historical Sky', `${event.approximate ? 'c. ' : ''}${event.label.replace(/^c\.\s*/i, '')}`],
              ] as const
            ).map(([id, label, sub]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={mode === id}
                onClick={() => setMode(id)}
                className={`kl-touch kl-focus flex min-w-0 flex-col items-center justify-center rounded-full px-3 py-1 leading-tight transition-colors ${
                  mode === id ? 'bg-accent text-on-accent' : 'text-ink hover:bg-accent-soft'
                }`}
              >
                <span className="font-mono text-[0.62rem] uppercase tracking-[0.1em]">{label}</span>
                <span className="max-w-full truncate font-serif text-[0.8rem] italic opacity-80">{sub}</span>
              </button>
            ))}
          </div>
        )}
        <p className="font-serif text-[0.95rem] italic text-muted">
          {historical
            ? `${event!.what} ${event!.approximate ? 'about ' : ''}${event!.label}: the sky over this position that night.`
            : 'Tonight’s sky at this coordinate.'}
        </p>
        <CelestialDome sky={sky} lat={lat} lon={lng} />
        <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
          {whenText(date, lng)}. Held overhead: north at the top, east on the left.
          {historical && event?.note ? ` ${event.note}` : ''}
        </p>
        <MoonPanel sky={sky} />
      </div>
    </section>
  )
}
