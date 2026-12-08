/** What is switched on in Explore & Layers, and the bulk switches the presets and tabs share. */
import { activeCampaign } from '../../lib/wartime'
import { CATALOG, EXPLORE_TABS, PIN_LAYER_KEYS, type CatalogEntry, type ExploreTab } from '../../data/catalogRegistry'
import { memoryStore, persistedStore } from '../../lib/persisted'
import { moonArcOn, nightSkyOn } from '../../lib/skyOverlays'
import { VOYAGES } from '../../data/voyages/voyages'
import { type AtlasLayerState } from '../../state'
import { sunTime, timeZonesOn } from '../../lib/sunlight'
import { currentsOn } from '../../lib/currents'
import { chlorophyllOverlay, pressureOverlay, sstOverlay, windOverlay } from '../../lib/scienceOverlays'
import { aircraftOn } from '../../lib/aircraft'
import { eraOn } from '../../lib/historicEra'
import { bordersOn } from '../../lib/historicBorders'
import { indigenousOn } from '../../utils/indigenousNations'

import type { AtlasControls } from './types'

/** The open tab of Explore & Layers (remembered between visits). */
export const exploreTab = persistedStore<ExploreTab>('kl.exploreTab', 'atlas', (v): v is ExploreTab => typeof v === 'string' && EXPLORE_TABS.some((t) => t.id === v))

/** What the reader typed in Find a layer; while it is set, the drawer shows matches instead of the tabs. */
export const layerQuery = memoryStore('')

/** The live and planetary overlays switched on (Live Sea & Sky), radar aside. */
export function scienceCount(p: AtlasControls): number {
  return [
    p.weather.clouds.on,
    p.weather.radar.on,
    currentsOn.get(),
    sstOverlay.get().on,
    chlorophyllOverlay.get().on,
    p.terminator,
    timeZonesOn.get(),
    p.weather.seamarks.on,
    windOverlay.get().on,
    pressureOverlay.get().on,
    moonArcOn.get(),
    nightSkyOn.get(),
  ].filter(Boolean).length
}

/** How many layers and overlays are switched on: the badge on Explore & Layers. */
export function activeLayerCount(p: AtlasControls): number {
  return tabCount(p, 'atlas') + tabCount(p, 'live') + tabCount(p, 'time')
}

export function allVoyages(on: boolean) {
  return Object.fromEntries(VOYAGES.map((v) => [v.id, on]))
}

/** Every pin layer, on or off (the registry's pin layers, and every voyage). */
export function allPins(on: boolean): Partial<AtlasLayerState> {
  return { ...Object.fromEntries(PIN_LAYER_KEYS.map((k) => [k, on])), voyages: allVoyages(on) }
}

/** Switches off every scientific and planetary overlay. */
export function clearScience(p: AtlasControls) {
  p.setWeather((w) => ({ clouds: { ...w.clouds, on: false }, radar: { ...w.radar, on: false }, seamarks: { ...w.seamarks, on: false } }))
  p.setRadarPlaying(false)
  currentsOn.set(false)
  sstOverlay.set((v) => ({ ...v, on: false }))
  chlorophyllOverlay.set((v) => ({ ...v, on: false }))
  windOverlay.set((v) => ({ ...v, on: false }))
  pressureOverlay.set((v) => ({ ...v, on: false }))
  p.setTerminator(false)
  sunTime.set(null)
  timeZonesOn.set(false)
  moonArcOn.set(false)
  nightSkyOn.set(false)
}

/** How many things are on in a tab: the badge on its button. */
export function tabCount(p: AtlasControls, tab: ExploreTab): number {
  switch (tab) {
    case 'atlas':
      return CATALOG.filter((e) => e.tab === 'atlas' && !e.subOf && entryOn(p, e)).length
    case 'live':
      return scienceCount(p) + (p.shipsOn ? 1 : 0) + (aircraftOn.get() ? 1 : 0)
    case 'time':
      return [eraOn.get(), bordersOn.get(), indigenousOn.get(), !!p.chartId, !!activeCampaign.get()].filter(Boolean).length
    case 'tours':
      return (p.activeTourId ? 1 : 0) + (p.voyageActive ? 1 : 0)
  }
}

export function entryOn(p: AtlasControls, e: CatalogEntry): boolean {
  if (e.control === 'voyages') return Object.values(p.layers.voyages).some(Boolean)
  if (e.control === 'pirate') return p.pirateMode
  return !!(e.layerKey && p.layers[e.layerKey])
}

export function setEntry(p: AtlasControls, e: CatalogEntry, on: boolean) {
  if (e.control === 'voyages') p.setLayers((l) => ({ ...l, voyages: allVoyages(on) }))
  else if (e.control === 'pirate') p.setPirateMode(on)
  else if (e.layerKey) p.setLayers((l) => ({ ...l, [e.layerKey!]: on }))
}
