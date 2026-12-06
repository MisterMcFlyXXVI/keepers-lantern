import { useState } from 'react'
import { CHART_COLLECTIONS, type ChartEntry, type ChartRegion } from '../data/historicCharts'
import { inViewMaps, inViewOn } from '../lib/inViewMaps'
import { useStore } from '../lib/persisted'
import { detailLine, extentLabel, mapDetails, titleOf, type AllmapsHit } from '../utils/allmapsDiscovery'
import type { ChartMode } from './ChartPlaque'
import { ChevronIcon } from './icons'
import { Toggle } from './Toggle'

export type DiscoverStatus =
  | { state: 'idle' }
  | { state: 'loading' }
  | { state: 'done'; found: number; added: number }
  | { state: 'error' }

export interface WorkbenchProps {
  charts: ChartEntry[]
  chartId: string | null
  flyToChart: (id: string) => void
  clearChart: () => void
  chartOpacity: number
  setChartOpacity: (v: number) => void
  chartMode: ChartMode
  setChartMode: (m: ChartMode) => void
  /** "Discover Period Charts Near View": asks Allmaps for charts at the map centre. */
  onDiscoverCharts: () => void
  discoverStatus: DiscoverStatus
  /** One-tap regional query: asks Allmaps for charts over a collection's ports. */
  onSearchRegion: (region: ChartRegion) => void
  regionStatus: Partial<Record<ChartRegion, DiscoverStatus>>
  /** "Historical Maps in View": asks Allmaps for every map over the centre of the view. */
  onScanInView: () => void
  /** Lays a map from that list over the globe as the active chart. */
  onPickInView: (hit: AllmapsHit) => void
  /** Fits the view to a listed map's footprint. */
  onFitInView: (hit: AllmapsHit) => void
  /** Allmaps id of the chart on the globe now, if it is an Allmaps chart. */
  activeAllmapsId: string | null
}

const MODES: { id: ChartMode; label: string; hint: string }[] = [
  { id: 'fade', label: 'Fade', hint: 'Fade the chart over today’s globe' },
  { id: 'spyglass', label: 'Spyglass', hint: 'Drag the brass lens to look through to the old chart' },
  { id: 'split', label: 'Split Curtain', hint: 'Drag the brass divider: the antique chart on the left, today on the right' },
]

function nearText(s: DiscoverStatus) {
  switch (s.state) {
    case 'loading':
      return 'Asking Allmaps for charts that cover the centre of your view…'
    case 'done':
      if (!s.found) return 'Allmaps has no georeferenced charts covering this spot yet. Try a busy coast or port.'
      if (!s.added) return `Allmaps found ${s.found}, but they are already listed or their tiles would not load.`
      return `Added ${s.added} period ${s.added === 1 ? 'chart' : 'charts'} to their collections above.`
    case 'error':
      return 'Allmaps could not be reached just now. Try again later.'
    default:
      return 'Finds antique charts that Allmaps users have georeferenced over the centre of the view.'
  }
}

function regionText(s: DiscoverStatus | undefined, title: string) {
  if (!s) return null
  switch (s.state) {
    case 'loading':
      return `Searching the ${title} archives on Allmaps…`
    case 'done':
      if (!s.found) return 'Allmaps has no georeferenced charts over these ports yet.'
      if (!s.added) return `Allmaps found ${s.found}; they are already listed or their tiles would not load.`
      return `Added ${s.added} ${s.added === 1 ? 'chart' : 'charts'} from the archives.`
    case 'error':
      return 'Allmaps could not be reached just now. Try again later.'
    default:
      return null
  }
}

const pill =
  'kl-touch kl-focus shrink-0 rounded-full border px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] hover:bg-accent-soft disabled:opacity-50'

/** D. Time-Travel Charts: the comparison switcher, six regional collections and discovery. */
export function ChartWorkbench(p: WorkbenchProps) {
  const active = p.charts.find((c) => c.id === p.chartId) ?? null
  const [openRegion, setOpenRegion] = useState<ChartRegion | null>(() => active?.region ?? 'na-caribbean')
  const pct = Math.round(p.chartOpacity * 100)
  const mode = MODES.find((m) => m.id === p.chartMode)!

  return (
    <div className="flex flex-col gap-3" data-workbench>
      {/* Comparison switcher */}
      <div className="flex flex-col gap-2 rounded-xl border border-hairline p-2.5">
        <span className="kl-eyebrow px-1">Compare the old chart with today</span>
        <div role="radiogroup" aria-label="Chart comparison" className="grid grid-cols-3 gap-1 rounded-full border border-hairline p-1">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={p.chartMode === m.id}
              onClick={() => p.setChartMode(m.id)}
              className={`kl-focus min-h-[40px] rounded-full px-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] transition-colors ${
                p.chartMode === m.id ? 'bg-accent text-on-accent' : 'text-muted hover:bg-accent-soft hover:text-ink'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <p className="px-1 font-serif text-[0.86rem] italic leading-snug text-muted">{active ? mode.hint : 'Choose a chart from a collection below, then compare it here.'}</p>
        {p.chartMode === 'fade' && (
          <div className={`flex items-center gap-3 px-1 ${active ? '' : 'pointer-events-none opacity-45'}`}>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={pct}
              disabled={!active}
              onChange={(e) => p.setChartOpacity(Number(e.target.value) / 100)}
              aria-label="Historic chart opacity"
              className="kl-range flex-1"
              style={{ '--kl-fill': `${pct}%` } as React.CSSProperties}
            />
            <span className="w-10 text-right font-mono text-[0.72rem] tabular-nums text-ink">{pct}%</span>
          </div>
        )}
        {active && (
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="min-w-0 truncate font-serif text-[0.9rem] text-accent">On the globe: {active.displayTitle}</span>
            <button type="button" onClick={p.clearChart} className="kl-touch kl-focus shrink-0 rounded-lg px-2 font-serif text-[0.88rem] italic text-muted hover:text-ink">
              Put the chart away
            </button>
          </div>
        )}
      </div>

      <InViewMaps {...p} />

      {/* Regional collections */}
      <div className="flex flex-col gap-1" aria-label="Regional collections" role="group">
        {CHART_COLLECTIONS.map((col) => {
          const list = p.charts.filter((c) => c.region === col.id)
          const open = openRegion === col.id
          const status = p.regionStatus[col.id]
          const text = regionText(status, col.title)
          return (
            <section key={col.id} aria-label={col.title} className="rounded-lg border border-hairline" data-collection={col.id}>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenRegion(open ? null : col.id)}
                className="kl-focus flex min-h-[48px] w-full items-center gap-2 rounded-lg px-2.5 text-left hover:bg-accent-soft"
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-serif text-[0.95rem] leading-tight text-ink">{col.title}</span>
                  <span className="truncate font-mono text-[0.58rem] uppercase tracking-[0.1em] text-faint">{col.blurb}</span>
                </span>
                <span className="font-mono text-[0.62rem] tabular-nums text-muted">{list.length}</span>
                <span className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true">
                  <ChevronIcon />
                </span>
              </button>
              {open && (
                <div className="flex flex-col gap-1.5 px-2 pb-2">
                  {list.length === 0 && (
                    <p className="px-1 font-serif text-[0.86rem] italic text-muted">No charts in this collection yet. Search the archives to load some.</p>
                  )}
                  <ul className="flex flex-col gap-1">
                    {list.map((c) => {
                      const on = c.id === p.chartId
                      return (
                        <li key={c.id} className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 ${on ? 'border-accent bg-accent-soft' : 'border-hairline'}`}>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className={`truncate font-serif text-[0.92rem] leading-tight ${on ? 'text-accent' : 'text-ink'}`}>{c.displayTitle}</span>
                            <span className="truncate font-mono text-[0.58rem] uppercase tracking-[0.1em] text-faint">{[c.year, c.subtitle].filter(Boolean).join(' · ')}</span>
                          </span>
                          <button type="button" onClick={() => p.flyToChart(c.id)} className={`${pill} border-line text-ink`}>
                            Fly to Chart
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                  <button
                    type="button"
                    onClick={() => p.onSearchRegion(col.id)}
                    disabled={status?.state === 'loading'}
                    aria-label={`Search the ${col.title} archives on Allmaps`}
                    className={`${pill} self-start border-accent text-accent`}
                  >
                    {status?.state === 'loading' ? 'Searching…' : 'Search the archives'}
                  </button>
                  {text && (
                    <p className="px-1 font-serif text-[0.84rem] italic leading-snug text-muted" aria-live="polite">
                      {text}
                    </p>
                  )}
                </div>
              )}
            </section>
          )
        })}
      </div>

      <div className="flex flex-col gap-1.5 border-t border-hairline px-1 pt-3">
        <button
          type="button"
          onClick={p.onDiscoverCharts}
          disabled={p.discoverStatus.state === 'loading'}
          className="kl-focus min-h-[48px] rounded-full border border-accent px-4 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-50"
        >
          {p.discoverStatus.state === 'loading' ? 'Searching the archives…' : 'Discover Period Charts Near View'}
        </button>
        <p className="font-serif text-[0.88rem] italic leading-snug text-muted" aria-live="polite">
          {nearText(p.discoverStatus)}
        </p>
      </div>
    </div>
  )
}

/** Rough size of a footprint, for the list: the longer side in kilometres. */
function sizeText([w, s, e, n]: [number, number, number, number]) {
  const midLat = ((s + n) / 2) * (Math.PI / 180)
  const km = Math.max((e - w) * 111.32 * Math.cos(midLat), (n - s) * 110.57)
  if (km >= 5000) return 'Spans an ocean or more'
  return `≈ ${km >= 100 ? Math.round(km / 10) * 10 : Math.max(1, Math.round(km))} km across`
}

function inViewText(s: ReturnType<typeof inViewMaps.get>) {
  switch (s.state) {
    case 'loading':
      return 'Asking Allmaps for every map over the centre of your view…'
    case 'error':
      return 'Allmaps could not be reached just now. Try scanning again later.'
    case 'done':
      if (!s.hits.length) return 'Allmaps has no georeferenced maps over this spot yet. Try a busy coast, port or city.'
      return `${s.hits.length} ${s.hits.length === 1 ? 'map covers' : 'maps cover'} this spot · ${s.zoom >= 6 ? 'most local first' : 'broadest first'}. Tap one to lay it over the globe.`
    default:
      return 'Scan to list every map Allmaps users have georeferenced over the centre of the view.'
  }
}

/** "Historical Maps in View (Allmaps)": a live list of the maps over the view's centre. */
function InViewMaps(p: WorkbenchProps) {
  const on = useStore(inViewOn)
  const st = useStore(inViewMaps)
  const details = useStore(mapDetails)
  const hits = st.state === 'idle' ? [] : st.hits
  return (
    <section aria-label="Historical Maps in View (Allmaps)" data-in-view className="flex flex-col gap-1.5 rounded-xl border border-hairline p-1.5">
      <Toggle
        label="Historical Maps in View (Allmaps)"
        hint="Live from Allmaps’ geospatial database"
        checked={on}
        onChange={(v) => {
          inViewOn.set(v)
          if (v && st.state === 'idle') p.onScanInView()
        }}
      />
      {on && (
        <div className="flex flex-col gap-1.5 px-1 pb-1">
          <button
            type="button"
            onClick={p.onScanInView}
            disabled={st.state === 'loading'}
            className="kl-focus min-h-[44px] rounded-full border border-accent px-4 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-50"
          >
            {st.state === 'loading' ? 'Scanning…' : 'Scan Current View'}
          </button>
          <p className="px-1 font-serif text-[0.84rem] italic leading-snug text-muted" aria-live="polite">
            {inViewText(st)}
          </p>
          {hits.length > 0 && (
            <ul className="flex max-h-[300px] flex-col gap-1 overflow-y-auto overscroll-contain pr-0.5" aria-label="Maps over the centre of the view">
              {hits.map((h) => {
                const active = h.id === p.activeAllmapsId
                const d = details[h.id]
                const title = titleOf(h.title, d)
                const reading = d?.state === 'pending'
                return (
                  <li key={h.id} data-in-view-map={h.id} className={`flex items-center gap-1.5 rounded-lg border ${active ? 'border-accent bg-accent-soft' : 'border-hairline'}`}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => (active ? p.clearChart() : p.onPickInView(h))}
                      className="kl-focus flex min-h-[48px] min-w-0 flex-1 flex-col justify-center rounded-lg px-2.5 py-1 text-left hover:bg-accent-soft"
                    >
                      <span className={`line-clamp-2 font-serif text-[0.9rem] leading-tight transition-opacity ${active ? 'text-accent' : 'text-ink'} ${reading && h.placeholder ? 'opacity-60' : ''}`}>{title}</span>
                      <span className="truncate font-mono text-[0.56rem] uppercase tracking-[0.1em] text-muted">
                        {reading && !d?.title ? 'Reading the archive’s catalogue…' : detailLine(d, h.archive) || h.archive}
                      </span>
                      <span className="truncate font-mono text-[0.52rem] tracking-[0.06em] text-faint">
                        {sizeText(h.bounds)} · {extentLabel(h.bounds)}
                      </span>
                    </button>
                    <button type="button" onClick={() => p.onFitInView(h)} aria-label={`Fit the view to ${title}`} className={`${pill} mr-1.5 border-line text-ink`}>
                      Fit Bounds
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}
