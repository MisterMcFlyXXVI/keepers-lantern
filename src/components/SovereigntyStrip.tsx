import { useEffect, useState } from 'react'
import { bordersOn, loadBorders, loadedBorders, polityAt, SNAPSHOTS, type Snapshot } from '../lib/historicBorders'
import { eraOn, eraYear } from '../lib/historicEra'
import { useStore } from '../lib/persisted'

/**
 * "Historical Sovereignty Across Eras": who held a tapped point at eight
 * benchmark years, read by point-in-polygon from the same border snapshots the
 * Historic Borders layer draws, so nothing new is asked of any server.
 *
 * Present-day borders are bundled and always read. The historic snapshots are
 * read from the session's cache: any the borders layer has already loaded show
 * at once; with Historic Borders switched on, the rest are loaded (once a
 * session) as the layer would; otherwise one tap on "Trace all eras" loads
 * them. Tapping a year moves the Historic Year Scrubber there.
 */

const BENCHMARKS: Snapshot['id'][] = [1500, 1600, 1715, 1783, 1815, 1914, 1945, 'modern']
const SHOTS = BENCHMARKS.map((id) => SNAPSHOTS.find((s) => s.id === id)!).filter(Boolean)

type Cell = { state: 'unknown' } | { state: 'loading' } | { state: 'ready'; name: string | null; subjecto: string | null } | { state: 'failed' }

const yearLabel = (s: Snapshot) => (s.id === 'modern' ? 'Today' : String(s.id))

export function SovereigntyStrip({ lat, lon }: { lat: number; lon: number }) {
  const borders = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const key = `${lat.toFixed(4)},${lon.toFixed(4)}`
  const [cells, setCells] = useState<{ key: string; byId: Record<string, Cell> }>({ key, byId: {} })
  const [fetchAll, setFetchAll] = useState<string | null>(null)
  const want = borders || fetchAll === key

  useEffect(() => {
    let live = true
    const lng = ((((lon + 180) % 360) + 360) % 360) - 180
    const put = (s: Snapshot, c: Cell) => live && setCells((prev) => ({ key, byId: { ...(prev.key === key ? prev.byId : {}), [String(s.id)]: c } }))
    const read = (s: Snapshot, d: Awaited<ReturnType<typeof loadBorders>>) => {
      const p = polityAt(d, lng, lat)
      put(s, { state: 'ready', name: p?.name ?? null, subjecto: p?.subjecto ?? null })
    }
    for (const s of SHOTS) {
      if (s.id === 'modern' || want) {
        put(s, { state: 'loading' })
        loadBorders(s)
          .then((d) => read(s, d))
          .catch(() => put(s, { state: 'failed' }))
      } else {
        void loadedBorders(s).then((d) => (d ? read(s, d) : put(s, { state: 'unknown' })))
      }
    }
    return () => {
      live = false
    }
  }, [key, lat, lon, want])

  const byId = cells.key === key ? cells.byId : {}
  const ready = SHOTS.filter((s) => byId[String(s.id)]?.state === 'ready')
  const missing = SHOTS.some((s) => {
    const st = byId[String(s.id)]?.state
    return st === 'unknown' || st === 'failed'
  })
  if (!ready.length && !missing) return null
  const activeId = era ? SHOTS.reduce((b, s) => (Math.abs(s.year - year) < Math.abs(b.year - year) ? s : b), SHOTS[0]).id : 'modern'

  const jump = (s: Snapshot) => {
    bordersOn.set(true)
    if (s.id === 'modern') eraOn.set(false)
    else {
      eraOn.set(true)
      eraYear.set(s.year)
    }
  }

  return (
    <div className="flex flex-col gap-1.5" data-sovereignty-strip>
      <span className="kl-eyebrow">Historical Sovereignty Across Eras</span>
      <ol className="flex flex-wrap items-stretch gap-1">
        {SHOTS.map((s, i) => {
          const c = byId[String(s.id)]
          const prev = i > 0 ? byId[String(SHOTS[i - 1].id)] : undefined
          const same = c?.state === 'ready' && prev?.state === 'ready' && prev.name === c.name && prev.subjecto === c.subjecto
          const on = s.id === activeId && (borders || s.id === 'modern')
          return (
            <li key={String(s.id)} className="flex items-center gap-1">
              {i > 0 && (
                <span aria-hidden="true" className="font-mono text-[0.7rem] text-faint">
                  →
                </span>
              )}
              <button
                type="button"
                onClick={() => jump(s)}
                title={`Show the borders of ${s.id === 'modern' ? 'today' : s.id} on the globe`}
                className={`kl-focus flex min-w-[4.2rem] flex-col rounded-lg border px-2 py-1 text-left ${on ? 'border-[#E9C46A] bg-accent-soft' : 'border-hairline hover:bg-accent-soft'} ${same ? 'opacity-70' : ''}`}
                data-era={String(s.id)}
              >
                <span className="font-mono text-[0.6rem] tabular-nums text-faint">{yearLabel(s)}</span>
                <span className="font-serif text-[0.86rem] leading-tight text-ink">
                  {!c || c.state === 'loading'
                    ? '…'
                    : c.state === 'ready'
                      ? same
                        ? '〃'
                        : (c.name ?? 'Unclaimed / sea')
                      : '—'}
                </span>
                {c?.state === 'ready' && c.subjecto && !same && <span className="font-mono text-[0.56rem] text-faint">part of {c.subjecto}</span>}
              </button>
            </li>
          )
        })}
      </ol>
      {missing && !want && (
        <button
          type="button"
          onClick={() => setFetchAll(key)}
          className="kl-touch kl-focus self-start rounded-full border border-line px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
          data-trace-eras
        >
          Trace all eras · loads the historic border maps once
        </button>
      )}
      <p className="font-mono text-[0.6rem] leading-relaxed text-faint">
        Read on this device from the Historic Borders snapshots (the open historical-basemaps project; today: Natural Earth). Tap a year to move the Historic Year Scrubber there.
        Old borders are approximate; “〃” means unchanged from the era before.
      </p>
    </div>
  )
}
