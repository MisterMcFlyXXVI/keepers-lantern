import { useEffect, useState } from 'react'
import { compassPoint } from '../lib/format'
import { seawardBearing } from '../lib/landLookup'
import { mapHandle } from '../lib/mapHandle'
import { useStore } from '../lib/persisted'
import { LanternViewIcon } from './icons'

/**
 * View from the Lantern Room: tilts the camera to the horizon from a lighthouse,
 * fort, island or cape, facing the open sea, with the bearing free to turn.
 * "Reset Overhead View" puts the camera back straight down, north up.
 */

const PITCH = 68
const ZOOM = 13.5

export function LanternRoomView({ lat, lon, what }: { lat: number; lon: number; what: string }) {
  const map = useStore(mapHandle)
  // Opening another place while the camera is still tilted keeps the controls at hand.
  const [viewing, setViewing] = useState(() => (mapHandle.get()?.getPitch() ?? 0) > 20)
  const [busy, setBusy] = useState(false)
  const [bearing, setBearing] = useState(() => Math.round(((mapHandle.get()?.getBearing() ?? 0) + 360) % 360))

  // Follow the camera if the visitor turns it with a gesture or the compass rose.
  useEffect(() => {
    if (!map || !viewing) return
    const sync = () => setBearing(Math.round((map.getBearing() + 360) % 360))
    map.on('rotateend', sync)
    return () => {
      map.off('rotateend', sync)
    }
  }, [map, viewing])

  if (!map) return null

  const climb = async () => {
    setBusy(true)
    let b: number | null = null
    try {
      b = await seawardBearing(lat, lon)
    } catch {
      b = null
    }
    setBusy(false)
    const facing = b ?? Math.round((map.getBearing() + 360) % 360)
    setBearing(facing)
    setViewing(true)
    map.flyTo({ center: [lon, lat], zoom: ZOOM, pitch: PITCH, bearing: facing, duration: 2600, curve: 1.3, padding: map.getPadding(), essential: true })
  }

  const turn = (to: number) => {
    const b = ((Math.round(to) % 360) + 360) % 360
    setBearing(b)
    map.easeTo({ bearing: b, duration: 350, padding: map.getPadding() })
  }

  const reset = () => {
    setViewing(false)
    map.easeTo({ pitch: 0, bearing: 0, duration: 1200, padding: map.getPadding() })
  }

  const chip = 'kl-touch kl-focus inline-flex items-center gap-2 rounded-full border px-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] transition-colors'
  return (
    <section aria-label="View from the Lantern Room" data-lantern-room className="flex flex-col gap-2 rounded-xl border border-[#B08A47]/60 px-3 py-2.5">
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={climb} disabled={busy} className={`${chip} border-[#B08A47] text-ink hover:bg-accent-soft disabled:opacity-50`}>
          <span className="text-[#E2BF6E]">
            <LanternViewIcon />
          </span>
          {busy ? 'Climbing the stair…' : 'View from the Lantern Room'}
        </button>
        {viewing && (
          <button type="button" onClick={reset} className={`${chip} border-line text-ink hover:bg-accent-soft`}>
            Reset Overhead View
          </button>
        )}
      </div>
      {viewing ? (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Turn 15 degrees to port" onClick={() => turn(bearing - 15)} className="kl-touch kl-focus inline-flex items-center justify-center rounded-full border border-line font-mono text-[0.8rem] text-ink hover:bg-accent-soft">
              ‹
            </button>
            <input
              type="range"
              min={0}
              max={359}
              value={bearing}
              onChange={(e) => turn(Number(e.target.value))}
              aria-label="Facing bearing"
              className="kl-range flex-1"
              style={{ '--kl-fill': `${(bearing / 359) * 100}%` } as React.CSSProperties}
            />
            <button type="button" aria-label="Turn 15 degrees to starboard" onClick={() => turn(bearing + 15)} className="kl-touch kl-focus inline-flex items-center justify-center rounded-full border border-line font-mono text-[0.8rem] text-ink hover:bg-accent-soft">
              ›
            </button>
          </div>
          <p className="font-mono text-[0.66rem] text-faint" aria-live="polite" data-facing>
            Facing {String(bearing).padStart(3, '0')}° T · {compassPoint(bearing)} · from the {what}
          </p>
        </div>
      ) : (
        <p className="font-serif text-[0.85rem] italic text-faint">Tilt to the horizon and face the open sea, as the keeper saw it.</p>
      )}
    </section>
  )
}
