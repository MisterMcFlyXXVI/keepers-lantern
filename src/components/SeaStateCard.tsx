import { useEffect, useState } from 'react'
import { compassPoint, formatAzimuth } from '../lib/format'
import { useStore } from '../lib/persisted'
import { cToF, sstUnit } from '../lib/scienceOverlays'
import { fetchSeaState, type SeaState } from '../lib/seaState'

type Result = { state: 'loading' } | { state: 'ok'; s: SeaState } | { state: 'error' }

function Cell({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-hairline px-3 py-2.5">
      <span className="kl-eyebrow">{label}</span>
      <span className="font-mono text-[0.98rem] font-medium tabular-nums text-ink">{value}</span>
      {sub && <span className="font-mono text-[0.7rem] tabular-nums text-faint">{sub}</span>}
    </div>
  )
}

/** Water temperature, current speed & set and swell height from Open-Meteo Marine. */
export function SeaStateCard({ lat, lon }: { lat: number; lon: number }) {
  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const [result, setResult] = useState<{ key: string; value: Result } | null>(null)
  const unit = useStore(sstUnit)
  useEffect(() => {
    const ctrl = new AbortController()
    fetchSeaState(lat, lon, ctrl.signal)
      .then((s) => setResult({ key, value: { state: 'ok', s } }))
      .catch((e: unknown) => {
        if ((e as Error)?.name !== 'AbortError') setResult({ key, value: { state: 'error' } })
      })
    return () => ctrl.abort()
  }, [lat, lon, key])
  const r: Result = result?.key === key ? result.value : { state: 'loading' }

  if (r.state === 'loading') return <div className="h-24 animate-pulse rounded-xl border border-hairline bg-accent-soft/40" aria-label="Reading the sea…" />
  if (r.state === 'error')
    return <p className="rounded-lg border border-hairline px-3 py-2.5 font-serif text-[0.95rem] italic text-muted">Open-Meteo Marine isn’t answering right now, so there is no sea-state reading here.</p>
  const s = r.s
  if (s.waterTempC === null && s.currentKn === null && s.swellHeightM === null)
    return <p className="rounded-lg border border-hairline px-3 py-2.5 font-serif text-[0.95rem] italic text-muted">No sea-state reading for this point: the marine model has no open water here.</p>
  const temp = s.waterTempC === null ? '—' : unit === 'C' ? `${s.waterTempC.toFixed(1)} °C` : `${cToF(s.waterTempC).toFixed(1)} °F`
  const tempSub = s.waterTempC === null ? undefined : unit === 'C' ? `${cToF(s.waterTempC).toFixed(1)} °F` : `${s.waterTempC.toFixed(1)} °C`
  return (
    <div className="flex flex-col gap-2" data-sea-state>
      <div className="grid grid-cols-3 gap-2">
        <Cell label="Water temp" value={temp} sub={tempSub} />
        <Cell
          label="Current & set"
          value={s.currentKn === null ? '—' : `${s.currentKn.toFixed(1)} kn`}
          sub={s.currentSetDeg === null ? undefined : `setting ${compassPoint(s.currentSetDeg)} · ${formatAzimuth(s.currentSetDeg)}`}
        />
        <Cell
          label="Primary swell"
          value={s.swellHeightM === null ? '—' : `${s.swellHeightM.toFixed(1)} m`}
          sub={
            [
              s.swellHeightM === null ? null : `${(s.swellHeightM * 3.28084).toFixed(1)} ft`,
              s.swellPeriodS === null ? null : `${s.swellPeriodS.toFixed(0)} s`,
              s.swellFromDeg === null ? null : `from ${compassPoint(s.swellFromDeg)}`,
            ]
              .filter(Boolean)
              .join(' · ') || undefined
          }
        />
      </div>
      {(s.waveHeightM !== null || s.peakPeriodS !== null) && (
        <p className="font-mono text-[0.68rem] tabular-nums text-faint" data-sea-spectrum>
          Total sea {s.waveHeightM === null ? '—' : `${s.waveHeightM.toFixed(1)} m`}
          {s.wavePeriodS === null ? '' : ` · mean period ${s.wavePeriodS.toFixed(0)} s`}
          {s.peakPeriodS === null ? '' : ` · peak period ${s.peakPeriodS.toFixed(0)} s`}
          {s.swellFromDeg === null ? '' : ` · swell from ${formatAzimuth(s.swellFromDeg)}`}
        </p>
      )}
      <p className="font-mono text-[0.62rem] text-faint">Open-Meteo Marine · this hour · model values, not a buoy</p>
    </div>
  )
}
