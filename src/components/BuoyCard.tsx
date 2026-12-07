import { useEffect, useState } from 'react'
import { compassPoint } from '../lib/format'
import { useStore } from '../lib/persisted'
import { sstUnit } from '../lib/scienceOverlays'
import { fetchBuoys, nearestBuoy, type NearBuoy } from '../utils/noaaBuoys'

function Cell({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

function ago(iso: string) {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000))
  return m < 60 ? `${m} min ago` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min ago`
}

/**
 * Nearest Live Ocean Buoy: what a NOAA NDBC buoy within 100 nm actually measured,
 * shown under the Open-Meteo forecast. Nothing is shown when no buoy is near.
 */
export function BuoyCard({ lat, lon }: { lat: number; lon: number }) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const [found, setFound] = useState<{ key: string; near: NearBuoy | null } | null>(null)
  const unit = useStore(sstUnit)
  useEffect(() => {
    let live = true
    void fetchBuoys().then((list) => live && setFound({ key, near: nearestBuoy(list, lat, lon) }))
    return () => {
      live = false
    }
  }, [lat, lon, key])
  const near = found?.key === key ? found.near : null
  if (!near) return null
  const b = near.buoy
  const temp = b.waterC === null || b.waterF === null ? '—' : unit === 'C' ? `${b.waterC.toFixed(1)} °C` : `${b.waterF.toFixed(1)} °F`
  const tempSub = b.waterC === null || b.waterF === null ? undefined : unit === 'C' ? `${b.waterF.toFixed(1)} °F` : `${b.waterC.toFixed(1)} °C`
  const wind = b.windKn === null ? null : `wind ${b.windKn} kn${b.gustKn != null ? `, gusts ${b.gustKn} kn` : ''}`
  const extras = [wind, b.pressureHpa === null ? null : `${b.pressureHpa.toFixed(1)} hPa`].filter(Boolean).join(' · ')
  return (
    <div className="flex flex-col gap-2" data-ndbc-buoy={b.id}>
      <span className="kl-eyebrow">Nearest Live Ocean Buoy</span>
      <div className="grid grid-cols-3 gap-2">
        <Cell label="Wave height" value={b.waveFt === null ? '—' : `${b.waveFt.toFixed(1)} ft`} sub={b.waveM === null ? undefined : `${b.waveM.toFixed(1)} m`} />
        <Cell label="Swell period" value={b.periodS === null ? '—' : `${b.periodS} s`} sub="dominant" />
        <Cell label="Water temp" value={temp} sub={tempSub} />
      </div>
      <p className="font-mono text-[0.62rem] text-faint">
        <a href={`https://www.ndbc.noaa.gov/station_page.php?station=${encodeURIComponent(b.id.toLowerCase())}`} target="_blank" rel="noopener" className="underline decoration-dotted hover:text-ink">
          NOAA NDBC {b.id}
        </a>{' '}
        · {Math.round(near.distanceNm)} nm {compassPoint(near.bearingDeg)} · measured {ago(b.time)}
        {extras ? ` · ${extras}` : ''}
      </p>
    </div>
  )
}
