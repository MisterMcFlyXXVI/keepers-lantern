import { useMemo, useState } from 'react'
import type { Conditions } from '../lib/marineWeather'
import { CLOUD_GENERA, ETAGE_LABEL, altitudeBand, classifyClouds, findGenus, type CloudGenus, type GenusId } from '../utils/cloudClassifier'

/**
 * The Cloud Genera Field Card: the likeliest of the ten WMO genera overhead,
 * read from Open-Meteo's decks, barometer, humidity and present weather, with a
 * drawn profile at its height, the physics of how it forms and the sayings
 * seamen kept about it. Any of the ten can be browsed.
 */

const W = 320
const H = 188
const TOP_KM = 14
const SEA = 166
/** Height in km → y. */
const y = (km: number) => SEA - (km / TOP_KM) * (SEA - 14)

const INK = '#EEF2F7'
const GREY = '#B9C2CE'
const DARK = '#6E7A8A'

function Heap({ x, base, top, w, fill = INK }: { x: number; base: number; top: number; w: number; fill?: string }) {
  const yb = y(base)
  const yt = y(top)
  const h = yb - yt
  return (
    <g fill={fill}>
      <rect x={x - w / 2} y={yb - h * 0.45} width={w} height={h * 0.45} rx={4} />
      <circle cx={x - w * 0.22} cy={yb - h * 0.5} r={w * 0.26} />
      <circle cx={x + w * 0.2} cy={yb - h * 0.55} r={w * 0.3} />
      <circle cx={x} cy={yt + w * 0.3} r={w * 0.32} />
    </g>
  )
}

/** The genus drawn at its height above a strip of sea. */
function GenusShape({ id }: { id: GenusId }) {
  switch (id) {
    case 'Ci':
      return (
        <g stroke={INK} strokeWidth="1.5" strokeLinecap="round" fill="none">
          {[0, 1, 2, 3].map((k) => (
            <path key={k} d={`M${100 + k * 52} ${y(9.5 - (k % 2) * 1.2)}c14 -9 30 -11 44 -6c-4 -1 -9 2 -10 6`} opacity={0.9 - k * 0.1} />
          ))}
        </g>
      )
    case 'Cc':
      return (
        <g fill={INK}>
          {Array.from({ length: 4 }, (_, row) =>
            Array.from({ length: 14 }, (_, k) => <circle key={`${row}-${k}`} cx={104 + k * 14 + (row % 2) * 7} cy={y(8.6) + row * 5} r={2.2} opacity={0.85} />),
          )}
        </g>
      )
    case 'Cs':
      return (
        <g>
          <rect x={92} y={y(9.2)} width={220} height={y(7.6) - y(9.2)} rx={6} fill={INK} opacity={0.28} />
          <circle cx={230} cy={y(8.4)} r={6} fill="#FFF4D6" />
          <circle cx={230} cy={y(8.4)} r={17} fill="none" stroke="#FFF4D6" strokeOpacity={0.75} strokeWidth={1.2} />
        </g>
      )
    case 'Ac':
      return (
        <g fill={INK}>
          {Array.from({ length: 2 }, (_, row) =>
            Array.from({ length: 7 }, (_, k) => (
              <g key={`${row}-${k}`} opacity={0.92}>
                <ellipse cx={108 + k * 30 + row * 14} cy={y(4.4) + row * 9} rx={12} ry={6} />
                <ellipse cx={108 + k * 30 + row * 14} cy={y(4.4) + row * 9 + 3} rx={12} ry={4} fill={GREY} />
              </g>
            )),
          )}
        </g>
      )
    case 'As':
      return (
        <g>
          <rect x={92} y={y(5.6)} width={220} height={y(3.2) - y(5.6)} rx={6} fill={GREY} opacity={0.8} />
          <circle cx={210} cy={y(4.4)} r={7} fill="#F2EBD9" opacity={0.45} />
        </g>
      )
    case 'Ns':
      return (
        <g>
          <path d={`M92 ${y(5)} q30 -8 60 0 t60 0 t60 0 t40 0 V${y(0.7)} H92 Z`} fill={DARK} />
          <g stroke="#9DB3C8" strokeWidth="1.1" opacity={0.8}>
            {Array.from({ length: 22 }, (_, k) => (
              <line key={k} x1={98 + k * 10} y1={y(0.7) + 2} x2={94 + k * 10} y2={SEA - 2} />
            ))}
          </g>
        </g>
      )
    case 'Cu':
      return (
        <g>
          <Heap x={130} base={1.1} top={2.6} w={42} />
          <Heap x={204} base={1.1} top={3.4} w={52} />
          <Heap x={276} base={1.1} top={2.3} w={36} />
        </g>
      )
    case 'St':
      return <rect x={92} y={y(0.9)} width={220} height={y(0.25) - y(0.9)} rx={4} fill={GREY} opacity={0.85} />
    case 'Sc':
      return (
        <g fill={GREY}>
          {Array.from({ length: 7 }, (_, k) => (
            <ellipse key={k} cx={108 + k * 31} cy={y(1.25)} rx={19} ry={7 + (k % 3)} opacity={0.9} />
          ))}
          <rect x={92} y={y(1.25)} width={220} height={5} fill={DARK} opacity={0.6} />
        </g>
      )
    case 'Cb':
      return (
        <g>
          <path d={`M150 ${y(1)} C148 ${y(5)} 166 ${y(9)} 170 ${y(11.6)} L118 ${y(12)} Q190 ${y(13)} 300 ${y(11.8)} L240 ${y(11.4)} C236 ${y(8)} 256 ${y(4)} 252 ${y(1)} Z`} fill={INK} />
          <path d={`M150 ${y(1)} H252 V${y(0.8)} H150 Z`} fill={DARK} />
          <g stroke="#9DB3C8" strokeWidth="1.4" opacity={0.85}>
            {Array.from({ length: 9 }, (_, k) => (
              <line key={k} x1={160 + k * 10} y1={y(0.8) + 2} x2={154 + k * 10} y2={SEA - 2} />
            ))}
          </g>
          <path d={`M206 ${y(3)} l-8 14 h8 l-6 14`} stroke="#FFE3A1" strokeWidth="1.6" fill="none" />
        </g>
      )
  }
}

function CloudProfile({ g }: { g: CloudGenus }) {
  const bands = [
    { label: 'HIGH', from: 7, to: 13.7 },
    { label: 'MIDDLE', from: 2, to: 7 },
    { label: 'LOW', from: 0, to: 2 },
  ]
  const tick = [2, 5, 7, 10, 13]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${g.name} drawn at its height: ${altitudeBand(g).m}`} data-cloud-profile={g.id}>
      <defs>
        <linearGradient id="kl-genus-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0E1A2B" />
          <stop offset="1" stopColor="#24425F" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width={W} height={H} rx="12" fill="url(#kl-genus-sky)" />
      {bands.map((b) => (
        <g key={b.label}>
          <rect x={86} y={y(b.to)} width={W - 90} height={y(b.from) - y(b.to)} fill="#C8A252" opacity={(g.etage === 'high' && b.label === 'HIGH') || (g.etage === 'middle' && b.label === 'MIDDLE') || ((g.etage === 'low' || g.etage === 'vertical') && b.label === 'LOW') ? 0.09 : 0} />
          <line x1={86} x2={W - 4} y1={y(b.to)} y2={y(b.to)} stroke="#C8A252" strokeOpacity="0.2" strokeDasharray="2 4" />
          <text x={W - 8} y={y(b.to) + 10} textAnchor="end" fill="#C8A252" fillOpacity="0.7" fontFamily="JetBrains Mono, monospace" fontSize="7" letterSpacing="1.2">
            {b.label}
          </text>
        </g>
      ))}
      {/* the altitude ladder, km and thousands of feet */}
      <line x1={46} x2={46} y1={y(TOP_KM)} y2={SEA} stroke="#C8A252" strokeOpacity="0.6" />
      {tick.map((km) => (
        <g key={km}>
          <line x1={42} x2={50} y1={y(km)} y2={y(km)} stroke="#C8A252" strokeOpacity="0.7" />
          <text x={38} y={y(km) + 3} textAnchor="end" fill="#EAE3D2" fontFamily="JetBrains Mono, monospace" fontSize="8">
            {km} km
          </text>
          <text x={54} y={y(km) + 3} fill="#C8A252" fontFamily="JetBrains Mono, monospace" fontSize="7">
            {Math.round((km * 3280.84) / 1000)}k ft
          </text>
        </g>
      ))}
      <GenusShape id={g.id} />
      <rect x="0" y={SEA} width={W} height={H - SEA} fill="#0C2236" />
      <path d={`M0 ${SEA + 3} q12 -3 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`} stroke="#7FA6C4" strokeWidth="1" fill="none" opacity="0.7" />
      <text x={W - 10} y={H - 7} textAnchor="end" fill="#E9C46A" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="14" fontWeight="700">
        {g.name} ({g.id})
      </text>
    </svg>
  )
}

/** The deck instruments beside the sky: the glass and its tendency, the wind and the visibility. */
function Barometer({ c, glass }: { c: Conditions; glass: { hpa: number; word: string } | null }) {
  const t = c.pressureTendency3h
  const trend = !Number.isFinite(t) ? 'tendency unknown' : t <= -3 ? `falling fast, ${t.toFixed(1)} hPa / 3 h` : t <= -0.5 ? `falling, ${t.toFixed(1)} hPa / 3 h` : t >= 2 ? `rising fast, +${t.toFixed(1)} hPa / 3 h` : t >= 0.5 ? `rising, +${t.toFixed(1)} hPa / 3 h` : 'steady'
  const vis = c.visibilityM == null || !Number.isFinite(c.visibilityM) ? '—' : c.visibilityM >= 10_000 ? `${Math.round(c.visibilityM / 1000)} km` : `${(c.visibilityM / 1000).toFixed(1)} km`
  const cell = (label: string, value: string, sub?: string) => (
    <div className="rounded-lg border border-hairline px-2.5 py-1.5">
      <dt className="kl-eyebrow">{label}</dt>
      <dd className="font-mono text-[0.78rem] tabular-nums text-ink">{value}</dd>
      {sub && <dd className="font-mono text-[0.58rem] text-faint">{sub}</dd>}
    </div>
  )
  return (
    <dl className="grid grid-cols-3 gap-1.5" data-barometer>
      {cell('The glass', glass ? `${glass.hpa.toFixed(0)} hPa` : '—', glass ? `${glass.word} · ${trend}` : trend)}
      {cell('Wind', Number.isFinite(c.windKn) ? `${Math.round(c.windKn)} kn` : '—')}
      {cell('Visibility', vis)}
    </dl>
  )
}

export function CloudGeneraCard({ c }: { c: Conditions }) {
  const verdict = useMemo(
    () =>
      classifyClouds({
        low: c.cloudLow,
        mid: c.cloudMid,
        high: c.cloudHigh,
        total: c.cloudCover,
        pressureHpa: c.pressureHpa,
        pressureMslHpa: c.pressureMslHpa,
        humidity: c.humidity,
        weatherCode: c.weatherCode,
        precipMm: c.precipMm,
        windKn: c.windKn,
        visibilityM: c.visibilityM,
        tendency3h: c.pressureTendency3h,
      }),
    [c],
  )
  const [browse, setBrowse] = useState<GenusId | null>(null)
  const g = browse ? findGenus(browse) : (verdict.genus ?? verdict.runnerUp ?? findGenus('Cu'))
  const band = altitudeBand(g)
  const status = browse
    ? 'From the field guide'
    : verdict.genus
      ? verdict.confidence === 'likely'
        ? 'Likely overhead now'
        : 'Possibly overhead now'
      : 'Sky clear: nothing of note overhead'

  return (
    <section className="kl-crossover flex flex-col gap-3 rounded-xl px-4 py-3" aria-label="Cloud & Barometer Field Card" data-cloud-card data-genus={verdict.genus?.id ?? 'clear'} data-shown={g.id}>
      <div className="flex flex-col gap-0.5">
        <span className="kl-eyebrow">Cloud &amp; Barometer Field Card</span>
        <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-accent" aria-live="polite">
          {status}
        </p>
        <h4 className="font-display text-[1.4rem] font-semibold leading-tight text-ink">
          {g.name} <span className="font-mono text-[0.8rem] text-faint">{g.id}</span>
        </h4>
        <p className="font-serif text-[0.9rem] italic text-muted">
          Latin: “{g.latin}” · {ETAGE_LABEL[g.etage]}
          {!browse && !verdict.genus ? ' · the cloud most likely to come first' : ''}
        </p>
      </div>
      <CloudProfile g={g} />
      <Barometer c={c} glass={verdict.glass} />
      <dl className="grid grid-cols-2 gap-1.5" data-altitude-band>
        <div className="rounded-lg border border-hairline px-2.5 py-1.5">
          <dt className="kl-eyebrow">Height (feet)</dt>
          <dd className="font-mono text-[0.78rem] tabular-nums text-ink">{band.ft}</dd>
        </div>
        <div className="rounded-lg border border-hairline px-2.5 py-1.5">
          <dt className="kl-eyebrow">Height (metres)</dt>
          <dd className="font-mono text-[0.78rem] tabular-nums text-ink">{band.m}</dd>
        </div>
      </dl>
      <div className="flex flex-col gap-2 font-serif text-[0.97rem] leading-relaxed text-ink/90">
        <p>
          <span className="kl-eyebrow mr-1.5">Look</span>
          {g.look}
        </p>
        <p>
          <span className="kl-eyebrow mr-1.5">How it forms</span>
          {g.physics}
        </p>
        <p>
          <span className="kl-eyebrow mr-1.5">At sea</span>
          {g.omen}
        </p>
      </div>
      <div className="flex flex-col gap-2 border-l-2 border-[#B08A47]/70 pl-3" data-proverbs>
        <span className="kl-eyebrow">Sailors’ weather lore</span>
        {g.proverbs.map((p) => (
          <figure key={p.text} className="flex flex-col">
            <blockquote className="font-display text-[1.08rem] italic leading-snug text-ink">“{p.text}”</blockquote>
            <figcaption className="font-mono text-[0.6rem] text-faint">{p.source}</figcaption>
          </figure>
        ))}
      </div>
      {!browse && (
        <p className="font-mono text-[0.62rem] leading-relaxed text-faint">
          Read from {verdict.reasons.join('; ')}.{verdict.runnerUp && verdict.genus ? ` Also possible: ${verdict.runnerUp.name}.` : ''} A model sees how full each deck is, not
          the shape of the cloud: compare with the sky.
        </p>
      )}
      <div className="flex flex-col gap-1.5">
        <span className="kl-eyebrow">The ten genera</span>
        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Browse the ten cloud genera">
          {CLOUD_GENERA.map((x) => (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={g.id === x.id}
              title={x.name}
              onClick={() => setBrowse(x.id === verdict.genus?.id ? null : x.id)}
              className={`kl-focus inline-flex min-h-[32px] min-w-[40px] items-center justify-center rounded-full border px-2 font-mono text-[0.68rem] transition-colors ${
                g.id === x.id ? 'border-accent bg-accent-soft text-accent' : 'border-line text-ink hover:bg-accent-soft'
              } ${verdict.genus?.id === x.id ? 'ring-1 ring-[#E9C46A]/60' : ''}`}
            >
              {x.id}
            </button>
          ))}
        </div>
        {browse && (
          <button type="button" onClick={() => setBrowse(null)} className="kl-touch kl-focus self-start rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft">
            Back to the sky overhead
          </button>
        )}
      </div>
    </section>
  )
}
