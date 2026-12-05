import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { compassPoint } from '../lib/format'
import {
  SIGHTLINE_RANGE_NM,
  aboveHorizon,
  angleDiff,
  horizonEvents,
  horizonNm,
  sightlineStore,
  targetsAlong,
  type SkyEvent,
} from '../lib/sightline'
import type { Selection } from '../state'
import { worldIslands } from '../utils/globalIslands'
import { worldLighthouses } from '../utils/globalLighthouses'
import { worldWrecks } from '../utils/globalShipwrecks'

const SKY_TOLERANCE = 5

const pad = (n: number) => String(n).padStart(2, '0')
const hhmm = (d: Date) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
/** Local mean solar time: the clock a keeper set by the Sun at this longitude. */
const lmt = (d: Date, lon: number) => hhmm(new Date(d.getTime() + (lon / 15) * 3_600_000))

const KIND_WORD: Record<string, string> = { lighthouse: 'Light', island: 'Island', wreck: 'Wreck' }

function Compass({ bearing }: { bearing: number }) {
  return (
    <svg viewBox="-50 -50 100 100" className="h-[84px] w-[84px] shrink-0" aria-hidden="true">
      <circle r="46" fill="none" stroke="currentColor" className="text-line" strokeWidth="1" />
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i * 10 * Math.PI) / 180
        const r0 = i % 9 === 0 ? 37 : 41
        return (
          <line
            key={i}
            x1={Math.sin(a) * r0}
            y1={-Math.cos(a) * r0}
            x2={Math.sin(a) * 46}
            y2={-Math.cos(a) * 46}
            stroke="currentColor"
            className="text-faint"
            strokeWidth={i % 9 === 0 ? 1.4 : 0.7}
          />
        )
      })}
      {(['N', 'E', 'S', 'W'] as const).map((l, i) => (
        <text
          key={l}
          x={Math.sin((i * Math.PI) / 2) * 28}
          y={-Math.cos((i * Math.PI) / 2) * 28 + 3.5}
          textAnchor="middle"
          className="fill-current font-mono text-muted"
          fontSize="10"
        >
          {l}
        </text>
      ))}
      <g transform={`rotate(${bearing})`} style={{ transition: 'transform 120ms ease-out' }}>
        <line y1="6" y2="-44" stroke="currentColor" className="text-accent" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M0 -46 L-4.5 -36 L4.5 -36 Z" className="fill-current text-accent" />
      </g>
      <circle r="3" className="fill-current text-accent" />
    </svg>
  )
}

function SkyLine({ e, lon, bearing }: { e: SkyEvent; lon: number; bearing: number }) {
  const off = Math.round(angleDiff(e.az, bearing))
  return (
    <li className="flex items-baseline justify-between gap-3">
      <span className="min-w-0 font-serif text-[0.98rem] text-ink">
        {e.name} <span className="italic text-muted">{e.event === 'rise' ? 'rises' : 'sets'}</span>
        <span className="block font-mono text-[0.62rem] uppercase tracking-[0.1em] text-faint">
          az {Math.round(e.az)}°{off > 0 ? ` · ${off}° off the line` : ' · on the line'}
          {e.mag !== undefined ? ` · mag ${e.mag.toFixed(1)}` : ''}
        </span>
      </span>
      <span className="shrink-0 text-right font-mono text-[0.68rem] tabular-nums text-muted">
        {hhmm(e.time)} UTC
        <span className="block text-faint">{lmt(e.time, lon)} local mean</span>
      </span>
    </li>
  )
}

/**
 * "What's on the horizon?": a compass sightline from a light, island, cape or any
 * coastal position, drawn on the globe as the bearing slider turns.
 */
export function HorizonSightline({
  lat,
  lon,
  defaultEyeM,
  skipKey,
  onSelect,
}: {
  lat: number
  lon: number
  /** Height of the observer above the sea: the lantern, a summit, or a person on the shore. */
  defaultEyeM: number
  /** The selection's own key, so it does not list itself. */
  skipKey: string | null
  onSelect: (s: Selection) => void
}) {
  const [open, setOpen] = useState(false)
  const events = useMemo(() => (open ? horizonEvents(lat, lon) : []), [open, lat, lon])
  const [bearing, setBearing] = useState<number | null>(null)
  const [eyeM, setEyeM] = useState(Math.round(defaultEyeM))
  // Start on tonight's sunset bearing: the line a keeper would watch first.
  const sunset = events.find((e) => e.kind === 'sun' && e.event === 'set')
  const brg = bearing ?? (sunset ? Math.round(sunset.az) % 360 : 270)

  const lightsV = useSyncExternalStore(worldLighthouses.subscribe, worldLighthouses.version)
  const wrecksV = useSyncExternalStore(worldWrecks.subscribe, worldWrecks.version)
  const islandsV = useSyncExternalStore(worldIslands.subscribe, worldIslands.version)
  const targets = useMemo(
    () => (open ? targetsAlong({ lat, lon }, brg, skipKey) : []),
    // The loader versions re-run the search as OpenStreetMap data arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [open, lat, lon, brg, skipKey, lightsV, wrecksV, islandsV],
  )
  const geometric = horizonNm(eyeM)
  const visible = horizonNm(eyeM, true)

  useEffect(() => {
    if (!open) return
    sightlineStore.set({
      lat,
      lon,
      bearing: brg,
      horizonNm: visible,
      targets: targets.map((t) => ({ lng: t.lon, lat: t.lat, hidden: aboveHorizon(eyeM, t) === false })),
    })
  }, [open, lat, lon, brg, visible, targets, eyeM])
  useEffect(() => (open ? () => sightlineStore.set(null) : undefined), [open])

  const onLine = events.filter((e) => angleDiff(e.az, brg) <= SKY_TOLERANCE).sort((a, b) => a.time.getTime() - b.time.getTime())
  const nearest = onLine.length
    ? []
    : events
        .filter((e) => e.kind !== 'sun')
        .sort((a, b) => angleDiff(a.az, brg) - angleDiff(b.az, brg))
        .slice(0, 2)

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="kl-focus flex items-center justify-between gap-3 rounded-2xl border border-line px-4 py-3 text-left transition-colors hover:border-accent"
      >
        <span className="flex flex-col gap-0.5">
          <span className="kl-eyebrow">What’s on the horizon?</span>
          <span className="font-serif text-[1.02rem] text-ink">Open the Horizon Sightline</span>
        </span>
        <span aria-hidden="true" className="font-mono text-accent">
          ⟶
        </span>
      </button>
    )
  }

  return (
    <section aria-label="Horizon sightline" className="flex flex-col gap-4 rounded-2xl border border-accent/50 px-4 py-4">
      <div className="flex items-center justify-between gap-3">
        <span className="kl-eyebrow">Horizon Sightline</span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="kl-focus rounded-full px-2 py-1 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          Close
        </button>
      </div>

      <div className="flex items-center gap-4">
        <Compass bearing={brg} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="font-mono text-[1.6rem] leading-none tabular-nums text-ink">
            {String(brg).padStart(3, '0')}°<span className="ml-2 text-[0.9rem] text-muted">{compassPoint(brg)}</span>
          </span>
          <input
            type="range"
            min={0}
            max={359}
            step={1}
            value={brg}
            onChange={(e) => setBearing(Number(e.target.value))}
            aria-label="Compass bearing"
            aria-valuetext={`${brg} degrees, ${compassPoint(brg)}`}
            className="kl-range w-full"
            style={{ '--kl-fill': `${(brg / 359) * 100}%` } as React.CSSProperties}
          />
          <div className="flex flex-wrap gap-1">
            {sunset && (
              <button
                type="button"
                onClick={() => setBearing(Math.round(sunset.az) % 360)}
                className="kl-focus rounded-full border border-hairline px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted hover:text-ink"
              >
                Sunset {Math.round(sunset.az)}°
              </button>
            )}
            {[0, 90, 180, 270].map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setBearing(b)}
                className="kl-focus rounded-full border border-hairline px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted hover:text-ink"
              >
                {compassPoint(b)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 border-t border-hairline pt-3">
        <label className="flex items-baseline justify-between gap-3">
          <span className="kl-eyebrow">Eye above the sea</span>
          <span className="font-mono text-[0.85rem] tabular-nums text-ink">{eyeM} m</span>
        </label>
        <input
          type="range"
          min={0}
          max={Math.max(150, Math.ceil(defaultEyeM / 50) * 50)}
          step={1}
          value={eyeM}
          onChange={(e) => setEyeM(Number(e.target.value))}
          aria-label="Observer height above the sea, metres"
          className="kl-range w-full"
          style={{ '--kl-fill': `${(eyeM / Math.max(150, Math.ceil(defaultEyeM / 50) * 50)) * 100}%` } as React.CSSProperties}
        />
        <dl className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-0.5">
            <dt className="kl-eyebrow">Geometric horizon</dt>
            <dd className="font-mono text-[1rem] tabular-nums text-ink">{geometric.toFixed(1)} nm</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="kl-eyebrow">With refraction</dt>
            <dd className="font-mono text-[1rem] tabular-nums text-ink">{visible.toFixed(1)} nm</dd>
          </div>
        </dl>
        <p className="font-serif text-[0.85rem] italic text-faint">
          √(2Rh + h²) on a round Earth; ordinary air bends light over the curve and adds about 8%. The ray is solid to the
          horizon and dashed beyond.
        </p>
      </div>

      <div className="flex flex-col gap-1.5 border-t border-hairline pt-3">
        <span className="kl-eyebrow">Along this bearing · {SIGHTLINE_RANGE_NM} nm</span>
        {targets.length === 0 ? (
          <p className="font-serif text-[0.92rem] italic text-muted">
            Open water: no charted light, island or wreck lies on this line. Turn the bearing, or switch on the world layers to
            search more of the coast.
          </p>
        ) : (
          <ul className="flex flex-col gap-1">
            {targets.map((t) => {
              const seen = aboveHorizon(eyeM, t)
              return (
                <li key={t.key}>
                  <button
                    type="button"
                    onClick={() => onSelect(t.selection)}
                    className="kl-focus -mx-1 flex w-[calc(100%+0.5rem)] items-baseline justify-between gap-3 rounded-md px-1 py-1 text-left hover:bg-accent-soft"
                  >
                    <span className="min-w-0">
                      <span className="font-serif text-[1rem] text-ink">{t.name}</span>{' '}
                      <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">
                        {KIND_WORD[t.kind]}
                        {seen === true && ' · top in sight'}
                        {seen === false && ' · below the horizon'}
                        {t.kind === 'wreck' && ' · beneath the sea'}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[0.68rem] tabular-nums text-muted">{t.distanceNm.toFixed(1)} nm</span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className="flex flex-col gap-1.5 border-t border-hairline pt-3">
        <span className="kl-eyebrow">Rising &amp; setting on this line tonight</span>
        {onLine.length > 0 ? (
          <ul className="flex flex-col gap-1.5">
            {onLine.map((e) => (
              <SkyLine key={`${e.name}-${e.event}`} e={e} lon={lon} bearing={brg} />
            ))}
          </ul>
        ) : (
          <>
            <p className="font-serif text-[0.92rem] italic text-muted">
              No bright star or planet crosses the horizon within {SKY_TOLERANCE}° of {String(brg).padStart(3, '0')}° tonight.
              {nearest.length > 0 && ' Nearest:'}
            </p>
            {nearest.length > 0 && (
              <ul className="flex flex-col gap-1.5">
                {nearest.map((e) => (
                  <SkyLine key={`${e.name}-${e.event}`} e={e} lon={lon} bearing={brg} />
                ))}
              </ul>
            )}
          </>
        )}
        <p className="font-mono text-[0.6rem] text-faint">
          The 57 navigational stars and Polaris, the planets, Moon and Sun, from 6 pm local mean time · astronomy-engine
        </p>
      </div>
    </section>
  )
}
