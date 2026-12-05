import { useEffect, useState } from 'react'
import { compassPoint, formatAzimuth, formatDM, formatDMS, formatSigned } from '../lib/format'
import { describeLight, sunFrom } from '../lib/terminator'
import type { LngLat } from './Globe'

function Readout({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

function Chapter({ numeral, title, children }: { numeral: string; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-hairline pt-5">
      <div className="mb-1.5 flex items-baseline gap-3">
        <span className="font-display text-[1.05rem] font-semibold text-accent">{numeral}</span>
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">{title}</h3>
      </div>
      <p className="font-serif text-[1.02rem] italic leading-relaxed text-muted">{children}</p>
    </section>
  )
}

/** Placeholder reading for a chosen point. */
export function ReadingContent({ point }: { point: LngLat | null }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])

  if (!point) {
    return (
      <div className="flex flex-col gap-2 py-1">
        <span className="kl-eyebrow">The atlas awaits</span>
        <p className="font-serif text-[1.02rem] italic leading-relaxed text-muted">
          Touch any sea, shore or summit on the globe to open its reading.
        </p>
      </div>
    )
  }

  const lng = ((((point.lng + 180) % 360) + 360) % 360) - 180
  const sun = sunFrom(point.lat, lng, now)
  const utc = now.toISOString().slice(11, 16)

  return (
    <article className="flex flex-col gap-6 pb-6">
      <header className="flex flex-col gap-2">
        <span className="kl-eyebrow">Reading · {utc} UTC</span>
        <h2 className="font-display text-[2.1rem] font-bold leading-[1.05] text-ink">An Unwritten Reach</h2>
        <p className="font-serif text-[1.05rem] leading-relaxed text-muted">
          A position marked by the keeper’s lantern. The chart is fixed; its stories have yet to be set
          in type.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2">
        <Readout label="Latitude" value={formatDM(point.lat, 'lat')} sub={formatDMS(point.lat, 'lat')} />
        <Readout label="Longitude" value={formatDM(lng, 'lon')} sub={formatDMS(lng, 'lon')} />
        <Readout
          label="Sun azimuth"
          value={formatAzimuth(sun.azimuth)}
          sub={`bearing ${compassPoint(sun.azimuth)}`}
        />
        <Readout label="Sun altitude" value={formatSigned(sun.altitude)} sub={describeLight(sun.altitude)} />
      </div>

      <p className="font-mono text-[0.72rem] tabular-nums text-faint">
        {point.lat.toFixed(5)}, {lng.toFixed(5)}
      </p>

      <Chapter numeral="I." title="Maritime">
        Soundings, currents and the lights that guard this water will be entered here.
      </Chapter>
      <Chapter numeral="II." title="Celestial">
        The night sky over this position — its rising stars, its moon and its tides — is yet to be charted.
      </Chapter>
      <Chapter numeral="III." title="Historical">
        Voyages, wrecks and landfalls that passed within sight of this mark await their chronicler.
      </Chapter>
    </article>
  )
}
