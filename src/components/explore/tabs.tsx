import { ToursDirectory } from '../ToursDirectory'
import { activeCampaign } from '../../lib/wartime'
import { EXPLORE_TABS, type ExploreTab } from '../../data/catalogRegistry'
import { moonArcOn, nightSkyOn } from '../../lib/skyOverlays'
import { persistedStore, useStore } from '../../lib/persisted'
import { timeZonesOn } from '../../lib/sunlight'
import { currentsOn } from '../../lib/currents'
import { sstOverlay } from '../../lib/scienceOverlays'
import { eraOn } from '../../lib/historicEra'
import { bordersOn } from '../../lib/historicBorders'
import { indigenousOn } from '../../utils/indigenousNations'
import type { AtlasControls } from './types'
import { tabCount } from './layerState'

import { iconFor } from './glyphs'
import { AtlasTab } from './atlasTab'
import { LiveTab } from './liveTab'
import { TimeTab } from './timeTab'

const exploreTab = persistedStore<ExploreTab>('kl.exploreTab', 'atlas', (v): v is ExploreTab => typeof v === 'string' && EXPLORE_TABS.some((t) => t.id === v))


/** The sticky segmented header: four tabs with icons, short labels and active counts. */
export function ExploreTabBar({ p, sticky }: { p: AtlasControls; sticky?: boolean }) {
  const tab = useStore(exploreTab)
  useStore(eraOn)
  useStore(bordersOn)
  useStore(indigenousOn)
  useStore(activeCampaign)
  useStore(timeZonesOn)
  useStore(currentsOn)
  useStore(sstOverlay)
  useStore(moonArcOn)
  useStore(nightSkyOn)
  const move = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = EXPLORE_TABS[(i + d + EXPLORE_TABS.length) % EXPLORE_TABS.length]
    exploreTab.set(next.id)
    document.getElementById(`kl-tab-${next.id}`)?.focus()
  }
  return (
    <div
      role="tablist"
      aria-label="Explore & Layers"
      className={`grid grid-cols-4 gap-1 rounded-2xl border border-hairline bg-[var(--kl-panel-solid)] p-1 ${sticky ? 'sticky top-0 z-10' : ''}`}
      data-explore-tabs
    >
      {EXPLORE_TABS.map((t, i) => {
        const on = tab === t.id
        const n = tabCount(p, t.id)
        return (
          <button
            key={t.id}
            id={`kl-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={on}
            aria-controls="kl-explore-tabpanel"
            tabIndex={on ? 0 : -1}
            title={t.label}
            onClick={() => exploreTab.set(t.id)}
            onKeyDown={(e) => move(e, i)}
            className={`kl-focus relative flex min-h-[52px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors ${
              on ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            <span aria-hidden="true">{iconFor(t.icon)}</span>
            <span className="max-w-full truncate font-mono text-[0.56rem] uppercase tracking-[0.08em]">{t.short}</span>
            {n > 0 && (
              <span
                aria-label={`${n} active`}
                className="absolute right-1 top-1 grid h-[16px] min-w-[16px] place-items-center rounded-full bg-accent px-1 font-mono text-[0.52rem] font-medium text-on-accent"
              >
                {n}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/** The open tab's content. */
export function ExploreTabPanel(p: AtlasControls) {
  const tab = useStore(exploreTab)
  return (
    <div id="kl-explore-tabpanel" role="tabpanel" aria-labelledby={`kl-tab-${tab}`} className="pt-2">
      {tab === 'atlas' && <AtlasTab {...p} />}
      {tab === 'live' && <LiveTab {...p} />}
      {tab === 'time' && <TimeTab {...p} />}
      {tab === 'tours' && (
        <div data-explore-panel="tours">
          <ToursDirectory onLaunchVoyage={p.onShowVoyage} onLaunchTour={p.onLaunchTour} activeTourId={p.activeTourId} />
        </div>
      )}
    </div>
  )
}
