import { useEffect, useState } from 'react'
import { compassPoint } from '../lib/format'
import { fetchWithTimeout } from '../lib/net'
import { useStore } from '../lib/persisted'
import { cToF, sstUnit } from '../lib/scienceOverlays'

/**
 * Actual Weather on Event Date: what the ERA5 reanalysis says the weather was
 * at this place on the day (1940 onward), through /api/historical-weather.
 * Reanalysis is a model rebuilt from the observations of the time, on a grid
 * about 30 km across, so a squall or a single gust can be missed.
 */

interface DayWeather {
  date: string
  tempMaxC: number | null
  tempMinC: number | null
  windMaxKn: number | null
  gustMaxKn: number | null
  windFromDeg: number | null
  pressureMinHpa: number | null
  pressureMaxHpa: number | null
  precipMm: number | null
}

type State = { state: 'loading' } | { state: 'ok'; w: DayWeather } | { state: 'none' }

const cache = new Map<string, Promise<DayWeather | null>>()

function load(lat: number, lon: number, date: string): Promise<DayWeather | null> {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)},${date}`
  let p = cache.get(key)
  if (!p) {
    p = fetchWithTimeout(`/api/historical-weather?lat=${lat.toFixed(3)}&lon=${lon.toFixed(3)}&date=${date}`, { timeout: 20_000 })
      .then((r) => (r.ok && (r.headers.get('content-type') ?? '').includes('json') ? (r.json() as Promise<DayWeather>) : null))
      .catch(() => null)
    cache.set(key, p)
  }
  return p
}

/** Whether a day can be looked up: ERA5 runs from 1940 to about five days ago. */
export const hasReanalysis = (d: Date) => d.getUTCFullYear() >= 1940 && d.getTime() < Date.now() - 6 * 86_400_000

export function EventWeatherCard({ lat, lon, date, label }: { lat: number; lon: number; date: Date; label: string }) {
  const day = date.toISOString().slice(0, 10)
  const key = `${lat.toFixed(2)},${lon.toFixed(2)},${day}`
  const [result, setResult] = useState<{ key: string; s: State } | null>(null)
  const unit = useStore(sstUnit)
  useEffect(() => {
    let live = true
    void load(lat, lon, day).then((w) => live && setResult({ key, s: w ? { state: 'ok', w } : { state: 'none' } }))
    return () => {
      live = false
    }
  }, [lat, lon, day, key])
  const s: State = result?.key === key ? result.s : { state: 'loading' }
  if (s.state === 'none') return null
  if (s.state === 'loading') return <div className="h-24 animate-pulse rounded-xl border border-hairline bg-accent-soft/40" aria-label="Looking up the weather on the day…" />
  const w = s.w
  const t = (c: number | null) => (c === null ? '—' : unit === 'C' ? `${c.toFixed(0)} °C` : `${cToF(c).toFixed(0)} °F`)
  const cells: [string, string, string?][] = [
    ['Temperature', `${t(w.tempMinC)} – ${t(w.tempMaxC)}`],
    ['Wind', w.windMaxKn === null ? '—' : `${Math.round(w.windMaxKn)} kn`, [w.gustMaxKn === null ? null : `gusts ${Math.round(w.gustMaxKn)} kn`, w.windFromDeg === null ? null : `from ${compassPoint(w.windFromDeg)}`].filter(Boolean).join(' · ') || undefined],
    ['Pressure', w.pressureMinHpa === null ? '—' : `${Math.round(w.pressureMinHpa)} hPa`, w.pressureMaxHpa === null ? undefined : `lowest of the day · high ${Math.round(w.pressureMaxHpa)}`],
    ['Precipitation', w.precipMm === null ? '—' : `${w.precipMm.toFixed(1)} mm`, 'total for the day'],
  ]
  return (
    <div className="flex flex-col gap-2" data-event-weather={day}>
      <span className="kl-eyebrow">Actual weather on event date · {label}</span>
      <div className="grid grid-cols-2 gap-2">
        {cells.map(([k, v, sub]) => (
          <div key={k} className="flex min-w-0 flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
            <span className="kl-eyebrow">{k}</span>
            <span className="font-mono text-[0.95rem] font-medium tabular-nums text-ink">{v}</span>
            {sub && <span className="font-mono text-[0.66rem] tabular-nums text-faint">{sub}</span>}
          </div>
        ))}
      </div>
      <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
        ERA5 reanalysis via Open-Meteo, for the UTC day {day}: a model rebuilt from that day’s observations on a grid about 30 km across, so local squalls may not show.
      </p>
    </div>
  )
}
