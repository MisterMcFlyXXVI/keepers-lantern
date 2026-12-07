import { useCallback, useEffect, useMemo, useState } from 'react'
import { useStore } from '../lib/persisted'
import { historicalSkyRequest } from '../lib/skyOverlays'
import { eventDateFor, type EventDate } from '../lib/eventDate'
import { compassPoint } from '../lib/format'
import { nightWindow, readSky, tonight, type NightWindow, type SkyReading } from '../lib/sky'
import { selectionKey, type Selection } from '../state'
import { CelestialDome, MoonGlyph } from './CelestialDome'
import { SkyForecast } from './SkyForecast'
import { useConditions } from '../hooks/useConditions'
import { Telemetry } from './WeatherTelemetry'
import { SeaStateCard } from './SeaStateCard'
import { EventWeatherCard, hasReanalysis } from './EventWeatherCard'
import { BuoyCard } from './BuoyCard'
import { WeatherLore } from './WeatherLore'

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

const STEP_MIN = 10

const hhmm = (d: Date, lon: number) => new Date(d.getTime() + (lon / 15) * 3600_000).toISOString().slice(11, 16)

const SPAN_MIN = 12 * 60

const offsetText = (m: number) => (m === 0 ? '±0 h' : `${m > 0 ? '+' : '−'}${Math.floor(Math.abs(m) / 60)} h${Math.abs(m) % 60 ? ` ${Math.abs(m) % 60} m` : ''}`)

/**
 * Celestial Time Scrubber: −12 h to +12 h around tonight's moment or the
 * event's, in 10-minute steps, with Play/Pause to run the sky round like a
 * time-lapse. The night (sunset to sunrise) is shaded on the track.
 */
function CelestialScrubber({
  center,
  win,
  minutes,
  onChange,
  lon,
  label,
}: {
  center: Date
  win: NightWindow
  minutes: number
  onChange: (m: number) => void
  lon: number
  label: string
}) {
  const [playing, setPlaying] = useState(false)
  useEffect(() => {
    if (!playing) return
    const t = window.setInterval(() => onChange(minutes + STEP_MIN > SPAN_MIN ? -SPAN_MIN : minutes + STEP_MIN), 220)
    return () => window.clearInterval(t)
  }, [playing, minutes, onChange])
  const at = new Date(center.getTime() + minutes * 60_000)
  const pos = (d: Date) => Math.min(100, Math.max(0, ((d.getTime() - center.getTime()) / 60_000 + SPAN_MIN) / (2 * SPAN_MIN) * 100))
  const nightL = pos(win.start)
  const nightR = pos(win.end)
  const ticks = [-12, -9, -6, -3, 0, 3, 6, 9, 12]
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-hairline px-3 py-2.5" data-night-scrubber data-minutes={minutes}>
      <div className="flex items-center justify-between gap-2">
        <span className="kl-eyebrow">{label}</span>
        <span className="font-mono text-[0.78rem] tabular-nums text-ink" data-scrub-time>
          {hhmm(at, lon)} <span className="text-faint">LMT · {offsetText(minutes)}</span>
        </span>
      </div>
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-pressed={playing}
          data-scrub-play
          className="kl-touch kl-focus shrink-0 rounded-full border border-[#B08A47] px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
        >
          {playing ? '❚❚ Pause' : '▶ Play'}
        </button>
        <div className="relative min-w-0 flex-1">
          {win.kind === 'night' && nightR > nightL && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[#1D3550]/70"
              style={{ left: `${nightL}%`, width: `${nightR - nightL}%` }}
            />
          )}
          <input
            type="range"
            className="kl-range relative w-full"
            min={-SPAN_MIN}
            max={SPAN_MIN}
            step={STEP_MIN}
            value={minutes}
            aria-label="Time around the moment shown, from 12 hours before to 12 hours after"
            aria-valuetext={`${hhmm(at, lon)} local mean time, ${offsetText(minutes)}`}
            onChange={(e) => {
              setPlaying(false)
              onChange(Number(e.target.value))
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setPlaying(false)
            onChange(0)
          }}
          disabled={minutes === 0}
          className="kl-touch kl-focus shrink-0 rounded-full border border-line px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] text-muted hover:text-ink disabled:opacity-40"
        >
          Reset
        </button>
      </div>
      <div className="relative h-3 font-mono text-[0.55rem] text-faint" aria-hidden="true">
        {ticks.map((h) => (
          <span key={h} className="absolute -translate-x-1/2" style={{ left: `${((h + 12) / 24) * 100}%` }}>
            {h === 0 ? '0' : `${h > 0 ? '+' : '−'}${Math.abs(h)}h`}
          </span>
        ))}
      </div>
      {win.kind === 'night' && (
        <div className="flex justify-between font-mono text-[0.6rem] text-faint">
          <span>Sunset {hhmm(win.start, lon)}</span>
          <span>Sunrise {hhmm(win.end, lon)}</span>
        </div>
      )}
    </div>
  )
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
  // A guided-tour stop can ask for the event's own night (Time-Travel Sky).
  const skyRequest = useStore(historicalSkyRequest)
  const requested = !!skyRequest && skyRequest === selectionKey(selection)
  const [mode, setMode] = useState<'tonight' | 'historical'>(requested ? 'historical' : 'tonight')
  const [seenRequest, setSeenRequest] = useState(requested)
  if (requested !== seenRequest) {
    setSeenRequest(requested)
    if (requested) setMode('historical')
  }
  const [now] = useState(() => new Date())
  const historical = mode === 'historical' && !!event
  const base = useMemo(() => tonight(lat, lng, now), [lat, lng, now])
  const win = useMemo(() => nightWindow(lat, lng, base), [lat, lng, base])
  const center = historical ? event!.date : base
  const centerWin = useMemo(() => (historical ? nightWindow(lat, lng, center) : win), [historical, lat, lng, center, win])
  const [scrub, setScrub] = useState<{ key: string; m: number } | null>(null)
  // A new position, or switching between tonight and the event, starts again at the moment itself.
  const key = `${lat.toFixed(3)},${lng.toFixed(3)},${historical ? 'h' : 't'}`
  const minutes = scrub && scrub.key === key ? scrub.m : 0
  const setScrubM = useCallback((m: number) => setScrub({ key, m }), [key])
  const date = useMemo(() => new Date(center.getTime() + minutes * 60_000), [center, minutes])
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
        <SeaStateCard lat={lat} lon={lng} />
        <BuoyCard lat={lat} lon={lng} />
        {weather.state === 'ok' && <WeatherLore c={weather.c} />}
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
        <CelestialScrubber center={center} win={centerWin} minutes={minutes} onChange={setScrubM} lon={lng} label={historical ? 'Celestial scrubber · around the event' : 'Celestial scrubber · around tonight'} />
        <CelestialDome sky={sky} lat={lat} lon={lng} />
        <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
          {whenText(date, lng)}. Held overhead: north at the top, east on the left.
          {historical && event?.note ? ` ${event.note}` : ''}
        </p>
        <MoonPanel sky={sky} />
        {historical && event && event.precision === 'day' && hasReanalysis(event.date) && <EventWeatherCard lat={lat} lon={lng} date={event.date} label={event.label} />}
      </div>
    </section>
  )
}
