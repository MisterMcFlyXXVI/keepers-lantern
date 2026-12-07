import { useEffect, useMemo, useState } from 'react'
import { clockFor, clockMode } from '../lib/clock'
import { coastDistanceNm, prepareCoast } from '../lib/landLookup'
import { useStore } from '../lib/persisted'
import { fetchNoaaTides, inUsWaters, type NoaaTides, type NoaaTidesResult } from '../lib/noaaTides'
import { readTide, type TideReading, type TideTurn } from '../lib/tides'

/**
 * Global Astronomical Tide & Moon-Pull Gauge: a 24-hour semi-diurnal curve
 * from the Moon's and Sun's hour angles at this meridian, the state of the
 * tide now, the next high and low water, and whether the Moon and Sun are
 * pulling together (springs) or across each other (neaps).
 */

const W = 320
const H = 132
const PAD_X = 10
const MID = 62
const AMP = 30

function inHours(ms: number) {
  const m = Math.max(0, Math.round(ms / 60_000))
  const h = Math.floor(m / 60)
  return h ? `in ${h} h ${String(m % 60).padStart(2, '0')} min` : `in ${m} min`
}

function daysText(d: number) {
  const a = Math.abs(d)
  if (a < 0.5) return 'today'
  const n = Math.round(a)
  return `${n} day${n === 1 ? '' : 's'}`
}

function TideWave({ r, hhmm }: { r: TideReading; hhmm: (ms: number) => string }) {
  const t0 = r.points[0].t
  const t1 = r.points[r.points.length - 1].t
  const x = (t: number) => PAD_X + ((t - t0) / (t1 - t0)) * (W - 2 * PAD_X)
  const yy = (h: number) => MID - (h / 1.5) * AMP
  const line = r.points.map((p, i) => `${i ? 'L' : 'M'}${x(p.t).toFixed(1)} ${yy(p.h).toFixed(1)}`).join(' ')
  const area = `${line} L${x(t1)} ${H - 22} L${x(t0)} ${H - 22} Z`
  const nowX = x(r.now)
  const hours = Array.from({ length: 5 }, (_, k) => t0 + k * 6 * 3600_000)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Tide curve: ${r.rising ? 'rising' : 'falling'} now; ${r.turns.map((t) => `${t.kind} water ${hhmm(t.t)}`).join(', ')}`} data-tide-wave>
      <defs>
        <linearGradient id="kl-tide-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3E7BA6" stopOpacity="0.55" />
          <stop offset="1" stopColor="#0C2236" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={W} height={H} rx="12" fill="#0E1A2B" />
      <line x1={PAD_X} x2={W - PAD_X} y1={MID} y2={MID} stroke="#C8A252" strokeOpacity="0.3" strokeDasharray="2 4" />
      <text x={W - PAD_X} y={MID - 4} textAnchor="end" fill="#C8A252" fillOpacity="0.6" fontFamily="JetBrains Mono, monospace" fontSize="7" letterSpacing="1">
        MEAN LEVEL
      </text>
      <path d={area} fill="url(#kl-tide-water)" />
      <path d={line} fill="none" stroke="#9CC6E4" strokeWidth="1.8" />
      {hours.map((t, i) => (
        <g key={t}>
          <line x1={x(t)} x2={x(t)} y1={H - 22} y2={H - 18} stroke="#C8A252" strokeOpacity="0.6" />
          <text x={x(t)} y={H - 8} textAnchor={i === 0 ? 'start' : i === hours.length - 1 ? 'end' : 'middle'} fill="#EAE3D2" fillOpacity="0.75" fontFamily="JetBrains Mono, monospace" fontSize="8">
            {hhmm(t)}
          </text>
        </g>
      ))}
      {r.turns.map((t) => (
        <g key={t.t} data-turn={t.kind}>
          <circle cx={x(t.t)} cy={yy(t.h)} r="3" fill={t.kind === 'high' ? '#F4D58D' : '#7CCAD8'} stroke="#0E1A2B" strokeWidth="1" />
          <text x={x(t.t)} y={t.kind === 'high' ? yy(t.h) - 7 : yy(t.h) + 13} textAnchor="middle" fill={t.kind === 'high' ? '#F4D58D' : '#9CC6E4'} fontFamily="JetBrains Mono, monospace" fontSize="8" paintOrder="stroke" stroke="#0E1A2B" strokeWidth="2.5">
            {t.kind === 'high' ? 'HW' : 'LW'} {hhmm(t.t)}
          </text>
        </g>
      ))}
      <line x1={nowX} x2={nowX} y1={8} y2={H - 22} stroke="#E9C46A" strokeWidth="1.2" />
      <circle cx={nowX} cy={yy(r.nowH)} r="4.5" fill="#E9C46A" stroke="#0E1A2B" strokeWidth="1.2" />
      <text x={nowX + 5} y={16} fill="#E9C46A" fontFamily="JetBrains Mono, monospace" fontSize="8" letterSpacing="1">
        NOW {r.rising ? '▲' : '▼'}
      </text>
    </svg>
  )
}

/** Sun, Earth and Moon from above, with the pull meter. */
function MoonPull({ r }: { r: TideReading }) {
  const a = (r.phaseAngle * Math.PI) / 180
  // The Sun is off to the left; the Moon is drawn at its elongation from the Sun's direction.
  const mx = 60 - Math.cos(a) * 34
  const my = 40 - Math.sin(a) * 34
  const frac = (r.pull - 0.54) / (1.46 - 0.54)
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 120 80" className="h-[70px] w-[105px] shrink-0" aria-hidden="true">
        <rect width="120" height="80" rx="10" fill="#0E1A2B" />
        <g stroke="#F4D58D" strokeOpacity="0.5" strokeWidth="1">
          <line x1="2" y1="34" x2="14" y2="34" />
          <line x1="2" y1="46" x2="14" y2="46" />
        </g>
        <text x="8" y="22" textAnchor="middle" fill="#F4D58D" fontFamily="JetBrains Mono, monospace" fontSize="7">
          SUN
        </text>
        <line x1="60" y1="40" x2={mx} y2={my} stroke="#C8A252" strokeOpacity="0.5" strokeDasharray="2 2" />
        {/* the tidal bulge, drawn toward the Moon and stretched by the combined pull */}
        <ellipse cx="60" cy="40" rx={12 + 6 * frac} ry={11 - frac} fill="#3E7BA6" fillOpacity="0.35" transform={`rotate(${((Math.atan2(my - 40, mx - 60) * 180) / Math.PI).toFixed(1)} 60 40)`} />
        <circle cx="60" cy="40" r="9" fill="#2D5E86" stroke="#9CC6E4" strokeWidth="0.8" />
        <circle cx={mx} cy={my} r="5" fill="#F2EBD9" />
      </svg>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="kl-eyebrow">Moon-pull gauge</span>
        <div className="relative h-2.5 rounded-full bg-gradient-to-r from-[#7CCAD8]/40 via-[#C8A252]/40 to-[#F4D58D]/80" data-pull={r.pull.toFixed(2)}>
          <span className="absolute top-1/2 h-4 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded bg-[#E9C46A] ring-2 ring-[#0E1A2B]" style={{ left: `${Math.round(frac * 100)}%` }} />
        </div>
        <div className="flex justify-between font-mono text-[0.58rem] uppercase tracking-[0.1em] text-faint">
          <span>Neaps 0.54×</span>
          <span className="text-[0.72rem] font-medium text-ink">{r.pull.toFixed(2)}×</span>
          <span>Springs 1.46×</span>
        </div>
        <span className="font-serif text-[0.78rem] italic leading-snug text-faint">Sun and Moon together, against the Moon’s pull alone</span>
      </div>
    </div>
  )
}

function TurnRow({ label, t, now, hhmm, day }: { label: string; t: TideTurn | null; now: number; hhmm: (ms: number) => string; day: (ms: number) => string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-hairline px-2.5 py-2">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.95rem] tabular-nums text-ink">{t ? `${day(t.t)} ${hhmm(t.t)}` : '—'}</span>
      {t && <span className="font-mono text-[0.62rem] text-faint">{inHours(t.t - now)}</span>}
    </div>
  )
}

/** NOAA's own high and low waters for the nearest U.S. tide station. */
function NoaaTable({ tides, now, hhmm, day, zone }: { tides: NoaaTides; now: number; hhmm: (ms: number) => string; day: (ms: number) => string; zone: string }) {
  const past = tides.turns.filter((t) => t.t <= now).slice(-1)
  const next = tides.turns.filter((t) => t.t > now).slice(0, 4)
  const rows = [...past, ...next]
  const s = tides.station
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-hairline px-3 py-3" data-noaa-tides={s.id}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="kl-eyebrow">NOAA tide predictions</span>
        <span className="font-mono text-[0.62rem] text-faint">
          {s.name}
          {s.state ? `, ${s.state}` : ''} · {tides.distanceNm < 1 ? 'here' : `${Math.round(tides.distanceNm)} nm away`}
        </span>
      </div>
      <div className="grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-1 font-mono text-[0.85rem] tabular-nums">
        {rows.map((t) => {
          const gone = t.t <= now
          return (
            <div key={t.t} className={`contents ${gone ? 'text-faint' : 'text-ink'}`}>
              <span className={t.type === 'H' ? 'text-[#F4D58D]' : 'text-[#9CC6E4]'}>{t.type === 'H' ? 'High' : 'Low'}</span>
              <span>
                {day(t.t)} {hhmm(t.t)}
                <span className="pl-2 text-[0.62rem] text-faint">{gone ? 'past' : inHours(t.t - now)}</span>
              </span>
              <span className="text-right">
                {t.ft.toFixed(1)} ft <span className="text-[0.62rem] text-faint">{t.m.toFixed(2)} m</span>
              </span>
            </div>
          )
        })}
      </div>
      <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
        <a href={`https://tidesandcurrents.noaa.gov/noaatidepredictions.html?id=${encodeURIComponent(s.id)}`} target="_blank" rel="noopener" className="underline decoration-dotted hover:text-ink">
          NOAA CO-OPS station {s.id}
        </a>{' '}
        · harmonic predictions above MLLW · times in {zone}
      </p>
    </div>
  )
}

export function TideGaugeCard({ lat, lon, coastalOnly = false }: { lat: number; lon: number; coastalOnly?: boolean }) {
  const mode = useStore(clockMode)
  const clock = useMemo(() => clockFor(mode, lat, lon), [mode, lat, lon])
  // Read once a minute: the curve, the state and the turns move with the clock.
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  const r = useMemo(() => readTide(lat, lon, new Date(now)), [lat, lon, now])

  // A tapped point at sea or inland shows the gauge only within reach of a coast.
  const [coastal, setCoastal] = useState<boolean | null>(coastalOnly ? null : true)
  useEffect(() => {
    if (!coastalOnly) return
    let live = true
    void prepareCoast().then(() => live && setCoastal(coastDistanceNm(lat, lon, 25) <= 25))
    return () => {
      live = false
    }
  }, [coastalOnly, lat, lon])
  // Real station tides in U.S. waters; the astronomical curve stays as the backdrop.
  const [noaa, setNoaa] = useState<{ key: string; result: NoaaTidesResult } | null>(null)
  const [tries, setTries] = useState(0)
  const noaaKey = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const usable = !!coastal && inUsWaters(lat, lon)
  useEffect(() => {
    if (!usable) return
    let live = true
    void fetchNoaaTides(lat, lon).then((result) => live && setNoaa({ key: noaaKey, result }))
    return () => {
      live = false
    }
  }, [usable, lat, lon, noaaKey, tries])
  const answer = usable && noaa?.key === noaaKey ? noaa.result : null
  const station = answer?.tides ?? null
  const noaaFailed = answer?.failed === true
  const nextTurn = station?.turns.find((t) => t.t > now) ?? null
  if (!coastal) return null

  const spring = r.phase === 'spring'
  return (
    <section className="mb-5 flex flex-col gap-3 border-t border-hairline pt-5" aria-label="Astronomical tide and Moon-pull gauge" data-tide-card data-phase={r.phase} data-rising={r.rising ? 'true' : 'false'} data-next-high={r.nextHigh?.t ?? ''} data-next-low={r.nextLow?.t ?? ''}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-[1.05rem] font-semibold text-accent">≈</span>
          <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Tide &amp; Moon-Pull</h3>
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.14em] ${
            spring ? 'border-[#E9C46A] bg-[#E9C46A]/15 text-[#F4D58D]' : 'border-[#7CCAD8] bg-[#7CCAD8]/10 text-[#9CD7E2]'
          }`}
          data-tide-badge
        >
          {spring ? (r.perigean && Math.abs(r.daysFromSyzygy) < 2 ? 'Spring Tide · perigean' : 'Spring Tide') : 'Neap Tide'}
        </span>
      </div>
      {/* NOAA's own high and low waters are the headline wherever a U.S. station covers this place. */}
      {station && <NoaaTable tides={station} now={now} hhmm={clock.hhmm} day={clock.day} zone={clock.long} />}
      {nextTurn && (
        <p className="font-serif text-[1rem] leading-snug text-ink/90">
          Next {nextTurn.type === 'H' ? 'high' : 'low'} water {clock.day(nextTurn.t)} at {clock.hhmm(nextTurn.t)} — {nextTurn.ft.toFixed(1)} ft above MLLW.
        </p>
      )}
      <p className="font-serif text-[1rem] leading-snug text-ink/90" aria-live="polite">
        The tide is <strong className="font-semibold">{r.rising ? 'rising (on the flood)' : 'falling (on the ebb)'}</strong>.{' '}
        {spring
          ? Math.abs(r.daysFromSyzygy) < 0.5
            ? 'The Moon and Sun are in line today: springs.'
            : `${r.daysFromSyzygy > 0 ? 'Springs come in' : 'Springs were'} ${daysText(r.daysFromSyzygy)}${r.daysFromSyzygy > 0 ? '' : ' ago'}, at the ${Math.abs(((r.phaseAngle + 360) % 360) - 180) < 90 ? 'full' : 'new'} Moon.`
          : Math.abs(r.daysFromQuarter) < 0.5
            ? 'The Moon is at a quarter today: neaps.'
            : `${r.daysFromQuarter > 0 ? 'Neaps come in' : 'Neaps were'} ${daysText(r.daysFromQuarter)}${r.daysFromQuarter > 0 ? '' : ' ago'}, at the quarter Moon.`}
      </p>
      <details open={!station} className="rounded-lg border border-hairline px-3 py-2" data-tide-model>
        <summary className="kl-focus cursor-pointer font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
          How the astronomical tide model is calculated
        </summary>
        <p className="mt-2 font-serif text-[0.9rem] leading-relaxed text-muted">
          Basins, wind and pressure shift real tide times from this pure lunar model, so where a NOAA table is shown above, that is the one to trust.
        </p>
        <div className="mt-3 flex flex-col gap-3">
      <TideWave r={r} hhmm={clock.hhmm} />
      {!station && (
        <div className="grid grid-cols-2 gap-1.5">
          <TurnRow label="Next high water" t={r.nextHigh} now={r.now} hhmm={clock.hhmm} day={clock.day} />
          <TurnRow label="Next low water" t={r.nextLow} now={r.now} hhmm={clock.hhmm} day={clock.day} />
        </div>
      )}
      <MoonPull r={r} />
      <div className="flex flex-col gap-2 font-serif text-[0.95rem] leading-relaxed text-ink/90">
        <p>
          {spring ? (
            <>
              With the Sun and Moon in line, at new and full Moon, their pulls add: high waters run higher and low waters lower. More water
              must move in the same six hours, so tidal streams run hardest in narrows and over bars, and the low waters uncover shoals
              and wrecks that are covered at neaps.
              {r.perigean ? ' The Moon is also near perigee, its closest, so these springs run larger still (a perigean or “king” tide).' : ''}
            </>
          ) : (
            <>
              With the Moon at a quarter, it and the Sun pull at right angles and partly cancel. The range is smallest, the streams are
              slack, and a ship over a shoal has the least water to spare at high water but the most at low.
            </>
          )}
        </p>
        <p className="text-[0.9rem] text-muted">
          Next springs {r.nextSpring ? `about ${r.nextSpring.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}` : '—'} · next neaps{' '}
          {r.nextNeap ? `about ${r.nextNeap.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}` : '—'}. Seas take a day or two to answer, so the
          biggest tides usually come one to two days after the full or new Moon.
        </p>
      </div>
      <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
        {station ? 'The curve: a global astronomical estimate for comparison; the table above is NOAA’s. ' : ''}Astronomical estimate from the Moon’s and Sun’s hour angles at this meridian, computed in your browser; times in {clock.long}. High water is
        drawn as the Moon crosses the meridian; each real port lags that by its own interval (HWF&amp;C on old charts), and basins, wind and
        pressure change heights and times. Not for navigation: use official tide tables.
      </p>
        </div>
      </details>
      {usable && !station && noaaFailed && (
        <p className="flex flex-wrap items-center gap-2 font-mono text-[0.7rem] text-faint" data-noaa-tides-failed>
          NOAA’s tide table isn’t answering just now.
          <button
            type="button"
            onClick={() => setTries((t) => t + 1)}
            className="kl-focus min-h-[44px] rounded-full border border-line px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
          >
            Try again
          </button>
        </p>
      )}
    </section>
  )
}
