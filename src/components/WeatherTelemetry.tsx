import { beaufort } from '../lib/beaufort'
import { compassPoint, formatAzimuth } from '../lib/format'
import type { Conditions } from '../lib/marineWeather'
import type { WeatherState } from '../hooks/useConditions'
import { CloudGeneraCard } from './CloudGeneraCard'

/**
 * Weather telemetry for a reading: Open-Meteo's three cloud decks over a sea
 * drawn to the Beaufort force, the barometer, humidity and visibility, the
 * Cloud Genera Field Card and the Beaufort wind scale.
 */

const pct = (v: number) => (Number.isFinite(v) ? Math.round(v) : 0)

/** Three decks of cloud over a sea drawn to the Beaufort force. */
function CloudLayerDiagram({ c }: { c: Conditions }) {
  const known = beaufort(c.windKn).force
  // An unknown wind draws a calm sea with no force number.
  const force = Math.max(0, known)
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
        SEA · FORCE {known < 0 ? '—' : force}
      </text>
    </svg>
  )
}

function Readout({ label, value, sub, wide }: { label: string; value: string; sub?: string; wide?: boolean }) {
  return (
    <div className={`${wide ? 'col-span-2 ' : ''}flex min-w-0 flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5`}>
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

export function Telemetry({ w }: { w: WeatherState }) {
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
          value={Number.isFinite(c.windKn) ? `${c.windKn.toFixed(0)} kn` : '—'}
          sub={Number.isFinite(c.windFrom) ? `from ${compassPoint(c.windFrom)} · ${formatAzimuth(c.windFrom)}` : undefined}
        />
        <Readout
          label="Barometer"
          value={`${(Number.isFinite(c.pressureMslHpa) ? c.pressureMslHpa : c.pressureHpa).toFixed(0)} hPa`}
          sub={Number.isFinite(c.pressureMslHpa) ? `sea level · ${c.pressureHpa.toFixed(0)} hPa at the surface` : `${c.pressureHpa.toFixed(1)} mb at the surface`}
        />
        <Readout label="Humidity" value={Number.isFinite(c.humidity) ? `${pct(c.humidity)}%` : '—'} sub={Number.isFinite(c.tempC) ? `air ${c.tempC.toFixed(0)} °C` : undefined} />
        <Readout label="Total cloud" value={`${pct(c.cloudCover)}%`} sub={`${Math.round((pct(c.cloudCover) / 100) * 8)} oktas`} />
        <Readout
          wide
          label="Visibility"
          value={nm === null ? '—' : nm >= 10 ? '10+ nm' : `${nm.toFixed(1)} nm`}
          sub={c.visibilityM === null ? undefined : `${(c.visibilityM / 1000).toFixed(1)} km`}
        />
      </div>
      <CloudGeneraCard c={c} />
      <section className="kl-crossover rounded-xl px-4 py-3">
        <span className="kl-eyebrow">Beaufort Wind Scale</span>
        <p className="mt-1 font-display text-[1.35rem] font-semibold leading-tight text-ink">
          {b.force < 0 ? b.name : `Force ${b.force}: ${b.name}`}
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

