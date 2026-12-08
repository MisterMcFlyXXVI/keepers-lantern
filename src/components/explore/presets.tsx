import { PIN_LAYER_KEYS } from '../../data/catalogRegistry'
import { moonArcOn, nightSkyOn } from '../../lib/skyOverlays'
import { useState } from 'react'
import { mythFilter } from '../../lib/mythFilter'
import { wonderFilter } from '../../lib/wonders'
import { VOYAGES } from '../../data/voyages/voyages'
import { type AtlasLayerState } from '../../state'
import { useStore } from '../../lib/persisted'
import { timeZonesOn } from '../../lib/sunlight'
import { currentsOn } from '../../lib/currents'
import { liveCurrentsOn, sstOverlay } from '../../lib/scienceOverlays'
import { aircraftOn } from '../../lib/aircraft'
import { eraOn, eraYear } from '../../lib/historicEra'
import { bordersOn } from '../../lib/historicBorders'
import { indigenousOn } from '../../utils/indigenousNations'
import type { AtlasControls } from './types'
import { allPins, allVoyages, clearScience, scienceCount } from './layerState'




type PresetId = 'atlas' | 'sail' | 'ancient' | 'live' | 'clean'

/** Quick Presets: five moods for the globe, one tap each. */
const PRESETS: { id: PresetId; label: string; hint: string }[] = [
  { id: 'atlas', label: 'Full Atlas', hint: 'Every curated layer, pirate lore & mythic voyages · All Eras' },
  { id: 'sail', label: 'Age of Sail', hint: '1500–1750 · voyages, pirate lore, treasure fleets, period wrecks' },
  { id: 'ancient', label: 'Ancient & Biblical', hint: 'Before 1500 · wonders, biblical sites, battles & myths' },
  { id: 'live', label: 'Live Weather & Ocean', hint: 'Clouds, radar, ocean currents, seamarks' },
  { id: 'clean', label: 'Clean Globe', hint: 'No pins, no overlays: the bare globe' },
]




/** Every switch the Full Atlas shows: the registry's pin layers, every voyage, mythic voyages and the wreck heatmap. */
function fullAtlasLayers(): Partial<AtlasLayerState> {
  return { ...allPins(true), mythVoyages: true, wreckHeatmap: true }
}

/** Puts the wonder and myth sub-filters back to everything, so a preset never inherits a narrowed view. */
function resetSubFilters() {
  wonderFilter.set('all')
  mythFilter.set('all')
}

function applyPreset(p: AtlasControls, id: PresetId) {
  switch (id) {
    case 'atlas':
      resetSubFilters()
      eraOn.set(false)
      p.setPirateMode(true)
      p.setPirateEra('all')
      p.setLayers((l) => ({ ...l, ...fullAtlasLayers() }))
      break
    case 'sail':
      // The slider hides everything after 1750; pirate lore shows its routes and the silver treasure lanes.
      resetSubFilters()
      eraYear.set(1750)
      eraOn.set(true)
      p.setPirateMode(true)
      p.setPirateEra('all')
      p.setLayers((l) => ({ ...l, shipwrecks: true, lighthouses: true, battles: true, voyages: allVoyages(true) }))
      break
    case 'ancient':
      // Antiquity: the wonders, the biblical sites and the ancient Mediterranean, before 1500.
      eraYear.set(1499)
      eraOn.set(true)
      p.setPirateMode(false)
      wonderFilter.set('ancient-lost')
      mythFilter.set('all')
      p.setLayers((l) => ({ ...l, ...allPins(false), wonders: true, biblical: true, battles: true, straits: true, myths: true, islands: true }))
      break
    case 'live':
      p.setWeather((w) => ({ ...w, clouds: { ...w.clouds, on: true }, radar: { ...w.radar, on: true }, seamarks: { ...w.seamarks, on: true } }))
      currentsOn.set(true)
      liveCurrentsOn.set(true)
      break
    case 'clean':
      resetSubFilters()
      eraOn.set(false)
      p.setPirateMode(false)
      bordersOn.set(false)
      indigenousOn.set(false)
      clearScience(p)
      p.setShipsOn(false)
      aircraftOn.set(false)
      p.clearChart()
      p.setLayers((l) => ({
        ...l,
        ...allPins(false),
        mythVoyages: false,
        wreckHeatmap: false,
        osmLighthouses: false,
        osmWrecks: false,
        osmIslands: false,
        noaaWrecks: false,
      }))
      break
  }
}

/** Whether the globe is still in a preset's state (so its button reads as pressed until something changes). */
function presetMatches(p: AtlasControls, id: PresetId, era: { on: boolean; year: number }, wonder: string, myth: string): boolean {
  const l = p.layers
  const voyagesAll = (on: boolean) => VOYAGES.every((v) => !!l.voyages[v.id] === on)
  const pinsAll = (on: boolean) => PIN_LAYER_KEYS.every((k) => !!l[k] === on) && voyagesAll(on)
  switch (id) {
    case 'atlas':
      return pinsAll(true) && l.mythVoyages && l.wreckHeatmap && p.pirateMode && !era.on && wonder === 'all' && myth === 'all'
    case 'sail':
      return era.on && era.year === 1750 && p.pirateMode && l.shipwrecks && l.lighthouses && l.battles && voyagesAll(true)
    case 'ancient':
      return (
        era.on &&
        era.year === 1499 &&
        !p.pirateMode &&
        wonder === 'ancient-lost' &&
        PIN_LAYER_KEYS.every((k) => !!l[k] === ['wonders', 'biblical', 'battles', 'straits', 'myths', 'islands'].includes(k)) &&
        voyagesAll(false)
      )
    case 'live':
      return p.weather.clouds.on && p.weather.radar.on && p.weather.seamarks.on && currentsOn.get() && liveCurrentsOn.get()
    case 'clean':
      return pinsAll(false) && !l.mythVoyages && !l.wreckHeatmap && !l.osmLighthouses && !l.osmWrecks && !l.osmIslands && !p.pirateMode && !p.shipsOn && !p.chartId && scienceCount(p) === 0 && !era.on
  }
}

/** Atlas Scene Presets: a compact horizontal strip, one tap sets the globe's mood. */
export function Presets({ p }: { p: AtlasControls }) {
  const [last, setLast] = useState<PresetId | null>(null)
  const era = { on: useStore(eraOn), year: useStore(eraYear) }
  const wonder = useStore(wonderFilter)
  const myth = useStore(mythFilter)
  // Re-render when the overlays a preset sets change, so "pressed" follows the globe.
  useStore(currentsOn)
  useStore(liveCurrentsOn)
  useStore(sstOverlay)
  useStore(timeZonesOn)
  useStore(moonArcOn)
  useStore(nightSkyOn)
  const pressed = (id: PresetId) => presetMatches(p, id, era, wonder, myth)
  return (
    <div className="flex flex-col">
      <div role="group" aria-label="Atlas Scene Presets" className="-mx-1 flex snap-x gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]" data-scene-presets>
        {PRESETS.map((x) => (
          <button
            key={x.id}
            type="button"
            title={x.hint}
            aria-pressed={pressed(x.id)}
            onClick={() => {
              applyPreset(p, x.id)
              setLast(x.id)
            }}
            aria-describedby={`kl-preset-${x.id}`}
            className={`kl-focus flex min-h-[44px] w-[8.6rem] shrink-0 snap-start flex-col justify-center rounded-xl border px-2.5 py-1 text-left transition-colors ${
              pressed(x.id) ? 'border-accent bg-accent-soft' : 'border-hairline hover:border-line hover:bg-accent-soft'
            }`}
          >
            <span className={`font-serif text-[0.9rem] leading-tight ${pressed(x.id) ? 'text-accent' : 'text-ink'}`}>{x.label}</span>
            <span id={`kl-preset-${x.id}`} className="line-clamp-2 font-mono text-[0.52rem] uppercase tracking-[0.06em] text-faint">
              {x.hint}
            </span>
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {last ? `${PRESETS.find((x) => x.id === last)!.label} scene applied` : ''}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------ sections A–D */
