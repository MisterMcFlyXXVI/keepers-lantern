import { useEffect, useMemo, useState } from 'react'
import { NAV_STARS } from '../data/navStars'
import { compassPoint, formatAzimuth } from '../lib/format'
import { mapHandle, revealGlobe } from '../lib/mapHandle'
import { EYE_HEIGHT_M, formatArc, formatDec, reduceStarSight, sumnerGeometry, sumnerSight, type StarSight } from '../lib/sightReduction'
import type { SkyPlace, SkyReading } from '../lib/sky'

/**
 * The Polar Star Dome: the sky held overhead, with the 57 navigational stars of
 * the Nautical Almanac, Polaris, the planets and the Moon. Choosing a star
 * works its sight reduction (Ho, Zn, GHA, Dec) for the dome's moment and plots
 * the Sumner line of position it gives on the globe.
 */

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

function Figure({ label, value, sub, data }: { label: string; value: string; sub?: string; data?: Record<string, string> }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 rounded-lg border border-hairline px-2.5 py-2" {...data}>
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.92rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.62rem] leading-snug text-faint">{sub}</span>}
    </div>
  )
}

/** The worked sight for one star, and what a navigator does with it. */
function SightReduction({ sight, onClear }: { sight: StarSight; onClear: () => void }) {
  const lopBearing = (sight.zn + 90) % 180
  const show = () => {
    const map = mapHandle.get()
    if (!map) return
    const g = sumnerGeometry(sight)
    const pts = [...g.lop, ...g.azimuth]
    const lons = pts.map((p) => p[0])
    const lats = pts.map((p) => p[1])
    const padding = revealGlobe()
    map.fitBounds(
      [
        [Math.min(...lons), Math.min(...lats)],
        [Math.max(...lons), Math.max(...lats)],
      ],
      { padding: { top: (padding.top ?? 0) + 40, bottom: (padding.bottom ?? 0) + 40, left: (padding.left ?? 0) + 40, right: (padding.right ?? 0) + 40 }, maxZoom: 7.5, duration: 1400 },
    )
  }
  const utc = sight.date.toISOString().slice(0, 19).replace('T', ' ')
  return (
    <section
      className="kl-crossover flex flex-col gap-3 rounded-xl px-3.5 py-3"
      aria-label={`Sight reduction for ${sight.star}`}
      data-sight-panel
      data-star={sight.star}
      data-ho={sight.ho.toFixed(3)}
      data-zn={sight.zn.toFixed(2)}
      data-gha={sight.gha.toFixed(3)}
      data-dec={sight.dec.toFixed(3)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-col">
          <span className="kl-eyebrow">Sextant sight reduction</span>
          <span className="font-display text-[1.25rem] font-semibold leading-tight text-ink">{sight.star}</span>
          <span className="font-mono text-[0.62rem] text-faint">Chronometer {utc} UTC</span>
        </div>
        <button type="button" onClick={onClear} className="kl-touch kl-focus -mr-1 shrink-0 rounded-full border border-line px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft">
          Clear sight
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        <Figure label="Observed alt. Ho" value={formatArc(sight.ho)} sub={`Sextant Hs ${formatArc(sight.hs)}`} data={{ 'data-fig': 'ho' }} />
        <Figure label="True azimuth Zn" value={`${sight.zn.toFixed(1).padStart(5, '0')}° T`} sub={compassPoint(sight.zn)} data={{ 'data-fig': 'zn' }} />
        <Figure label="GHA" value={formatArc(sight.gha)} sub={`GHA ♈ ${formatArc(sight.ghaAries)} + SHA ${formatArc(sight.sha)}`} data={{ 'data-fig': 'gha' }} />
        <Figure label="Declination" value={formatDec(sight.dec)} sub={`LHA ${formatArc(sight.lha)}`} data={{ 'data-fig': 'dec' }} />
      </div>
      {sight.ho < 3 && (
        <p className="font-serif text-[0.9rem] italic text-muted">
          {sight.ho < 0 ? `${sight.star} is below the horizon at this moment, so no sight is possible; the figures show where it lies.` : `${sight.star} is very low: refraction near the horizon is uncertain, and a navigator would choose a higher star.`}
        </p>
      )}
      <p className="font-mono text-[0.64rem] leading-relaxed text-faint">
        Hs − dip {sight.dipMin.toFixed(1)}′ (eye {EYE_HEIGHT_M} m) − refraction {sight.refractionMin.toFixed(1)}′ = Ho. Taken from this very position, so Ho = Hc and the
        intercept is 0.0′: the line runs through the spot.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-[0.66rem] text-ink" data-lop-bearing={lopBearing.toFixed(1)}>
          <span aria-hidden="true" className="inline-block h-[3px] w-6 rounded bg-[#E9C46A]" />
          Sumner line {String(Math.round(lopBearing)).padStart(3, '0')}°–{String(Math.round(lopBearing + 180) % 360).padStart(3, '0')}° T, plotted on the globe
        </span>
        <button type="button" onClick={show} className="kl-touch kl-focus rounded-full border border-[#B08A47] px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft">
          Show on the globe
        </button>
      </div>
      <details className="group" open>
        <summary className="kl-focus cursor-pointer list-none font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent">
          <span className="group-open:hidden">▸ </span>
          <span className="hidden group-open:inline">▾ </span>
          How a navigator uses this sight
        </summary>
        <div className="mt-2 flex flex-col gap-2 font-serif text-[0.95rem] leading-relaxed text-ink/90">
          <p>
            At twilight, when the stars are out but the sea horizon is still sharp, the navigator brings {sight.star} down to the horizon in
            the sextant’s mirrors, rocks the instrument to find the lowest point of the arc, and calls “Mark!”. A mate notes the{' '}
            <em>chronometer</em>, which keeps Greenwich time to the second, and reads the altitude off the brass arc.
          </p>
          <p>
            Dip (the eye stands above the sea) and refraction (the air bends starlight) are taken off to give the observed altitude, Ho. The{' '}
            <em>Nautical Almanac</em> gives the star’s GHA and declination for that second. Everywhere on Earth that sees the star at exactly Ho
            lies on one circle around the point beneath the star. That circle is thousands of miles across, so near the ship it is a
            straight line at right angles to the azimuth: the <em>Sumner line</em>, first found by Captain Thomas Sumner in December 1837
            off the Welsh coast.
          </p>
          <p>
            One line says only “somewhere along here”. A second star 60–90° round the horizon crosses it, a third checks it, and where the
            lines meet is the fix. A minute of arc wrong on the sextant moves the line a nautical mile; four seconds wrong on the chronometer
            moves it up to a mile east or west.
          </p>
        </div>
      </details>
    </section>
  )
}

export function CelestialDome({ sky, lat, lon }: { sky: SkyReading; lat: number; lon: number }) {
  const [active, setActive] = useState<Active>(null)
  const [sightStar, setSightStar] = useState<string | null>(null)
  const [bg, fg] = skyColour(sky.sun.alt)
  const visibleStars = sky.stars.filter((s) => s.alt > 0)
  const almanacUp = visibleStars.filter((s) => s.n > 0).length
  const visiblePlanets = sky.planets.filter((p) => p.alt > 0)
  const moonUp = sky.moon.alt > 0

  const sight = useMemo(() => {
    if (!sightStar) return null
    const star = NAV_STARS.find((s) => s.name === sightStar)
    return star ? reduceStarSight(star, lat, lon, sky.date) : null
  }, [sightStar, lat, lon, sky.date])

  // The plotted line follows the worked sight, and goes when the dome closes.
  useEffect(() => {
    sumnerSight.set(sight)
  }, [sight])
  useEffect(() => () => sumnerSight.set(null), [])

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

  const preview = (a: Active) => (e: React.SyntheticEvent) => {
    e.stopPropagation()
    setActive(a)
  }
  /** A click, tap or Enter on a star works its sight; hover and focus only name it. */
  const choose = (a: Active) => (e: React.SyntheticEvent) => {
    e.stopPropagation()
    setActive(a)
    if (a?.kind === 'star') setSightStar(a.name)
  }
  const focusProps = (a: Active, label: string) => ({
    tabIndex: 0,
    role: 'button' as const,
    'aria-label': label,
    onClick: choose(a),
    onFocus: preview(a),
    onMouseEnter: preview(a),
    onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), choose(a)(e)),
    className: 'kl-sky-object cursor-pointer outline-none',
  })

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto w-full max-w-[360px] touch-manipulation select-none"
        role="group"
        aria-label={`Sky chart: ${visibleStars.length} navigational stars and ${visiblePlanets.length} planets above the horizon`}
        data-star-dome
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

        {/* the worked sight: the star's bearing from the zenith */}
        {sight &&
          (() => {
            const s = sky.stars.find((x) => x.name === sight.star)
            if (!s || s.alt <= 0) return null
            const p = project(s)
            return <line x1={C} y1={C} x2={p.x} y2={p.y} stroke="#E9C46A" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="3 3" pointerEvents="none" />
          })()}

        {visibleStars.map((s) => {
          const p = project(s)
          const r = Math.max(0.9, 3.3 - 0.62 * s.mag)
          const on = (active?.kind === 'star' && active.name === s.name) || sight?.star === s.name
          return (
            <g
              key={s.name}
              data-star={s.name}
              {...focusProps({ kind: 'star', name: s.name }, `${s.name}, altitude ${s.alt.toFixed(0)}°, bearing ${s.az.toFixed(0)}°. Work a sextant sight`)}
            >
              <circle cx={p.x} cy={p.y} r={12} fill="transparent" />
              {s.featured && <circle cx={p.x} cy={p.y} r={r * 3.4} fill="url(#kl-star-halo)" />}
              {sight?.star === s.name && <circle cx={p.x} cy={p.y} r={r + 5} fill="none" stroke="#E9C46A" strokeWidth="1" />}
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
            <p className="font-mono text-[0.66rem] text-faint">
              {activeInfo.sub}
              {active?.kind === 'star' && sightStar !== active.name ? ' · tap to work a sextant sight' : ''}
            </p>
          </>
        ) : (
          <p className="font-serif text-[0.9rem] italic text-muted">
            {almanacUp} of the 57 navigational stars are above the horizon{visibleStars.some((s) => s.n === 0) ? ', with Polaris' : ''}. Tap a star to
            work a sextant sight and plot its line of position; hover a planet or the Moon for its altitude and bearing.
          </p>
        )}
      </div>

      {sight && <SightReduction sight={sight} onClear={() => setSightStar(null)} />}
    </div>
  )
}
