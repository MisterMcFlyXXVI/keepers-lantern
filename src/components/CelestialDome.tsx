import { useEffect, useMemo, useState } from 'react'
import type { NavStar } from '../data/sky/navStars'
import { CONSTELLATIONS, DEEP_SKY, FIGURE_OF, STAR_NOTES, asNavStar, catalogStar, eclipticPoints, galacticPoints } from '../data/sky/starCatalog'
import { compassPoint } from '../lib/format'
import { mapHandle, revealGlobe } from '../lib/mapHandle'
import { EYE_HEIGHT_M, formatArc, formatDec, reduceBodySight, reduceStarSight, starBodySight, sumnerGeometry, sumnerSight, type BodySight, type StarSight } from '../lib/sightReduction'
import { bodyDistanceAu, skyPlacer, type SkyPlace, type SkyReading } from '../lib/sky'

/**
 * The Polar Star Dome: the sky held overhead, with the 57 navigational stars of
 * the Nautical Almanac, Polaris, the Sun, the planets and the Moon, nine constellation
 * figures, the Milky Way, the ecliptic and four deep-sky showpieces. Tapping
 * anything opens its card (magnitude, distance, lore, live Ho and Zn); for a
 * star, the card's switch works the sight reduction (Ho, Zn, GHA, Dec) for the
 * dome's moment and plots the Sumner line of position it gives on the globe.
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

type Kind = 'star' | 'planet' | 'moon' | 'sun' | 'constellation' | 'dso'
type Active = { kind: Kind; name: string } | null

const fmtLy = (ly: number, approx?: boolean) => {
  const n = ly >= 1e6 ? `${(ly / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })} million` : ly >= 100 ? Math.round(ly).toLocaleString('en-GB') : ly.toLocaleString('en-GB', { maximumFractionDigits: 1 })
  return `${approx ? '≈ ' : ''}${n} ly`
}

/** Splits a sky polyline into the runs above the horizon, as SVG path data. */
function horizonPath(places: SkyPlace[]): string {
  let d = ''
  let pen = false
  for (const pl of places) {
    if (pl.alt < -2) {
      pen = false
      continue
    }
    const p = project({ alt: Math.max(0, pl.alt), az: pl.az })
    d += `${pen ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`
    pen = true
  }
  return d
}

interface CardInfo {
  kind: Kind
  title: string
  sub: string
  place: SkyPlace
  mag?: number
  distance?: string
  lore?: string
  /** A star whose sight can be worked. */
  sightable?: NavStar
  extra?: string
}

/** The Celestial Sight Reduction readout under a tapped star, Sun, Moon or planet: the Almanac's figures for the dome's moment and place. */
function CelestialReduction({ r, ho }: { r: BodySight; ho: number }) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-[#B08A47]/70 bg-[#B08A47]/[0.06] px-2.5 py-2" data-celestial-reduction data-gha={r.gha.toFixed(3)} data-dec={r.dec.toFixed(3)} data-zd={r.zdNm.toFixed(1)}>
      <span className="kl-eyebrow text-[#D9B062]">Celestial Sight Reduction</span>
      <div className="grid grid-cols-2 gap-1.5">
        <Figure label="GHA" value={formatArc(r.gha)} sub={`LHA ${formatArc(r.lha)}`} data={{ 'data-fig': 'gha' }} />
        <Figure label="Declination" value={formatDec(r.dec)} data={{ 'data-fig': 'dec' }} />
        <Figure
          label="Zenith distance"
          value={`${Math.round(r.zdNm).toLocaleString('en-GB')} nm`}
          sub={`90° − Hc ${formatArc(r.hc)} = ${formatArc(90 - r.hc)}: the miles to the point beneath it`}
          data={{ 'data-fig': 'zd' }}
        />
        <Figure label="Observed alt. Ho" value={formatArc(ho)} sub={`Zn ${r.zn.toFixed(1).padStart(5, '0')}° T`} data={{ 'data-fig': 'ho-r' }} />
      </div>
    </div>
  )
}

/** The tap card: magnitude, distance, wayfinding lore, live Ho and Zn, and the LOP toggle. */
function SkyCard({ info, plotted, onPlot, ho, zn, reduction }: { info: CardInfo; plotted: boolean; onPlot: (on: boolean) => void; ho: number; zn: number; reduction: BodySight | null }) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-hairline px-3 py-2.5" data-sky-card data-kind={info.kind} data-name={info.title}>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display text-[1.15rem] font-semibold leading-tight text-ink">{info.title}</span>
        <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">{info.kind === 'dso' ? 'Deep sky' : info.kind}</span>
      </div>
      <p className="-mt-1 font-mono text-[0.64rem] text-faint">{info.sub}</p>
      <div className="grid grid-cols-2 gap-1.5">
        {info.mag != null && <Figure label="Magnitude" value={info.mag.toFixed(1)} sub={info.mag < 1 ? 'among the brightest' : info.mag < 3 ? 'easily seen' : 'needs a dark sky'} data={{ 'data-fig': 'mag' }} />}
        {info.distance && <Figure label="Distance" value={info.distance} sub={info.kind === 'star' || info.kind === 'dso' ? 'light-years' : undefined} data={{ 'data-fig': 'distance' }} />}
        <Figure label="Altitude Ho" value={formatArc(ho)} sub={ho < 0 ? 'below the horizon' : info.sightable ? 'observed: sextant less dip & refraction' : 'apparent, with refraction'} data={{ 'data-fig': 'ho' }} />
        <Figure label="Azimuth Zn" value={`${zn.toFixed(1).padStart(5, '0')}° T`} sub={compassPoint(zn)} data={{ 'data-fig': 'zn' }} />
      </div>
      {reduction && <CelestialReduction r={reduction} ho={ho} />}
      {info.extra && <p className="font-mono text-[0.64rem] leading-relaxed text-faint">{info.extra}</p>}
      {info.lore && (
        <p className="font-serif text-[0.95rem] leading-relaxed text-ink/90" data-sky-lore>
          {info.lore}
        </p>
      )}
      {info.sightable && (
        <button
          type="button"
          role="switch"
          aria-checked={plotted}
          onClick={() => onPlot(!plotted)}
          data-plot-lop
          className={`kl-touch kl-focus flex items-center justify-between gap-3 rounded-full border px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] ${plotted ? 'border-[#E9C46A] bg-accent-soft text-ink' : 'border-line text-ink hover:bg-accent-soft'}`}
        >
          <span>Plot Sextant Line of Position</span>
          <span aria-hidden="true" className={`inline-block h-4 w-7 rounded-full border border-[#B08A47] p-[2px] transition-colors ${plotted ? 'bg-[#E9C46A]' : ''}`}>
            <span className={`block h-full w-[11px] rounded-full bg-ink transition-transform ${plotted ? 'translate-x-[11px] bg-[#0B131E]' : ''}`} />
          </span>
        </button>
      )}
    </div>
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
  const dark = sky.sun.alt < -6

  // Catalogue places for this moment: figure stars, deep-sky objects and the Milky Way.
  const scene = useMemo(() => {
    const place = skyPlacer(lat, lon, sky.date)
    const stars = new Map<string, SkyPlace & { mag: number }>()
    for (const c of CONSTELLATIONS)
      for (const chain of c.lines)
        for (const n of chain) {
          if (stars.has(n)) continue
          const s = catalogStar(n)
          if (s) stars.set(n, { ...place(s.ra, s.dec), mag: s.mag })
        }
    const figures = CONSTELLATIONS.map((c) => {
      const segs: [SkyPlace, SkyPlace][] = []
      for (const chain of c.lines)
        for (let i = 1; i < chain.length; i++) {
          const a = stars.get(chain[i - 1])
          const b = stars.get(chain[i])
          if (a && b && a.alt > 0 && b.alt > 0) segs.push([a, b])
        }
      const label = stars.get(c.labelStar)
      return { c, segs, label: label && label.alt > 3 ? label : null }
    })
    const dsos = DEEP_SKY.map((d) => ({ d, ...place(d.ra, d.dec) }))
    const band = (b: number) => galacticPoints(b, 3).map(([ra, dec]) => place(ra, dec))
    const ecliptic = eclipticPoints(3).map(([ra, dec]) => place(ra, dec))
    return { stars, figures, dsos, milky: [band(0), band(-6), band(6)], ecliptic }
  }, [lat, lon, sky.date])

  const sight = useMemo(() => {
    if (!sightStar) return null
    const cat = catalogStar(sightStar)
    return cat ? reduceStarSight(asNavStar(cat), lat, lon, sky.date) : null
  }, [sightStar, lat, lon, sky.date])

  // The plotted line follows the worked sight, and goes when the dome closes.
  useEffect(() => {
    sumnerSight.set(sight)
  }, [sight])
  useEffect(() => () => sumnerSight.set(null), [])

  const card = ((): CardInfo | null => {
    if (!active) return null
    if (active.kind === 'moon') {
      const au = bodyDistanceAu('Moon', sky.date)
      return {
        kind: 'moon',
        title: 'The Moon',
        sub: `${sky.moon.phaseName} · ${Math.round(sky.moon.illumination * 100)}% lit`,
        place: sky.moon,
        distance: au ? `${Math.round(au * 149_597_870.7).toLocaleString('en-GB')} km` : undefined,
        lore: 'Before chronometers were cheap, the Moon was the sea’s clock: its distance from the Sun or a bright star, measured with a sextant and worked against the Almanac’s lunar tables, gave Greenwich time and so longitude.',
      }
    }
    if (active.kind === 'sun') {
      const au = bodyDistanceAu('Sun', sky.date)
      return {
        kind: 'sun',
        title: 'The Sun',
        sub: sky.sun.alt > 0 ? 'Above the horizon · never look at it, or sight it, without the shade glasses' : 'Below the horizon',
        place: sky.sun,
        distance: au ? `${au.toFixed(3)} AU` : undefined,
        lore: 'The noon sight of the Sun was the navigator’s daily fix of latitude: at local noon its altitude, with the Almanac’s declination, gives latitude by a single subtraction.',
      }
    }
    if (active.kind === 'planet') {
      const p = sky.planets.find((x) => x.name === active.name)
      if (!p) return null
      const au = bodyDistanceAu(p.name, sky.date)
      return {
        kind: 'planet',
        title: p.name,
        sub: 'Planet · a wanderer among the fixed stars',
        place: p,
        mag: p.mag,
        distance: au ? `${au.toFixed(2)} AU` : undefined,
        extra: au ? `Its light left ${Math.round((au * 499) / 60)} minutes ago.` : undefined,
      }
    }
    if (active.kind === 'dso') {
      const o = scene.dsos.find((x) => x.d.id === active.name)
      if (!o) return null
      return { kind: 'dso', title: o.d.name, sub: `${o.d.designation} · ${o.d.kind}`, place: o, mag: o.d.mag, distance: fmtLy(o.d.distanceLy), lore: o.d.note }
    }
    if (active.kind === 'constellation') {
      const f = scene.figures.find((x) => x.c.id === active.name)
      if (!f) return null
      const names = [...new Set(f.c.lines.flat())]
      const up = names.filter((n) => (scene.stars.get(n)?.alt ?? -1) > 0)
      const brightest = names.map((n) => ({ n, s: catalogStar(n)! })).sort((a, b) => a.s.mag - b.s.mag)[0]
      const where = scene.stars.get(f.c.labelStar) ?? scene.stars.get(brightest.n)!
      return {
        kind: 'constellation',
        title: f.c.name,
        sub: `${f.c.figure} · ${up.length} of ${names.length} figure stars above the horizon`,
        place: where,
        mag: brightest.s.mag,
        extra: `Brightest: ${brightest.n}. Tap a star in the figure for its own card and sight.`,
        lore: f.c.lore,
      }
    }
    const nav = sky.stars.find((x) => x.name === active.name)
    const cat = catalogStar(active.name)
    if (!cat) return null
    const place = nav ?? scene.stars.get(active.name)
    if (!place) return null
    const note = STAR_NOTES[active.name]
    const fig = FIGURE_OF.get(active.name)
    return {
      kind: 'star',
      title: active.name,
      sub: [nav ? (nav.n ? `Almanac star No. ${nav.n}` : 'The pole star') : 'Figure star', cat.constellation, fig ? fig.figure : null].filter(Boolean).join(' · '),
      place,
      mag: cat.mag,
      distance: note?.distanceLy ? fmtLy(note.distanceLy, note.approx) : undefined,
      lore: note?.lore ?? fig?.lore,
      sightable: asNavStar(cat),
    }
  })()

  // Live Ho and Zn: for a star, the worked figures; otherwise the apparent place.
  const live = (() => {
    if (!card) return null
    if (card.sightable) {
      const s = reduceStarSight(card.sightable, lat, lon, sky.date)
      return { ho: s.ho, zn: s.zn, reduction: starBodySight(card.sightable, lat, lon, sky.date) }
    }
    const body = card.kind === 'sun' ? 'Sun' : card.kind === 'moon' ? 'Moon' : card.kind === 'planet' ? card.title : null
    return { ho: card.place.alt, zn: card.place.az, reduction: body ? reduceBodySight(body, lat, lon, sky.date) : null }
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
    onKeyDown: (e: React.KeyboardEvent) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(a)(e)),
    className: 'kl-sky-object cursor-pointer outline-none',
  })
  const isOn = (k: Kind, n: string) => active?.kind === k && active.name === n

  return (
    <div className="flex flex-col gap-2">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto w-full max-w-[360px] touch-manipulation select-none"
        role="group"
        aria-label={`Sky chart: ${visibleStars.length} navigational stars, ${scene.figures.filter((f) => f.segs.length).length} constellation figures and ${visiblePlanets.length} planets above the horizon`}
        data-star-dome
        data-figures={scene.figures.filter((f) => f.segs.length).length}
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
          <radialGradient id="kl-dso-glow">
            <stop offset="0" stopColor="#CFC2FF" stopOpacity="0.85" />
            <stop offset="1" stopColor="#CFC2FF" stopOpacity="0" />
          </radialGradient>
          <filter id="kl-milky-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <clipPath id="kl-dome-clip">
            <circle cx={C} cy={C} r={R} />
          </clipPath>
        </defs>
        <circle cx={C} cy={C} r={R + 14} fill="none" stroke="#C8A252" strokeOpacity="0.55" strokeWidth="1" />
        <circle cx={C} cy={C} r={R} fill="url(#kl-dome)" stroke="#C8A252" strokeWidth="1.6" />

        {/* the Milky Way: a soft band along the galactic equator, brightest in a dark sky */}
        <g clipPath="url(#kl-dome-clip)" pointerEvents="none" data-milky-way opacity={dark ? 1 : 0.35}>
          <path d={horizonPath(scene.milky[0])} fill="none" stroke="#C9D6F2" strokeOpacity="0.16" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" filter="url(#kl-milky-blur)" />
          <path d={horizonPath(scene.milky[1])} fill="none" stroke="#DCE6FA" strokeOpacity="0.1" strokeWidth="8" filter="url(#kl-milky-blur)" />
          <path d={horizonPath(scene.milky[2])} fill="none" stroke="#DCE6FA" strokeOpacity="0.1" strokeWidth="8" filter="url(#kl-milky-blur)" />
        </g>
        {/* the ecliptic: the Sun's yearly road, along which Moon and planets travel */}
        <path d={horizonPath(scene.ecliptic)} fill="none" stroke="#E9C46A" strokeOpacity="0.4" strokeWidth="0.8" strokeDasharray="4 3" clipPath="url(#kl-dome-clip)" pointerEvents="none" data-ecliptic />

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
            <text key={label} x={C - (R - 12) * Math.sin(a)} y={C - (R - 12) * Math.cos(a) + 4} textAnchor="middle" fill="#E9C46A" fontFamily="Cormorant Garamond, Georgia, serif" fontWeight="700" fontSize="15">
              {label}
            </text>
          )
        })}
        <path d={`M${C - 5} ${C}h10M${C} ${C - 5}v10`} stroke="#C8A252" strokeOpacity="0.7" strokeWidth="1" />

        {/* constellation stick figures, each a tap target for its card */}
        {scene.figures.map(({ c, segs, label }) =>
          segs.length ? (
            <g key={c.id} data-constellation={c.id} {...focusProps({ kind: 'constellation', name: c.id }, `${c.name}, ${c.figure}`)}>
              {segs.map(([a, b], i) => {
                const p = project(a)
                const q = project(b)
                return (
                  <g key={i}>
                    <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="transparent" strokeWidth="9" />
                    <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={isOn('constellation', c.id) ? '#FFE3A1' : '#9FB8E6'} strokeOpacity={isOn('constellation', c.id) ? 0.95 : 0.55} strokeWidth={isOn('constellation', c.id) ? 1.3 : 0.8} />
                  </g>
                )
              })}
              {label &&
                (() => {
                  const p = project(label)
                  return (
                    <text x={p.x} y={p.y + 13} textAnchor="middle" fill="#B9CCF0" fillOpacity="0.85" fontFamily="Cormorant Garamond, Georgia, serif" fontStyle="italic" fontSize="9.5" paintOrder="stroke" stroke="#05080E" strokeWidth="2.5">
                      {c.name}
                    </text>
                  )
                })()}
            </g>
          ) : null,
        )}

        {/* figure stars that are not Almanac stars */}
        {[...scene.stars.entries()].map(([name, s]) => {
          if (s.alt <= 0 || sky.stars.some((x) => x.name === name)) return null
          const p = project(s)
          const r = Math.max(0.7, 2.7 - 0.55 * s.mag)
          return (
            <g key={name} data-cstar={name} {...focusProps({ kind: 'star', name }, `${name}, altitude ${s.alt.toFixed(0)}°, bearing ${s.az.toFixed(0)}°`)}>
              <circle cx={p.x} cy={p.y} r={8} fill="transparent" />
              <circle cx={p.x} cy={p.y} r={r} fill="#DCE4F2" stroke={isOn('star', name) || sight?.star === name ? '#E9C46A' : 'none'} strokeWidth="1.3" />
            </g>
          )
        })}

        {/* deep-sky showpieces */}
        {scene.dsos.map(({ d, alt, az }) => {
          if (alt <= 0) return null
          const p = project({ alt, az })
          const on = isOn('dso', d.id)
          return (
            <g key={d.id} data-dso={d.id} {...focusProps({ kind: 'dso', name: d.id }, `${d.name} (${d.designation}), ${d.kind}`)}>
              <circle cx={p.x} cy={p.y} r={11} fill="transparent" />
              {d.id === 'm45' ? (
                [[0, 0], [2.6, -1.4], [-2.2, -1.8], [1.2, 2.2], [-2.8, 1.2], [3.6, 1.4]].map(([dx, dy], i) => <circle key={i} cx={p.x + dx} cy={p.y + dy} r={0.9} fill="#DCE6FF" />)
              ) : d.id === 'm31' ? (
                <ellipse cx={p.x} cy={p.y} rx={7} ry={2.4} transform={`rotate(-35 ${p.x} ${p.y})`} fill="url(#kl-dso-glow)" />
              ) : (
                <circle cx={p.x} cy={p.y} r={d.id === 'm42' ? 4 : 3.4} fill="url(#kl-dso-glow)" />
              )}
              <circle cx={p.x} cy={p.y} r={6.5} fill="none" stroke={on ? '#E9C46A' : '#B8A6F0'} strokeOpacity={on ? 1 : 0.5} strokeWidth="0.7" strokeDasharray="1.5 1.5" />
              <text x={p.x + 8} y={p.y + 3} fill="#CFC2FF" fillOpacity="0.85" fontFamily="JetBrains Mono, monospace" fontSize="6.5" paintOrder="stroke" stroke="#05080E" strokeWidth="2">
                {d.designation}
              </text>
            </g>
          )
        })}

        {/* the worked sight: the star's bearing from the zenith */}
        {sight &&
          (() => {
            const s = sky.stars.find((x) => x.name === sight.star) ?? scene.stars.get(sight.star)
            if (!s || s.alt <= 0) return null
            const p = project(s)
            return <line x1={C} y1={C} x2={p.x} y2={p.y} stroke="#E9C46A" strokeOpacity="0.6" strokeWidth="1" strokeDasharray="3 3" pointerEvents="none" />
          })()}

        {visibleStars.map((s) => {
          const p = project(s)
          const r = Math.max(0.9, 3.3 - 0.62 * s.mag)
          const on = isOn('star', s.name) || sight?.star === s.name
          return (
            <g key={s.name} data-star={s.name} {...focusProps({ kind: 'star', name: s.name }, `${s.name}, altitude ${s.alt.toFixed(0)}°, bearing ${s.az.toFixed(0)}°`)}>
              <circle cx={p.x} cy={p.y} r={12} fill="transparent" />
              {s.featured && <circle cx={p.x} cy={p.y} r={r * 3.4} fill="url(#kl-star-halo)" />}
              {sight?.star === s.name && <circle cx={p.x} cy={p.y} r={r + 5} fill="none" stroke="#E9C46A" strokeWidth="1" />}
              <circle cx={p.x} cy={p.y} r={r} fill={s.featured ? '#FFF6DA' : '#E6ECF5'} stroke={on ? '#E9C46A' : 'none'} strokeWidth="1.5" />
              {(s.featured || on) && (
                <text x={p.x + r + 3} y={p.y + 3} fill={on ? '#FFE3A1' : '#E9C46A'} fontFamily="JetBrains Mono, monospace" fontSize="8" paintOrder="stroke" stroke="#05080E" strokeWidth="2.5">
                  {s.name}
                </text>
              )}
            </g>
          )
        })}

        {visiblePlanets.map((pl) => {
          const p = project(pl)
          return (
            <g key={pl.name} data-planet={pl.name} {...focusProps({ kind: 'planet', name: pl.name }, `${pl.name}, altitude ${pl.alt.toFixed(0)}°, bearing ${pl.az.toFixed(0)}°`)}>
              <circle cx={p.x} cy={p.y} r={12} fill="transparent" />
              <path d={`M${p.x} ${p.y - 4.5}l4.5 4.5l-4.5 4.5l-4.5-4.5z`} fill={PLANET_COLOUR[pl.name]} stroke={isOn('planet', pl.name) ? '#E9C46A' : '#05080E'} strokeWidth="0.8" />
              <text x={p.x + 6} y={p.y - 5} fill={PLANET_COLOUR[pl.name]} fontFamily="Newsreader, Georgia, serif" fontStyle="italic" fontSize="10" paintOrder="stroke" stroke="#05080E" strokeWidth="2.5">
                {pl.name}
              </text>
            </g>
          )
        })}

        {sky.sun.alt > -0.8 &&
          (() => {
            const p = project({ alt: Math.max(0, sky.sun.alt), az: sky.sun.az })
            return (
              <g data-sun {...focusProps({ kind: 'sun', name: 'Sun' }, `The Sun, altitude ${sky.sun.alt.toFixed(0)}°, bearing ${sky.sun.az.toFixed(0)}°`)}>
                <circle cx={p.x} cy={p.y} r={13} fill="transparent" />
                <circle cx={p.x} cy={p.y} r={9} fill="#FFD166" fillOpacity="0.18" />
                <circle cx={p.x} cy={p.y} r={5.5} fill="#FFD166" stroke={isOn('sun', 'Sun') ? '#FFF4D6' : '#B08A47'} strokeWidth="1" />
                <text x={p.x + 9} y={p.y - 7} fill="#FFD166" fontFamily="Newsreader, Georgia, serif" fontStyle="italic" fontSize="10" paintOrder="stroke" stroke="#05080E" strokeWidth="2.5">
                  Sun
                </text>
              </g>
            )
          })()}

        {moonUp &&
          (() => {
            const p = project(sky.moon)
            return (
              <g data-moon {...focusProps({ kind: 'moon', name: 'Moon' }, `The Moon, ${sky.moon.phaseName}, altitude ${sky.moon.alt.toFixed(0)}°`)}>
                <g transform={`translate(${p.x} ${p.y})`}>
                  <MoonGlyph phaseAngle={sky.moon.phaseAngle} illumination={sky.moon.illumination} r={8} />
                </g>
              </g>
            )
          })()}
      </svg>

      <div aria-live="polite">
        {card && live ? (
          <SkyCard
            info={card}
            ho={live.ho}
            zn={live.zn}
            reduction={live.reduction}
            plotted={!!card.sightable && sightStar === card.sightable.name}
            onPlot={(on) => setSightStar(on ? card.sightable!.name : null)}
          />
        ) : (
          <p className="rounded-lg border border-hairline px-3 py-2 font-serif text-[0.9rem] italic text-muted">
            {almanacUp} of the 57 navigational stars are above the horizon{visibleStars.some((s) => s.n === 0) ? ', with Polaris' : ''}. Tap a star, the Sun, Moon, a planet, a constellation or
            deep-sky object for its card: magnitude, distance, lore and live altitude and azimuth. Stars, Sun, Moon and planets add the Celestial Sight Reduction (GHA, declination and zenith distance), and a star’s card can plot its line of position on the globe.
          </p>
        )}
      </div>

      {sight && <SightReduction sight={sight} onClear={() => setSightStar(null)} />}
    </div>
  )
}
