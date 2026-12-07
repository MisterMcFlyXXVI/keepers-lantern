import { useMemo, useRef, useState } from 'react'
import { FORECAST_HOURS, type HourlyPoint } from '../lib/marineWeather'
import { clockFor, clockMode, type Clock } from '../lib/clock'
import { useStore } from '../lib/persisted'
import { dusks, moonEvents, sunAltitude, type Dusk } from '../lib/sky'

/**
 * The next 48 hours at a position: three cloud decks, wind and visibility from
 * Open-Meteo's hourly forecast, under a band showing how dark the sky gets
 * (worked out here with astronomy-engine). Drag across it, or use the slider,
 * to read any hour. Evening twilight times are listed underneath.
 */

const LABEL_W = 60
const COL = 10
const PLOT_W = FORECAST_HOURS * COL
const W = LABEL_W + PLOT_W
const ROW = 13
const GAP = 4


function darkness(alt: number): { label: string; shade: number } {
  if (alt > -0.833) return { label: 'daylight', shade: 0 }
  if (alt > -6) return { label: 'civil twilight', shade: 0.22 }
  if (alt > -12) return { label: 'nautical twilight', shade: 0.45 }
  if (alt > -18) return { label: 'astronomical twilight', shade: 0.68 }
  return { label: 'full darkness', shade: 0.9 }
}

const pct = (v: number) => (Number.isFinite(v) ? `${Math.round(v)}%` : '—')
const visText = (m: number | null) => (m === null ? '—' : m / 1852 >= 10 ? '10+ nm' : `${(m / 1852).toFixed(1)} nm`)
const windText = (kn: number) => (Number.isFinite(kn) ? `${Math.round(kn)} kn` : '—')

/** Fog risk from the gap between air temperature and dew point. */
function fogRisk(tempC: number, dewC: number): { label: string; level: number } {
  if (!Number.isFinite(tempC) || !Number.isFinite(dewC)) return { label: '—', level: 0 }
  const spread = tempC - dewC
  if (spread <= 1) return { label: `fog likely (spread ${spread.toFixed(1)} °C)`, level: 1 }
  if (spread <= 2.5) return { label: `fog possible (spread ${spread.toFixed(1)} °C)`, level: 0.6 }
  if (spread <= 4) return { label: `mist possible (spread ${spread.toFixed(1)} °C)`, level: 0.3 }
  return { label: `no fog (spread ${spread.toFixed(1)} °C)`, level: 0 }
}

function countdown(ms: number) {
  const m = Math.max(0, Math.round(ms / 60_000))
  const h = Math.floor(m / 60)
  return h ? `in ${h} h ${String(m % 60).padStart(2, '0')} min` : `in ${m} min`
}

/** The next moonrise and moonset, and how long until each depth of tonight's dusk. */
function SkyClock({ lat, lon, now, evenings, clock }: { lat: number; lon: number; now: Date; evenings: Dusk[]; clock: Clock }) {
  const moon = useMemo(() => moonEvents(lat, lon, now, 48), [lat, lon, now])
  const t = now.getTime()
  const next = (pick: (d: Dusk) => Date | null) => evenings.map(pick).find((d): d is Date => !!d && d.getTime() > t) ?? null
  const marks = [
    ['Sunset', next((d) => d.sunset)],
    ['Civil dusk', next((d) => d.civil)],
    ['Nautical dusk', next((d) => d.nautical)],
    ['Astronomical dark', next((d) => d.astronomical)],
  ] as const
  return (
    <div className="grid grid-cols-2 gap-2 font-mono text-[0.68rem] tabular-nums" data-sky-clock>
      <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2">
        <span className="kl-eyebrow">Twilight countdown</span>
        {marks.map(([label, d]) => (
          <span key={label} className="flex justify-between gap-2 text-ink">
            <span className="text-muted">{label}</span>
            <span>{d ? `${clock.hhmm(d.getTime())} · ${countdown(d.getTime() - t)}` : '—'}</span>
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2">
        <span className="kl-eyebrow">Moonrise &amp; moonset</span>
        {moon.length === 0 && <span className="text-muted">The Moon neither rises nor sets here in the next two days.</span>}
        {moon.slice(0, 4).map((e) => (
          <span key={e.at.getTime()} className="flex justify-between gap-2 text-ink">
            <span className="text-muted">{e.kind === 'rise' ? '☾ Rises' : '☾ Sets'}</span>
            <span>
              {clock.day(e.at.getTime())} {clock.hhmm(e.at.getTime())}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}

function DuskTable({ evenings, clock }: { evenings: Dusk[]; clock: Clock }) {
  const cell = (d: Date | null) => (d ? clock.hhmm(d.getTime()) : '—')
  if (!evenings.length)
    return (
      <p className="font-serif text-[0.92rem] italic text-muted">The sun neither sets nor reaches twilight here in the next two days.</p>
    )
  return (
    <table className="w-full table-fixed border-collapse font-mono text-[0.68rem] tabular-nums">
      <caption className="sr-only">Evening twilight, {clock.long}</caption>
      <thead>
        <tr className="text-left text-faint">
          <th scope="col" className="pb-1 font-normal">Evening</th>
          <th scope="col" className="pb-1 font-normal">Sunset</th>
          <th scope="col" className="pb-1 font-normal">Civil</th>
          <th scope="col" className="pb-1 font-normal">Nautical</th>
          <th scope="col" className="pb-1 font-normal">Astro.</th>
        </tr>
      </thead>
      <tbody className="text-ink">
        {evenings.map((e, i) => {
          const at = e.sunset ?? e.civil ?? e.nautical ?? e.astronomical
          return (
            <tr key={i} className="border-t border-hairline">
              <th scope="row" className="py-1 text-left font-normal text-muted">
                {at ? clock.day(at.getTime()) : '—'}
              </th>
              <td className="py-1">{cell(e.sunset)}</td>
              <td className="py-1">{cell(e.civil)}</td>
              <td className="py-1">{cell(e.nautical)}</td>
              <td className="py-1">{cell(e.astronomical)}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

interface Props {
  hourly: HourlyPoint[] | null
  lat: number
  lon: number
}

export function SkyForecast({ hourly, lat, lon }: Props) {
  const [now] = useState(() => new Date())
  const mode = useStore(clockMode)
  const clock = useMemo(() => clockFor(mode, lat, lon), [mode, lat, lon])
  const evenings = useMemo(() => dusks(lat, lon, now, FORECAST_HOURS), [lat, lon, now])
  const hours = useMemo(() => {
    const list = hourly ?? []
    return list.map((h) => ({ ...h, sun: darkness(sunAltitude(lat, lon, new Date(h.time + 30 * 60_000))) }))
  }, [hourly, lat, lon])
  const [picked, setPicked] = useState(0)
  const svg = useRef<SVGSVGElement>(null)
  const i = Math.min(picked, Math.max(0, hours.length - 1))
  const h = hours[i]

  const windMax = Math.max(30, ...hours.map((x) => (Number.isFinite(x.windKn) ? x.windKn : 0)))
  const rows = [
    { key: 'sky', label: 'Light', y: 0, h: 10 },
    { key: 'high', label: 'High', y: 10 + GAP, h: ROW },
    { key: 'mid', label: 'Mid', y: 10 + GAP + ROW + 2, h: ROW },
    { key: 'low', label: 'Low', y: 10 + GAP + 2 * (ROW + 2), h: ROW },
    { key: 'wind', label: 'Wind', y: 10 + 2 * GAP + 3 * (ROW + 2), h: 26 },
    { key: 'vis', label: 'Vis.', y: 10 + 3 * GAP + 3 * (ROW + 2) + 26, h: 18 },
    { key: 'fog', label: 'Fog', y: 10 + 4 * GAP + 3 * (ROW + 2) + 26 + 18, h: 10 },
  ] as const
  const axisY = rows[6].y + rows[6].h + 4
  const H = axisY + 16

  const fromPointer = (clientX: number) => {
    const el = svg.current
    if (!el || !hours.length) return
    const r = el.getBoundingClientRect()
    const x = ((clientX - r.left) / r.width) * W - LABEL_W
    setPicked(Math.max(0, Math.min(hours.length - 1, Math.floor(x / COL))))
  }

  const pill = (m: 'local' | 'lmt', label: string, hint: string) => (
    <button
      type="button"
      role="radio"
      aria-checked={mode === m}
      title={hint}
      onClick={() => clockMode.set(m)}
      className={`kl-focus min-h-[44px] rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] transition-colors ${
        mode === m ? 'bg-accent text-on-accent' : 'text-muted hover:bg-accent-soft hover:text-ink'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="radiogroup" aria-label="Clock for forecast times" className="inline-flex gap-1 rounded-full border border-hairline p-1">
          {pill('local', 'Local Clock', 'Civil time here, with its time zone and daylight saving')}
          {pill('lmt', 'Solar LMT', 'Local mean time: noon when the mean sun is due south (or north)')}
        </div>
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">{clock.label}</span>
      </div>
      {hours.length === 0 ? (
        <p className="rounded-lg border border-hairline px-3 py-2.5 font-serif text-[0.95rem] italic text-muted">
          {hourly === null ? 'Reading the 48-hour forecast…' : 'The hourly forecast can’t be read just now. Twilight times below are worked out here and need no connection.'}
        </p>
      ) : (
        <>
          <p aria-live="polite" className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5 font-mono text-[0.7rem] tabular-nums text-ink">
            <span className="font-medium">
              {clock.day(h.time)} {clock.hhmm(h.time)} {clock.label}
            </span>
            <span className="text-muted">{h.sun.label}</span>
            <span>
              cloud {pct(h.cloudLow)} low · {pct(h.cloudMid)} mid · {pct(h.cloudHigh)} high
            </span>
            <span>wind {windText(h.windKn)}</span>
            <span>vis. {visText(h.visibilityM)}</span>
            <span>{fogRisk(h.tempC, h.dewC).label}</span>
          </p>
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full touch-none select-none text-ink"
            role="img"
            aria-label="48-hour forecast of cloud, wind and visibility, with the darkness of the sky. Use the slider below to read each hour."
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              fromPointer(e.clientX)
            }}
            onPointerMove={(e) => {
              if (e.buttons || e.pointerType === 'mouse') fromPointer(e.clientX)
            }}
          >
            {rows.map((r) => (
              <text key={r.key} x={0} y={r.y + r.h / 2 + 3} className="fill-current font-mono text-faint" fontSize={12}>
                {r.label}
              </text>
            ))}
            <g transform={`translate(${LABEL_W},0)`}>
              {hours.map((x, k) => {
                const cx = k * COL
                const deck = (v: number, y: number) => (
                  <rect x={cx} y={y} width={COL - 1} height={ROW} rx={1.5} className="fill-current" opacity={Number.isFinite(v) ? 0.06 + (v / 100) * 0.8 : 0.03} />
                )
                const wh = Number.isFinite(x.windKn) ? Math.max(1, (x.windKn / windMax) * rows[4].h) : 0
                const vh = x.visibilityM === null ? 0 : Math.max(1, (Math.min(x.visibilityM, 20_000) / 20_000) * rows[5].h)
                return (
                  <g key={x.time}>
                    <rect x={cx} y={rows[0].y} width={COL} height={rows[0].h} className="fill-accent" opacity={0.9 - x.sun.shade * 0.95} />
                    {deck(x.cloudHigh, rows[1].y)}
                    {deck(x.cloudMid, rows[2].y)}
                    {deck(x.cloudLow, rows[3].y)}
                    <rect x={cx + 1} y={rows[4].y + rows[4].h - wh} width={COL - 3} height={wh} rx={1.5} className="fill-accent" />
                    <rect x={cx + 1} y={rows[5].y + rows[5].h - vh} width={COL - 3} height={vh} rx={1.5} className="fill-current" opacity={0.45} />
                    <rect x={cx} y={rows[6].y} width={COL - 1} height={rows[6].h} rx={1.5} fill="#9FB7C9" opacity={0.05 + fogRisk(x.tempC, x.dewC).level * 0.85} />
                    {clock.hour(x.time) % 6 === 0 && (
                      <>
                        <line x1={cx} x2={cx} y1={rows[1].y} y2={axisY} className="stroke-current" strokeOpacity={0.12} strokeWidth={0.5} />
                        <text x={cx + 1} y={axisY + 9} className="fill-current font-mono text-faint" fontSize={11}>
                          {clock.hour(x.time) === 0 ? clock.day(x.time) : clock.hhmm(x.time)}
                        </text>
                      </>
                    )}
                  </g>
                )
              })}
              <rect x={i * COL - 0.75} y={-0.5} width={COL + 0.5} height={axisY + 0.5} rx={2} fill="none" className="stroke-accent" strokeWidth={1.5} />
            </g>
          </svg>
          <input
            type="range"
            min={0}
            max={hours.length - 1}
            value={i}
            onChange={(e) => setPicked(Number(e.target.value))}
            aria-label="Forecast hour"
            aria-valuetext={`${clock.day(h.time)} ${clock.hhmm(h.time)} ${clock.label}: ${h.sun.label}, cloud ${pct(h.cloudLow)} low, ${pct(h.cloudMid)} mid, ${pct(h.cloudHigh)} high, wind ${windText(h.windKn)}, visibility ${visText(h.visibilityM)}`}
            className="kl-focus w-full accent-[var(--color-accent)]"
          />
          <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
            Darker squares mean more cloud. Wind bars scale to {Math.round(windMax)} kn; visibility bars fill at 20 km or more. The fog row darkens as air temperature nears the dew point. Top band: daylight, fading through each twilight to full darkness. Times are {clock.long}.
          </p>
          <details className="font-mono text-[0.66rem] text-muted">
            <summary className="kl-focus cursor-pointer uppercase tracking-[0.12em]">Hour-by-hour table</summary>
            <div className="mt-2 max-h-64 overflow-y-auto">
              <table className="w-full border-collapse tabular-nums">
                <thead>
                  <tr className="text-left text-faint">
                    <th scope="col" className="font-normal">Time</th>
                    <th scope="col" className="font-normal">Low</th>
                    <th scope="col" className="font-normal">Mid</th>
                    <th scope="col" className="font-normal">High</th>
                    <th scope="col" className="font-normal">Wind</th>
                    <th scope="col" className="font-normal">Vis.</th>
                  </tr>
                </thead>
                <tbody className="text-ink">
                  {hours.map((x) => (
                    <tr key={x.time} className="border-t border-hairline">
                      <th scope="row" className="py-0.5 text-left font-normal">
                        {clock.day(x.time)} {clock.hhmm(x.time)}
                      </th>
                      <td>{pct(x.cloudLow)}</td>
                      <td>{pct(x.cloudMid)}</td>
                      <td>{pct(x.cloudHigh)}</td>
                      <td>{windText(x.windKn)}</td>
                      <td>{visText(x.visibilityM)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </>
      )}
      <SkyClock lat={lat} lon={lon} now={now} evenings={evenings} clock={clock} />
      <div className="flex flex-col gap-1.5 rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Evening twilight · {clock.mode === 'lmt' ? 'local mean time' : `local clock, ${clock.label}`}</span>
        <DuskTable evenings={evenings} clock={clock} />
        <p className="font-mono text-[0.58rem] leading-relaxed text-faint">
          Each column is when the sun sinks below the horizon (sunset), 6° (end of civil twilight), 12° (nautical) and 18° (astronomical: full darkness). Computed with astronomy-engine.
        </p>
      </div>
    </div>
  )
}
