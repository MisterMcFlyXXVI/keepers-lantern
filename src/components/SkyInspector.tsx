import { useEffect, useMemo, useState } from 'react'
import { beaufort } from '../lib/beaufort'
import { eventDateFor, type EventDate } from '../lib/eventDate'
import { compassPoint, formatAzimuth } from '../lib/format'
import { fetchConditions, type Conditions } from '../lib/marineWeather'
import { readSky, tonight, type SkyPlace, type SkyReading } from '../lib/sky'
import type { Selection } from '../state'
import { SkyForecast } from './SkyForecast'

/* ================================================================ weather */

type WeatherState = { state: 'loading' } | { state: 'ok'; c: Conditions } | { state: 'error' }

function useConditions(lat: number, lon: number): WeatherState {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const [result, setResult] = useState<{ key: string; value: WeatherState } | null>(null)
  useEffect(() => {
    const ctrl = new AbortController()
    fetchConditions(lat, lon, ctrl.signal)
      .then((c) => setResult({ key, value: { state: 'ok', c } }))
      .catch((e: unknown) => {
        if ((e as Error)?.name !== 'AbortError') setResult({ key, value: { state: 'error' } })
      })
    return () => ctrl.abort()
  }, [lat, lon, key])
  return result?.key === key ? result.value : { state: 'loading' }
}

const pct = (v: number) => (Number.isFinite(v) ? Math.round(v) : 0)

/** Three decks of cloud over a sea drawn to the Beaufort force. */
function CloudLayerDiagram({ c }: { c: Conditions }) {
  const force = beaufort(c.windKn).force
  const decks = [
    { id: 'high', label: 'High', kind: 'Cirrus', band: 'above 6 km', value: pct(c.cloudHigh), y: 18 },
    { id: 'mid', label: 'Mid', kind: 'Altocumulus', band: '2–6 km', value: pct(c.cloudMid), y: 74 },
    { id: 'low', label: 'Low', kind: 'Marine stratus', band: 'below 2 km', value: pct(c.cloudLow), y: 130 },
  ]
  const amp = 1.2 + force * 0.75
  const wave = (y: number, phase: number) => {
    let d = `M0 ${y}`
    for (let x = 0; x <= 340; x += 10) d += ` L${x} ${(y + Math.sin((x + phase) / (14 + force)) * amp).toFixed(1)}`
    return d
  }
  return (
    <svg viewBox="0 0 340 214" className="w-full" role="img" aria-label={decks.map((d) => `${d.label} ${d.kind} ${d.value}%`).join(', ')}>
      <defs>
        <linearGradient id="kl-cloud-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1A2B" />
          <stop offset="1" stopColor="#1D3550" />
        </linearGradient>
        <linearGradient id="kl-cloud-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#123049" />
          <stop offset="1" stopColor="#081521" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="340" height="214" rx="12" fill="url(#kl-cloud-sky)" />
      {decks.map((d, i) => {
        const o = d.value / 100
        const n = Math.max(0, Math.round(o * 7))
        return (
          <g key={d.id}>
            {i > 0 && <line x1="0" x2="340" y1={d.y - 6} y2={d.y - 6} stroke="#C8A252" strokeOpacity="0.18" strokeDasharray="2 4" />}
            {/* the clouds themselves */}
            <g opacity={0.25 + o * 0.75}>
              {Array.from({ length: n }, (_, k) => {
                const x = 120 + k * 30 + (i % 2) * 12
                if (d.id === 'high')
                  return <path key={k} d={`M${x} ${d.y + 22}c8-10 18-12 30-12M${x + 6} ${d.y + 28}c6-6 14-8 24-8`} stroke="#EEF2F7" strokeWidth="1.4" strokeLinecap="round" fill="none" />
                if (d.id === 'mid')
                  return (
                    <g key={k} fill="#E3E8EF">
                      <circle cx={x + 6} cy={d.y + 24} r="6" />
                      <circle cx={x + 15} cy={d.y + 21} r="7.5" />
                      <circle cx={x + 24} cy={d.y + 25} r="5.5" />
                    </g>
                  )
                return <rect key={k} x={x - 6} y={d.y + 16 + (k % 2) * 4} width="40" height="12" rx="6" fill="#CBD3DD" />
              })}
            </g>
            <text x="12" y={d.y + 14} fill="#C8A252" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="1.5">
              {d.label.toUpperCase()} · {d.band}
            </text>
            <text x="12" y={d.y + 32} fill="#EAE3D2" fontFamily="Newsreader, Georgia, serif" fontSize="13" fontStyle="italic">
              {d.kind}
            </text>
            <text x="12" y={d.y + 48} fill="#EAE3D2" fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="500">
              {d.value}%
            </text>
            <rect x="62" y={d.y + 41} width="48" height="4" rx="2" fill="#EAE3D2" fillOpacity="0.15" />
            <rect x="62" y={d.y + 41} width={(48 * d.value) / 100} height="4" rx="2" fill="#EAE3D2" />
          </g>
        )
      })}
      <rect x="0" y="186" width="340" height="28" fill="url(#kl-cloud-sea)" />
      <path d={wave(190, 0)} stroke="#7FA6C4" strokeWidth="1.2" fill="none" opacity="0.8" />
      <path d={wave(198, 40)} stroke="#7FA6C4" strokeWidth="1" fill="none" opacity="0.5" />
      {force >= 3 &&
        Array.from({ length: Math.min(12, (force - 2) * 2) }, (_, k) => (
          <path key={k} d={`M${(k * 53) % 330 + 6} ${189 + (k % 3) * 5}l5 -2l5 2`} stroke="#FFFFFF" strokeWidth="1.2" fill="none" opacity="0.85" />
        ))}
      <text x="328" y="206" textAnchor="end" fill="#C8A252" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="1.5">
        SEA · FORCE {force}
      </text>
    </svg>
  )
}

function Readout({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

function Telemetry({ w }: { w: WeatherState }) {
  if (w.state === 'loading') {
    return <div className="h-40 animate-pulse rounded-xl border border-hairline bg-accent-soft/40" aria-label="Reading the weather…" />
  }
  if (w.state === 'error') {
    return (
      <p className="rounded-lg border border-hairline px-3 py-2.5 font-serif text-[0.95rem] italic text-muted">
        Open-Meteo isn’t answering right now, so there is no weather reading for this position. The sky chart below is
        computed here and needs no connection.
      </p>
    )
  }
  const c = w.c
  const b = beaufort(c.windKn)
  const nm = c.visibilityM !== null ? c.visibilityM / 1852 : null
  return (
    <div className="flex flex-col gap-3">
      <CloudLayerDiagram c={c} />
      <div className="grid grid-cols-2 gap-2">
        <Readout
          label="Wind"
          value={`${c.windKn.toFixed(0)} kn`}
          sub={Number.isFinite(c.windFrom) ? `from ${compassPoint(c.windFrom)} · ${formatAzimuth(c.windFrom)}` : undefined}
        />
        <Readout label="Barometer" value={`${c.pressureHpa.toFixed(0)} hPa`} sub={`${c.pressureHpa.toFixed(1)} mb at the surface`} />
        <Readout label="Total cloud" value={`${pct(c.cloudCover)}%`} sub={`${Math.round((pct(c.cloudCover) / 100) * 8)} oktas`} />
        <Readout
          label="Visibility"
          value={nm === null ? '—' : nm >= 10 ? '10+ nm' : `${nm.toFixed(1)} nm`}
          sub={c.visibilityM === null ? undefined : `${(c.visibilityM / 1000).toFixed(1)} km`}
        />
      </div>
      <section className="kl-crossover rounded-xl px-4 py-3">
        <span className="kl-eyebrow">Beaufort Wind Scale</span>
        <p className="mt-1 font-display text-[1.35rem] font-semibold leading-tight text-ink">
          Force {b.force}: {b.name}
        </p>
        <p className="mt-1 font-serif text-[1rem] leading-snug text-ink/90">{b.sea}</p>
        <p className="mt-2 font-serif text-[0.9rem] italic leading-snug text-muted">
          <span className="not-italic font-mono text-[0.62rem] uppercase tracking-[0.12em] text-faint">Man-of-war’s canvas · </span>
          {b.sail}
        </p>
      </section>
      <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
        Open-Meteo model estimate · {c.time ? `${c.time.replace('T', ' ')} UTC` : 'now'}. Sea-state wording: WMO; sail wording:
        Admiralty 1838, after Beaufort’s 1805 journal.
      </p>
    </div>
  )
}

/* ================================================================ sky dome */

const SIZE = 340
const C = SIZE / 2
const R = 150

/** Azimuthal equidistant projection from the zenith, as a sky chart held overhead (north up, east left). */
function project({ alt, az }: SkyPlace) {
  const r = ((90 - alt) / 90) * R
  const a = (az * Math.PI) / 180
  return { x: C - r * Math.sin(a), y: C - r * Math.cos(a) }
}

function skyColour(sunAlt: number) {
  if (sunAlt > 0) return ['#4E79A6', '#26486E']
  if (sunAlt > -6) return ['#2A3F63', '#141F36']
  if (sunAlt > -12) return ['#17243D', '#0A1222']
  return ['#0B1322', '#05080E']
}

const PLANET_COLOUR: Record<string, string> = {
  Mercury: '#C9B79C',
  Venus: '#FFF4D6',
  Mars: '#E2774F',
  Jupiter: '#F0D9A8',
  Saturn: '#E5CE8E',
}

/** The Moon as seen, lit on the right while waxing (northern view). */
export function MoonGlyph({ phaseAngle, illumination, r = 18 }: { phaseAngle: number; illumination: number; r?: number }) {
  const k = Math.min(1, Math.max(0, illumination))
  const waxing = ((phaseAngle % 360) + 360) % 360 < 180
  const rx = Math.abs(1 - 2 * k) * r
  const sweep = k < 0.5 ? 0 : 1
  const lit = `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${rx.toFixed(2)} ${r} 0 0 ${sweep} 0 ${-r}Z`
  return (
    <g>
      <circle r={r} fill="#1C2433" stroke="#8B93A1" strokeOpacity="0.4" strokeWidth="0.8" />
      {k > 0.01 && <path d={lit} fill="#F2EBD9" transform={waxing ? undefined : 'scale(-1,1)'} />}
    </g>
  )
}

type Active = { kind: 'star' | 'planet' | 'moon'; name: string } | null

function StarDome({ sky }: { sky: SkyReading }) {
  const [active, setActive] = useState<Active>(null)
  const [bg, fg] = skyColour(sky.sun.alt)
  const visibleStars = sky.stars.filter((s) => s.alt > 0)
  const almanacUp = visibleStars.filter((s) => s.n > 0).length
  const visiblePlanets = sky.planets.filter((p) => p.alt > 0)
  const moonUp = sky.moon.alt > 0

  const activeInfo = (() => {
    if (!active) return null
    if (active.kind === 'moon') return { title: 'The Moon', place: sky.moon, sub: `${sky.moon.phaseName} · ${Math.round(sky.moon.illumination * 100)}% lit` }
    if (active.kind === 'planet') {
      const p = sky.planets.find((x) => x.name === active.name)
      return p ? { title: p.name, place: p as SkyPlace, sub: `Planet · magnitude ${p.mag.toFixed(1)}` } : null
    }
    const s = sky.stars.find((x) => x.name === active.name)
    return s
      ? { title: s.name, place: s as SkyPlace, sub: `${s.n ? `Almanac star No. ${s.n}` : 'The pole star'} · ${s.constellation} · magnitude ${s.mag.toFixed(1)}` }
      : null
  })()

  const pick = (a: Active) => (e: React.SyntheticEvent) => {
    e.stopPropagation()
    setActive(a)
  }
  const focusProps = (a: Active, label: string) => ({
    tabIndex: 0,
    role: 'button' as const,
    'aria-label': label,
    onClick: pick(a),
    onFocus: pick(a),
    onMouseEnter: pick(a),
    onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && pick(a)(e),
    className: 'kl-sky-object cursor-pointer outline-none',
  })

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto w-full max-w-[360px] touch-manipulation select-none"
        role="group"
        aria-label={`Sky chart: ${visibleStars.length} navigational stars and ${visiblePlanets.length} planets above the horizon`}
        onClick={() => setActive(null)}
      >
        <defs>
          <radialGradient id="kl-dome" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor={bg} />
            <stop offset="1" stopColor={fg} />
          </radialGradient>
          <radialGradient id="kl-star-halo">
            <stop offset="0" stopColor="#E9C46A" stopOpacity="0.55" />
            <stop offset="1" stopColor="#E9C46A" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={C} cy={C} r={R + 14} fill="none" stroke="#C8A252" strokeOpacity="0.55" strokeWidth="1" />
        <circle cx={C} cy={C} r={R} fill="url(#kl-dome)" stroke="#C8A252" strokeWidth="1.6" />
        {[30, 60].map((alt) => (
          <circle key={alt} cx={C} cy={C} r={((90 - alt) / 90) * R} fill="none" stroke="#C8A252" strokeOpacity="0.22" strokeDasharray="2 4" />
        ))}
        {/* bearing ticks every 10°, longer at the cardinal and intercardinal points */}
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i * 10 * Math.PI) / 180
          const long = i % 9 === 0 ? 9 : 4
          return (
            <line
              key={i}
              x1={C - (R + 2) * Math.sin(a)}
              y1={C - (R + 2) * Math.cos(a)}
              x2={C - (R + 2 + long) * Math.sin(a)}
              y2={C - (R + 2 + long) * Math.cos(a)}
              stroke="#C8A252"
              strokeWidth={long > 4 ? 1.2 : 0.7}
            />
          )
        })}
        {(
          [
            ['N', 0],
            ['E', 90],
            ['S', 180],
            ['W', 270],
          ] as const
        ).map(([label, az]) => {
          const a = (az * Math.PI) / 180
          return (
            <text
              key={label}
              x={C - (R - 12) * Math.sin(a)}
              y={C - (R - 12) * Math.cos(a) + 4}
              textAnchor="middle"
              fill="#E9C46A"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontWeight="700"
              fontSize="15"
            >
              {label}
            </text>
          )
        })}
        {/* zenith */}
        <path d={`M${C - 5} ${C}h10M${C} ${C - 5}v10`} stroke="#C8A252" strokeOpacity="0.7" strokeWidth="1" />
        <text x={C + 7} y={C - 6} fill="#C8A252" fillOpacity="0.7" fontFamily="JetBrains Mono, monospace" fontSize="7" letterSpacing="1">
          ZENITH
        </text>

        {visibleStars.map((s) => {
          const p = project(s)
          const r = Math.max(0.9, 3.3 - 0.62 * s.mag)
          const on = active?.kind === 'star' && active.name === s.name
          return (
            <g key={s.name} {...focusProps({ kind: 'star', name: s.name }, `${s.name}, altitude ${s.alt.toFixed(0)}°, bearing ${s.az.toFixed(0)}°`)}>
              <circle cx={p.x} cy={p.y} r={12} fill="transparent" />
              {s.featured && <circle cx={p.x} cy={p.y} r={r * 3.4} fill="url(#kl-star-halo)" />}
              <circle cx={p.x} cy={p.y} r={r} fill={s.featured ? '#FFF6DA' : '#E6ECF5'} stroke={on ? '#E9C46A' : 'none'} strokeWidth="1.5" />
              {(s.featured || on) && (
                <text
                  x={p.x + r + 3}
                  y={p.y + 3}
                  fill={on ? '#FFE3A1' : '#E9C46A'}
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8"
                  paintOrder="stroke"
                  stroke="#05080E"
                  strokeWidth="2.5"
                >
                  {s.name}
                </text>
              )}
            </g>
          )
        })}

        {visiblePlanets.map((pl) => {
          const p = project(pl)
          return (
            <g key={pl.name} {...focusProps({ kind: 'planet', name: pl.name }, `${pl.name}, altitude ${pl.alt.toFixed(0)}°, bearing ${pl.az.toFixed(0)}°`)}>
              <circle cx={p.x} cy={p.y} r={12} fill="transparent" />
              <path d={`M${p.x} ${p.y - 4.5}l4.5 4.5l-4.5 4.5l-4.5-4.5z`} fill={PLANET_COLOUR[pl.name]} stroke="#05080E" strokeWidth="0.8" />
              <text x={p.x + 6} y={p.y - 5} fill={PLANET_COLOUR[pl.name]} fontFamily="Newsreader, Georgia, serif" fontStyle="italic" fontSize="10" paintOrder="stroke" stroke="#05080E" strokeWidth="2.5">
                {pl.name}
              </text>
            </g>
          )
        })}

        {moonUp &&
          (() => {
            const p = project(sky.moon)
            return (
              <g {...focusProps({ kind: 'moon', name: 'Moon' }, `The Moon, ${sky.moon.phaseName}, altitude ${sky.moon.alt.toFixed(0)}°`)}>
                <g transform={`translate(${p.x} ${p.y})`}>
                  <MoonGlyph phaseAngle={sky.moon.phaseAngle} illumination={sky.moon.illumination} r={8} />
                </g>
              </g>
            )
          })()}
      </svg>

      <div className="min-h-[3.4rem] rounded-lg border border-hairline px-3 py-2" aria-live="polite">
        {activeInfo ? (
          <>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display text-[1.15rem] font-semibold text-ink">{activeInfo.title}</span>
              <span className="font-mono text-[0.72rem] tabular-nums text-ink">
                alt {activeInfo.place.alt.toFixed(1)}° · {formatAzimuth(activeInfo.place.az)}
              </span>
            </div>
            <p className="font-mono text-[0.66rem] text-faint">{activeInfo.sub}</p>
          </>
        ) : (
          <p className="font-serif text-[0.9rem] italic text-muted">
            {almanacUp} of the 57 navigational stars are above the horizon{visibleStars.some((s) => s.n === 0) ? ', with Polaris' : ''}. Tap or hover a star or planet for its altitude and bearing.
          </p>
        )}
      </div>
    </div>
  )
}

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
        <StarDome sky={sky} />
        <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
          {whenText(date, lng)}. Held overhead: north at the top, east on the left.
          {historical && event?.note ? ` ${event.note}` : ''}
        </p>
        <MoonPanel sky={sky} />
      </div>
    </section>
  )
}
