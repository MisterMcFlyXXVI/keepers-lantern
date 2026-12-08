import { useMemo } from 'react'
import { CATALOG, EXPLORE_TABS, type CatalogEntry, type ExploreTab } from '../../data/catalogRegistry'
import { useStore } from '../../lib/persisted'
import { CloseIcon, SearchIcon } from '../icons'
import { CatalogRow } from './atlasTab'
import { iconFor } from './glyphs'
import { entryOn, exploreTab, layerQuery, setEntry } from './layerState'
import type { AtlasControls } from './types'

/**
 * Find a layer: a filter over everything in Explore & Layers. Curated Atlas layers
 * come back as their own switches; anything that lives on another tab comes back
 * as a link that opens that tab.
 */

/** Controls that are not registry entries, so the finder knows where they live. */
const ELSEWHERE: { label: string; tab: ExploreTab; words: string }[] = [
  { label: 'Live Global Cloud Cover', tab: 'live', words: 'clouds weather satellite' },
  { label: 'Live Weather & Precipitation Radar', tab: 'live', words: 'rain radar storms showers' },
  { label: 'Live Wind Map', tab: 'live', words: 'wind gusts weather' },
  { label: 'Barometric Pressure Isobars', tab: 'live', words: 'pressure isobars weather' },
  { label: 'Ocean Surface Currents & Gulf Stream Vectors', tab: 'live', words: 'currents gulf stream flow' },
  { label: 'Sea Surface Temperature (SST)', tab: 'live', words: 'sst water temperature warm' },
  { label: 'Ocean Color & Chlorophyll-a', tab: 'live', words: 'plankton chlorophyll algae colour color' },
  { label: 'OpenSeaMap Nautical Seamarks', tab: 'live', words: 'seamarks buoys shipping lanes osm' },
  { label: 'Live Sunlight & Nighttime City Lights', tab: 'live', words: 'sun day night terminator twilight city lights' },
  { label: 'World Time Zones & Meridians', tab: 'live', words: 'time zones clock meridian' },
  { label: 'Sub-Lunar Point & Horizon Moonrise Arc', tab: 'live', words: 'moon moonrise' },
  { label: 'Night-Sky Constellation & Ecliptic Projection', tab: 'live', words: 'stars constellations sky zodiac ecliptic' },
  { label: 'Live Vessel Radar', tab: 'live', words: 'ships ais vessels boats tracking' },
  { label: 'Live Transoceanic Aircraft', tab: 'live', words: 'planes flights aircraft opensky' },
  { label: 'Base Globe Skins', tab: 'time', words: 'satellite imagery base map vellum night watch ocean floor bathymetry' },
  { label: 'Vintage Globe Skins', tab: 'time', words: 'antique old world map historic globe' },
  { label: 'Historic Era Slider', tab: 'time', words: 'year era date time travel' },
  { label: 'Historic Borders & Empires', tab: 'time', words: 'borders empires countries nations history' },
  { label: 'Time-Travel Antique Charts', tab: 'time', words: 'charts old maps allmaps survey usgs' },
  { label: 'Guided Tours', tab: 'tours', words: 'tour narrated story' },
  { label: 'Voyage & Expedition Directory', tab: 'tours', words: 'voyages expeditions journeys directory' },
]

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const matches = (q: string, ...text: string[]) => {
  const hay = fold(text.join(' '))
  return fold(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
}

const tabLabel = (t: ExploreTab) => EXPLORE_TABS.find((x) => x.id === t)!.label.split(':')[0]

/** The search box at the top of the drawer. */
export function LayerFinder() {
  const q = useStore(layerQuery)
  return (
    <div className="relative px-1 pb-1.5" data-layer-finder>
      <label htmlFor="kl-layer-finder" className="sr-only">
        Find a layer
      </label>
      <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-[60%] text-faint">
        <SearchIcon />
      </span>
      <input
        id="kl-layer-finder"
        type="text"
        inputMode="search"
        enterKeyHint="search"
        value={q}
        onChange={(e) => layerQuery.set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && q) {
            e.stopPropagation()
            layerQuery.set('')
          }
        }}
        placeholder="Find a layer: wrecks, clouds, borders…"
        autoComplete="off"
        className="kl-focus min-h-[44px] w-full rounded-full border border-line bg-transparent pl-10 pr-11 font-serif text-[0.95rem] text-ink placeholder:text-faint"
      />
      {q && (
        <button
          type="button"
          aria-label="Clear the layer search"
          onClick={() => layerQuery.set('')}
          className="kl-focus absolute right-2 top-1/2 grid h-[36px] w-[36px] -translate-y-[60%] place-items-center rounded-full text-muted hover:text-ink"
        >
          <CloseIcon />
        </button>
      )}
    </div>
  )
}

/** What the finder found, in place of the tabs while a search is typed. */
export function LayerResults({ p }: { p: AtlasControls }) {
  const q = useStore(layerQuery).trim()
  const found = useMemo(() => {
    const catalog = CATALOG.filter((e) => !e.subOf && matches(q, e.label, e.hint, e.id))
    const elsewhere = ELSEWHERE.filter((x) => matches(q, x.label, x.words, tabLabel(x.tab)))
    return { catalog, elsewhere }
  }, [q])
  const open = (tab: ExploreTab) => {
    exploreTab.set(tab)
    layerQuery.set('')
  }
  const atlas = found.catalog.filter((e) => e.tab === 'atlas')
  const otherTabs: { label: string; tab: ExploreTab }[] = [...found.catalog.filter((e) => e.tab !== 'atlas').map((e) => ({ label: e.label, tab: e.tab })), ...found.elsewhere]
  const none = !atlas.length && !otherTabs.length
  return (
    <div className="flex flex-col gap-1 pt-1" data-layer-results>
      <p className="sr-only" aria-live="polite">
        {none ? 'No layers match' : `${atlas.length + otherTabs.length} layers match`}
      </p>
      {none && (
        <p className="px-2 py-3 font-serif text-[0.95rem] italic text-muted">
          No layer matches “{q}”. To find a place, a wreck or a voyage by name, use the search &amp; jump bar instead.
        </p>
      )}
      {atlas.map((e) => (
        <CatalogRow key={e.id} p={p} e={e} />
      ))}
      {otherTabs.length > 0 && (
        <>
          <h4 className="kl-eyebrow px-1 pb-1 pt-2">On other tabs</h4>
          {otherTabs.map((x) => (
            <button
              key={x.label}
              type="button"
              onClick={() => open(x.tab)}
              className="kl-focus flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg px-2 text-left hover:bg-accent-soft"
            >
              <span className="font-serif text-[0.95rem] leading-tight text-ink">{x.label}</span>
              <span className="shrink-0 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-accent">Open {tabLabel(x.tab)} →</span>
            </button>
          ))}
        </>
      )}
    </div>
  )
}

/** "On the globe now": every Atlas layer that is switched on, each a chip that switches it off. */
export function OnNow({ p }: { p: AtlasControls }) {
  const on: CatalogEntry[] = CATALOG.filter((e) => e.tab === 'atlas' && !e.subOf && entryOn(p, e))
  if (!on.length) return <p className="px-1 font-mono text-[0.62rem] uppercase tracking-[0.1em] text-faint">No atlas layers on: the bare globe</p>
  return (
    <div className="flex flex-col gap-1 px-1" data-on-now>
      <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">On the globe now · tap to hide</span>
      <div className="flex flex-wrap gap-1.5">
        {on.map((e) => (
          <button
            key={e.id}
            type="button"
            onClick={() => setEntry(p, e, false)}
            aria-label={`Hide ${e.label}`}
            className="kl-focus inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-accent bg-accent-soft py-1 pl-2 pr-2.5 text-[0.8rem] text-ink hover:border-line"
          >
            <span aria-hidden="true" className="text-accent [&_svg]:h-3.5 [&_svg]:w-3.5">
              {iconFor(e.icon)}
            </span>
            <span className="font-serif leading-tight">{e.label}</span>
            <span aria-hidden="true" className="text-muted">
              ×
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
