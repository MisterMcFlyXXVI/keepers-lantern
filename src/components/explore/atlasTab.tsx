import { AtlasKey } from '../AtlasMarkers'
import { ATLAS_GROUPS, groupCount, groupEntries, subEntries, type CatalogEntry } from '../../data/catalogRegistry'
import { useState, useSyncExternalStore, type ReactNode } from 'react'
import { LIVESTREAMS, STREAM_GROUPS } from '../../data/places/livestreams'
import { MARITIME_COUNTS } from '../../data/places/maritimeLandmarks'
import { MARITIME_MYTHS, MYTH_TRADITIONS } from '../../data/places/maritimeMyths'
import { mythFilter, type MythFilter } from '../../lib/mythFilter'
import { inWonderFilter, WONDER_FILTERS, WONDERS } from '../../data/places/wonders'
import { wonderFilter } from '../../lib/wonders'
import { VOYAGES } from '../../data/voyages/voyages'
import { PIRATE_ERAS, type PirateEra } from '../../state'
import type { OverpassLoader } from '../../lib/overpass'
import { worldLighthouses } from '../../utils/globalLighthouses'
import { worldWrecks } from '../../utils/globalShipwrecks'
import { worldIslands } from '../../utils/globalIslands'
import { worldLandmarks } from '../../utils/globalNauticalLandmarks'
import { ChevronIcon } from '../icons'
import { Toggle } from '../Toggle'
import { useStore } from '../../lib/persisted'
import { noaaWrecksRetry, noaaWrecksStatus } from '../../lib/noaaWrecks'
import type { AtlasControls } from './types'
import { OnNow } from './layerFinder'
import { allPins, entryOn, setEntry } from './layerState'

import { FeedLine } from './liveTab'
import { iconFor } from './glyphs'

/** The Pirate Era pill bar, shown under the control bar while the filter is on. */
export function EraPills({ era, setEra, inline }: { era: PirateEra; setEra: (e: PirateEra) => void; inline?: boolean }) {
  return (
    <div
      role="radiogroup"
      aria-label="Pirate era"
      className={`flex flex-wrap justify-center gap-1 rounded-2xl p-1 ${inline ? 'border border-hairline' : 'kl-glass mt-2'}`}
    >
      {PIRATE_ERAS.map((e) => {
        const on = e.id === era
        return (
          <button
            key={e.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={e.label}
            title={e.years ? `${e.label} (${e.years[0]}–${e.years[1]})` : e.label}
            onClick={() => setEra(e.id)}
            className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
              on ? 'bg-[#D9B062] text-[#1A140C]' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            {e.short}
          </button>
        )
      })}
    </div>
  )
}

/** The Myths & Sea Legends tradition filter, remembered between visits. */
function TraditionPills() {
  const f = useStore(mythFilter)
  const pills: { id: MythFilter; short: string; label: string }[] = [{ id: 'all', short: 'All Traditions', label: 'All traditions' }, ...MYTH_TRADITIONS]
  return (
    <div role="radiogroup" aria-label="Myth tradition" className="flex flex-wrap justify-center gap-1 rounded-2xl border border-hairline p-1">
      {pills.map((t) => {
        const on = t.id === f
        const n = t.id === 'all' ? MARITIME_COUNTS.myth : MARITIME_MYTHS.filter((m) => m.myth?.tradition === t.id).length
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${t.label} (${n})`}
            onClick={() => mythFilter.set(t.id)}
            className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
              on ? 'bg-[#D9B062] text-[#1A140C]' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            {t.short}
          </button>
        )
      })}
    </div>
  )
}

/** The World Wonders sub-pill: all, ancient & lost, or modern & standing. */
function WonderPills() {
  const f = useStore(wonderFilter)
  return (
    <div role="radiogroup" aria-label="Which wonders" className="flex flex-wrap justify-center gap-1 rounded-2xl border border-hairline p-1" data-wonder-pills>
      {WONDER_FILTERS.map((t) => {
        const on = t.id === f
        const n = WONDERS.filter((w) => inWonderFilter(w, t.id)).length
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={`${t.label} (${n})`}
            onClick={() => wonderFilter.set(t.id)}
            className={`kl-focus min-h-[44px] whitespace-nowrap rounded-full px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.08em] transition-colors ${
              on ? 'bg-[#C8A252] text-[#1A140C]' : 'text-muted hover:bg-accent-soft hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}

/** A switch for a layer streamed from OpenStreetMap, with its loading state as the hint. */
function OsmToggle({
  icon,
  label,
  what,
  loader,
  checked,
  onChange,
  bundled = 0,
}: {
  icon?: ReactNode
  label: string
  what: string
  loader: OverpassLoader
  /** Bundled entries drawn at every zoom with no request. */
  bundled?: number
  checked: boolean
  onChange: (v: boolean) => void
}) {
  useSyncExternalStore(loader.subscribe, loader.version)
  const st = loader.status()
  const hint = !checked
    ? bundled
      ? `${bundled} famous sites at once · more from OpenStreetMap close to a coast`
      : 'OpenStreetMap · loads as you zoom to a coast'
    : st.state === 'zoom-in'
      ? bundled
        ? `${bundled} famous sites charted · zoom in closer to a coast for every one`
        : 'Zoom in closer to a coast to chart them'
      : st.state === 'loading'
        ? 'Reading the coast from OpenStreetMap…'
        : st.state === 'busy'
          ? bundled
            ? `${(bundled + st.count).toLocaleString()} ${what} shown · more of this coast shortly`
            : `OpenStreetMap is busy · ${st.count.toLocaleString()} shown, trying again shortly`
          : st.state === 'ready'
            ? `${(bundled + st.count).toLocaleString()} ${what} charted so far`
            : 'OpenStreetMap'
  return <Toggle icon={icon} label={label} hint={hint} checked={checked} onChange={onChange} />
}

/* ------------------------------------------------------------ pin glyphs */

/** NOAA's charted wrecks: zoom hint, count and Try again, like the other live feeds. */
function NoaaWrecksLine() {
  const status = useStore(noaaWrecksStatus)
  return <FeedLine s={status} onRetry={() => noaaWrecksRetry.set(noaaWrecksRetry.get() + 1)} />
}

function VoyageList({ p }: { p: AtlasControls }) {
  const setVoyage = (id: string, on: boolean) => p.setLayers((l) => ({ ...l, voyages: { ...l.voyages, [id]: on } }))
  return (
    <div className="mb-1 flex flex-col pl-3">
      {VOYAGES.map((v) => {
        const on = !!p.layers.voyages[v.id]
        return (
          <div key={v.id} className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => p.onShowVoyage(v.id)}
              className="kl-touch kl-focus flex min-h-[48px] min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-accent-soft"
              title={`Open ${v.name}`}
            >
              <span className="h-0.5 w-5 shrink-0 rounded-full" style={{ background: v.color }} aria-hidden="true" />
              <span className="flex min-w-0 flex-col py-1">
                <span className="truncate font-serif text-[0.92rem] leading-tight text-ink">{v.name}</span>
                <span className="truncate font-mono text-[0.62rem] text-faint">{v.years}</span>
              </span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={on}
              aria-label={`Show ${v.name} on the globe`}
              onClick={() => setVoyage(v.id, !on)}
              className="kl-touch kl-focus inline-flex min-h-[48px] items-center justify-center"
            >
              <span aria-hidden="true" className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${on ? 'border-accent bg-accent' : 'border-line'}`}>
                <span className={`absolute h-4 w-4 rounded-full transition-transform ${on ? 'translate-x-[22px] bg-on-accent' : 'translate-x-[3px] bg-muted'}`} />
              </span>
            </button>
          </div>
        )
      })}
    </div>
  )
}

function CameraList({ p }: { p: AtlasControls }) {
  return (
    <div className="mb-1 pl-3">
      {STREAM_GROUPS.map((g) => (
        <div key={g.id} className="mt-1">
          <div className="kl-eyebrow mb-1 px-1">{g.title}</div>
          <ul className="flex flex-col">
            {LIVESTREAMS.filter((c) => c.group === g.id).map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => p.onOpenStream(c.id)}
                  className="kl-touch kl-focus flex min-h-[48px] w-full min-w-0 items-center gap-2.5 rounded-lg px-2 text-left hover:bg-accent-soft"
                >
                  <span className="h-2 w-2 shrink-0 rounded-full bg-[#E5484D]" aria-hidden="true" />
                  <span className="flex min-w-0 flex-col py-1">
                    <span className="truncate font-serif text-[0.92rem] leading-tight text-ink">{c.name}</span>
                    <span className="truncate font-mono text-[0.62rem] text-faint">{c.place}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

const LOADERS: Record<NonNullable<CatalogEntry['osm']>, OverpassLoader> = {
  lighthouses: worldLighthouses,
  wrecks: worldWrecks,
  islands: worldIslands,
  landmarks: worldLandmarks,
}



const disclose = 'kl-focus ml-11 flex min-h-[44px] items-center gap-1.5 self-start rounded-lg px-2 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:text-ink'

/** One registry layer: its switch, its sub-options while on, and any filter or list it carries. */
export function CatalogRow({ p, e }: { p: AtlasControls; e: CatalogEntry }) {
  const [more, setMore] = useState(false)
  const on = entryOn(p, e)
  const label = e.count !== undefined && e.control !== 'osm' ? `${e.label} (${e.count})` : e.label
  const hint = e.control === 'voyages' ? `${Object.values(p.layers.voyages).filter(Boolean).length} shown · ${e.hint.toLowerCase()}` : e.hint
  return (
    <div className="flex flex-col" data-catalog-entry={e.id}>
      {e.control === 'osm' ? (
        <OsmToggle icon={iconFor(e.icon)} label={label} what={e.hint} loader={LOADERS[e.osm!]} bundled={e.bundled} checked={on} onChange={(v) => setEntry(p, e, v)} />
      ) : (
        <Toggle icon={iconFor(e.icon)} label={label} hint={hint} checked={on} onChange={(v) => setEntry(p, e, v)} />
      )}
      {on &&
        subEntries(e.id).map((sub) => (
          <div key={sub.id} className="pl-9">
            <Toggle label={sub.count !== undefined ? `${sub.label} (${sub.count})` : sub.label} hint={sub.hint} checked={entryOn(p, sub)} onChange={(v) => setEntry(p, sub, v)} />
          </div>
        ))}
      {on && e.id === 'wonders' && (
        <div className="mb-1 px-1">
          <WonderPills />
        </div>
      )}
      {on && e.id === 'myths' && (
        <div className="mb-1 px-1">
          <TraditionPills />
        </div>
      )}
      {on && e.id === 'noaaWrecks' && (
        <div className="pl-9">
          <NoaaWrecksLine />
        </div>
      )}
      {on && e.control === 'pirate' && (
        <div className="mb-1 px-1">
          <EraPills era={p.pirateEra} setEra={p.setPirateEra} inline />
        </div>
      )}
      {(e.control === 'voyages' || e.id === 'livestreams') && (
        <>
          <button type="button" aria-expanded={more} onClick={() => setMore((o) => !o)} className={disclose}>
            {e.control === 'voyages' ? 'Choose voyages' : 'Open a camera'}{' '}
            <span className={`transition-transform ${more ? 'rotate-180' : ''}`}>
              <ChevronIcon />
            </span>
          </button>
          {more && (e.control === 'voyages' ? <VoyageList p={p} /> : <CameraList p={p} />)}
        </>
      )}
    </div>
  )
}

/** An Atlas card: a domain's layers under one accordion, with a master switch and item count. */
function AtlasCard({ p, group, defaultOpen }: { p: AtlasControls; group: (typeof ATLAS_GROUPS)[number]; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(!!defaultOpen)
  const entries = groupEntries(group.id)
  // The master switch speaks for the curated layers; streamed OpenStreetMap layers stay a choice of their own.
  const curated = entries.filter((e) => e.control !== 'osm' || e.pin)
  const active = curated.filter((e) => entryOn(p, e)).length
  const allOn = curated.length > 0 && active === curated.length
  const someOn = active > 0 && !allOn
  const count = groupCount(group.id)
  const setAll = (v: boolean) => {
    for (const e of curated) setEntry(p, e, v)
  }
  return (
    <section className="rounded-xl border border-hairline" data-atlas-card={group.id}>
      <div className="flex items-center gap-1 pr-1.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="kl-touch kl-focus flex min-h-[56px] min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 text-left"
        >
          <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-hairline text-accent">
            {iconFor(group.icon)}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="font-display text-[1.05rem] font-semibold leading-tight text-ink">{group.label}</span>
            <span className="truncate font-mono text-[0.6rem] uppercase tracking-[0.1em] text-faint">
              {count} curated · {active}/{curated.length} on
            </span>
          </span>
          <span className={`ml-auto text-muted transition-transform duration-200 ${open ? 'rotate-180' : ''}`}>
            <ChevronIcon />
          </span>
        </button>
        <button
          type="button"
          role="checkbox"
          aria-checked={allOn ? true : someOn ? 'mixed' : false}
          aria-label={`${allOn ? 'Hide' : 'Show'} all ${group.label}`}
          title={`${allOn ? 'Hide' : 'Show'} all ${group.label}${someOn ? ` (${active} of ${curated.length} on)` : ''}`}
          onClick={() => setAll(!allOn)}
          className="kl-touch kl-focus inline-flex min-h-[48px] items-center justify-center px-1"
        >
          <span
            aria-hidden="true"
            className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${allOn ? 'border-accent bg-accent' : someOn ? 'border-accent bg-accent-soft' : 'border-line'}`}
          >
            <span
              className={`absolute h-4 w-4 rounded-full transition-transform ${
                allOn ? 'translate-x-[22px] bg-on-accent' : someOn ? 'translate-x-[12.5px] bg-accent' : 'translate-x-[3px] bg-muted'
              }`}
            />
          </span>
        </button>
      </div>
      {open && (
        <div className="flex flex-col border-t border-hairline px-1.5 pb-2 pt-1">
          <p className="px-1 pb-1 font-serif text-[0.85rem] italic text-muted">{group.hint}</p>
          {entries.map((e) => (
            <CatalogRow key={e.id} p={p} e={e} />
          ))}
        </div>
      )}
    </section>
  )
}

/** Tab 1, Atlas: the curated layers, in four cards. */
export function AtlasTab(p: AtlasControls) {
  const small = 'kl-focus min-h-[44px] rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft'
  const all = (on: boolean) => {
    if (!on) p.setPirateMode(false)
    p.setLayers((l) => ({ ...l, ...allPins(on) }))
  }
  return (
    <div className="flex flex-col gap-2" data-explore-panel="atlas">
      <div className="flex flex-wrap items-center gap-1.5 px-1">
        <button type="button" className={small} onClick={() => all(true)}>
          Show All
        </button>
        <button type="button" className={small} onClick={() => all(false)}>
          Hide All
        </button>
      </div>
      <OnNow p={p} />
      <div className="px-1">
        <AtlasKey />
      </div>
      {ATLAS_GROUPS.map((g, i) => (
        <AtlasCard key={g.id} p={p} group={g} defaultOpen={i === 0} />
      ))}
    </div>
  )
}
