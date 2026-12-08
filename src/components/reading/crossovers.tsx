import { useMemo, useSyncExternalStore } from 'react'
import { compassPoint } from '../../lib/format'
import { vesselStore } from '../../lib/vessels'
import { type Selection } from '../../state'
import { worldLandmarks } from '../../utils/globalNauticalLandmarks'
import { worldWrecks } from '../../utils/globalShipwrecks'
import { worldLighthouses } from '../../utils/globalLighthouses'
import {
  CROSSOVER_RADIUS_NM,
  findCrossovers,
  selectionPosition,
  thematicCrossovers,
  type CrossoverKind,
} from '../../utils/crossovers'
import type { Props } from './helpers'

const KIND_GLYPH: Record<CrossoverKind, string> = {
  lighthouse: '✦',
  wreck: '⚓',
  pirate: '☠',
  maritime: '⚔',
  waypoint: '◈',
  stream: '◉',
  ship: '▲',
  landmark: '✶',
}

export function Crossovers({ selection, onCrossover, charts, onFlyToChart, shipsOn }: Omit<Props, 'onSelect'> & { selection: Selection }) {
  const version = useSyncExternalStore(vesselStore.subscribe, vesselStore.version)
  const lightsV = useSyncExternalStore(worldLighthouses.subscribe, worldLighthouses.version)
  const wrecksV = useSyncExternalStore(worldWrecks.subscribe, worldWrecks.version)
  const landmarksV = useSyncExternalStore(worldLandmarks.subscribe, worldLandmarks.version)
  const origin = selectionPosition(selection, vesselStore.get)
  const lat = origin?.lat
  const lon = origin?.lon
  const result = useMemo(
    () =>
      lat === undefined || lon === undefined
        ? null
        : findCrossovers(
            { lat, lon },
            {
              exclude: selection,
              vessels: shipsOn ? vesselStore.all() : [],
              charts,
              osmLighthouses: worldLighthouses.status().state === 'off' ? [] : worldLighthouses.features(),
              osmWrecks: worldWrecks.status().state === 'off' ? [] : worldWrecks.features().filter((f) => f.name),
              osmLandmarks: worldLandmarks.status().state === 'off' ? [] : worldLandmarks.features(),
            },
          ),
    // `version` refreshes the live ships; positions are read from the store.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lat, lon, selection, charts, shipsOn, version, lightsV, wrecksV, landmarksV],
  )
  const thematic = useMemo(() => thematicCrossovers(selection, lat === undefined || lon === undefined ? null : { lat, lon }), [selection, lat, lon])
  if (!result) return null
  const { items, charts: chartHits } = result
  return (
    <>
    <section className="flex flex-col gap-3 border-t border-hairline pt-5" aria-label="Crossovers">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Crossovers</h3>
        <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">within {CROSSOVER_RADIUS_NM} nm</span>
      </div>
      {items.length === 0 && chartHits.length === 0 && (
        <p className="font-serif text-[0.95rem] italic text-muted">No other entry of the atlas lies within {CROSSOVER_RADIUS_NM} nautical miles. Open water.</p>
      )}
      <ul className="flex flex-col gap-2">
        {chartHits.map(({ chart, distanceNm }) => (
          <li key={`chart:${chart.id}`}>
            <button
              type="button"
              onClick={() => onFlyToChart(chart.id)}
              className="kl-crossover kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass text-[1rem] text-brass" aria-hidden="true">
                ⌘
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="kl-eyebrow">Antique chart {distanceNm === 0 ? 'covers this place' : `· edge ${distanceNm.toFixed(1)} nm away`}</span>
                <span className="truncate font-serif text-[1rem] text-ink">{chart.displayTitle ?? chart.title}</span>
              </span>
              <span className="shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-accent">Fly to chart →</span>
            </button>
          </li>
        ))}
        {items.map((c) => (
          <li key={c.key}>
            <button
              type="button"
              onClick={() => onCrossover(c.selection)}
              className="kl-crossover kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass text-[1rem] text-brass" aria-hidden="true">
                {KIND_GLYPH[c.kind]}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-serif text-[1rem] text-ink">{c.title}</span>
                <span className="truncate font-mono text-[0.66rem] text-faint">{c.subtitle}</span>
              </span>
              <span className="flex shrink-0 flex-col items-end">
                <span className="font-mono text-[0.82rem] tabular-nums text-ink">{c.distanceNm < 0.1 ? '< 0.1' : c.distanceNm.toFixed(1)} nm</span>
                <span className="font-mono text-[0.62rem] tabular-nums text-faint">
                  {compassPoint(c.bearing)} · {String(Math.round(c.bearing) % 360).padStart(3, '0')}°
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
    {thematic.length > 0 && (
      <section className="flex flex-col gap-3 border-t border-hairline pt-5" aria-label="Thematic and route crossovers">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[1.45rem] font-semibold leading-tight text-ink">Thematic &amp; Route Crossovers</h3>
          <span className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-faint">linked by story</span>
        </div>
        <ul className="flex flex-col gap-2">
          {thematic.map((c) => (
            <li key={`theme:${c.key}`}>
              <button
                type="button"
                onClick={() => onCrossover(c.selection)}
                className="kl-crossover kl-focus flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-brass text-[1rem] text-brass" aria-hidden="true">
                  {KIND_GLYPH[c.kind]}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="kl-eyebrow truncate">{c.theme}</span>
                  <span className="truncate font-serif text-[1rem] text-ink">{c.title}</span>
                  <span className="truncate font-mono text-[0.66rem] text-faint">{c.subtitle}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end">
                  <span className="font-mono text-[0.82rem] tabular-nums text-ink">{Math.round(c.distanceNm).toLocaleString()} nm</span>
                  <span className="font-mono text-[0.62rem] tabular-nums text-faint">
                    {compassPoint(c.bearing)} · {String(Math.round(c.bearing) % 360).padStart(3, '0')}°
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    )}
    </>
  )
}


/* ------------------------------------------------------------ OpenStreetMap */
