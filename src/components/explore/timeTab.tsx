import { InlineYearScrubber } from '../HistoricEraSlider'
import { WartimeCampaignsPanel } from '../CampaignControls'
import { CATALOG, type CatalogEntry } from '../../data/catalogRegistry'
import { BASE_MAPS, WAYBACK_RELEASE } from '../../lib/basemaps'
import { Toggle } from '../Toggle'
import { ChartWorkbench } from '../ChartWorkbench'
import { useStore } from '../../lib/persisted'
import { ERA_ANCIENT_SHARE, ERA_MIN, ERA_POSITIONS, ERA_TICKS, eraFraction, eraOn, eraPositionToYear, eraYear, formatEraYear, yearToEraPosition } from '../../lib/historicEra'
import { bordersOn, bordersStatus, currentSnapshot, snapshotLabel, snapshotNote } from '../../lib/historicBorders'
import { worldSkin } from '../../lib/worldSkins'
import { VintageSkinGallery } from '../VintageSkinGallery'
import { VINTAGE_SKINS } from '../../data/maps/vintageGlobeSkins'
import { indigenousOn, indigenousStatus } from '../../utils/indigenousNations'
import type { AtlasControls } from './types'

export function ImageryPicker(p: AtlasControls) {
  const active = BASE_MAPS.find((b) => b.id === p.baseMap)!
  return (
    <div className="flex flex-col gap-2">
      <div role="radiogroup" aria-label="Chart & Imagery" className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {BASE_MAPS.filter((o) => !o.skin).map((option) => {
          const on = option.id === p.baseMap
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => p.setBaseMap(option.id)}
              className={`kl-touch kl-focus group flex items-center gap-2.5 rounded-xl border p-2 text-left transition-all active:scale-[0.98] ${
                on ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--kl-accent)]' : 'border-hairline hover:border-line hover:bg-accent-soft'
              }`}
            >
              <span
                aria-hidden="true"
                className="h-9 w-9 shrink-0 rounded-full ring-1 ring-black/30 shadow-[inset_-4px_-5px_8px_rgba(0,0,0,0.45),0_1px_3px_rgba(0,0,0,0.4)]"
                style={{ background: option.swatch }}
              />
              <span className="flex min-w-0 flex-col">
                <span className={`truncate font-serif text-[0.9rem] leading-tight ${on ? 'text-accent' : 'text-ink'}`}>{option.label}</span>
                <span className="truncate font-mono text-[0.56rem] uppercase tracking-[0.1em] text-faint">{option.caption}</span>
              </span>
            </button>
          )
        })}
      </div>

      {p.baseMap === 'archive' && (
        <p className="rounded-lg border border-hairline px-3 py-2 font-serif text-[0.88rem] italic leading-snug text-muted">
          Archive plate: Esri Wayback release {WAYBACK_RELEASE}
          {p.waybackDate ? (
            <>
              , captured <span className="font-mono not-italic text-ink">{p.waybackDate}</span>
            </>
          ) : (
            ', an early archive release'
          )}
          . Switch to{' '}
          <button type="button" className="kl-focus underline decoration-dotted underline-offset-2" onClick={() => p.setBaseMap('satellite')}>
            Satellite
          </button>{' '}
          to compare with today’s imagery: harbours, coastlines and new building since.
        </p>
      )}
      {p.baseMap === 'wireframe' && (
        <p className="px-1 font-serif text-[0.88rem] italic text-muted">
          Natural Earth coastlines, a 15° graticule, the tropics and polar circles: bundled with the app, so it draws without any tile server.
        </p>
      )}
      {p.baseMap === 'ocean' && (
        <p className="px-1 font-serif text-[0.88rem] italic text-muted">
          Trenches, shelves and ridges from GEBCO-based bathymetry. Detail stops at zoom 13.
        </p>
      )}
      {active.raster && (
        <Toggle
          label="Archival sepia plate"
          hint="Drain the colour and wash the chart in sepia"
          checked={p.sepia}
          onChange={p.setSepia}
        />
      )}
      <VintageSkins {...p} />
    </div>
  )
}

function VintageSkins(p: AtlasControls) {
  const current = useStore(worldSkin)
  return (
    <section aria-label="Vintage Globe Skins" data-vintage-skins className="mt-1 flex flex-col gap-2 rounded-xl border border-hairline p-2.5">
      <div className="flex flex-col px-1">
        <span className="kl-eyebrow">Vintage Globe Skins</span>
        <span className="font-serif text-[0.84rem] italic leading-snug text-muted">
          Seven period styles drawn on this device, {VINTAGE_SKINS.filter((v) => v.source === 'allmaps').length} curated world maps from the 1570s to the 1890s, then live Allmaps world maps that pass a check of their control points.
        </span>
      </div>
      <VintageSkinGallery baseMap={p.baseMap} setBaseMap={p.setBaseMap} current={current} onWrapSkin={p.onWrapSkin} />
    </section>
  )
}

/** The Historic Era Slider: show only what had happened by the chosen year. */
function HistoricEraSlider() {
  const on = useStore(eraOn)
  const year = useStore(eraYear)
  const borders = useStore(bordersOn)
  const indigenous = useStore(indigenousOn)
  const pct = eraFraction(year) * 100
  const shown = formatEraYear(year)
  const pill = (active: boolean) =>
    `kl-focus min-h-[44px] rounded-full border px-2.5 font-mono text-[0.58rem] uppercase tracking-[0.1em] ${active ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:text-ink'}`
  const jump = (y: number) => {
    eraYear.set(y)
    eraOn.set(true)
  }
  return (
    <div className="flex flex-col" data-era-slider>
      <Toggle
        label="Historic Era Slider"
        hint={on ? `Showing wrecks, voyages, lights, pirates, battles & wonders up to ${shown}` : 'Travel back in time: hide everything after a chosen year'}
        checked={on}
        onChange={eraOn.set}
      />
      {on && (
        <div className="flex flex-col gap-2 pb-2 pl-2 pr-1">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[0.62rem] tabular-nums text-faint">{formatEraYear(ERA_MIN)}</span>
            <div className="relative flex-1">
              <input
                type="range"
                min={0}
                max={ERA_POSITIONS}
                step={1}
                value={yearToEraPosition(year)}
                onChange={(e) => eraYear.set(eraPositionToYear(Number(e.target.value)))}
                aria-label="Show the atlas up to the year"
                aria-valuetext={`Up to ${shown}`}
                className="kl-range w-full"
                style={{ '--kl-fill': `${pct}%` } as React.CSSProperties}
              />
              {/* The scale break: before it, 4,500 years squeezed into 25-year steps. */}
              <span
                aria-hidden="true"
                title="Scale break: 3000 BC–1500 is compressed"
                className="pointer-events-none absolute top-[6px] -translate-x-1/2 font-mono text-[0.6rem] leading-none text-faint"
                style={{ left: `${ERA_ANCIENT_SHARE * 100}%` }}
                data-era-break
              >
                ≈ 1500
              </span>
            </div>
            <span className="min-w-[3rem] whitespace-nowrap text-right font-display text-[1.05rem] font-semibold tabular-nums text-accent" aria-live="polite">
              {shown}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              className={pill(borders)}
              aria-pressed={borders}
              onClick={() => bordersOn.set(!borders)}
              title="Draw the world's borders and empires of this year"
              data-borders-chip
            >
              ⚑ Borders {borders ? 'on' : 'off'}
            </button>
            {borders && <IndigenousChip className={pill(indigenous)} on={indigenous} />}
            {ERA_TICKS.map((t) => (
              <button key={t.label} type="button" className={pill(year === t.year)} onClick={() => jump(t.year)}>
                {t.label}
              </button>
            ))}
            <button type="button" className={pill(false)} onClick={() => eraOn.set(false)}>
              All Eras
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function HistoricBordersToggle() {
  const on = useStore(bordersOn)
  const era = useStore(eraOn)
  const year = useStore(eraYear)
  const status = useStore(bordersStatus)
  const snap = currentSnapshot(era, year)
  const note = snapshotNote(snap)
  const hint = !on
    ? status === 'offline'
      ? 'The last try could not load these borders (offline) · switch on to try again'
      : 'Empires, colonies and homelands from 1500 to today · play through history, or tap land to see how it changed hands'
    : status === 'offline'
      ? 'Could not load these borders: you appear to be offline · try again when back online'
      : status === 'unavailable'
        ? `The map for ${snapshotLabel(snap)} could not be loaded from its source · try another year`
        : `Drawing ${snapshotLabel(snap)}${note ? ` · ${note}` : ''}${!era ? ' · turn on the Era Slider to go back in time' : year < 1500 ? ' · the earliest borders so far; older maps to come' : ''}`
  return <Toggle icon={<span aria-hidden="true">⚑</span>} label="Historic Borders & Empires" hint={hint} checked={on} onChange={bordersOn.set} />
}

/** The quick switch for Indigenous homelands, shown beside the borders chip while Historic Borders is on. */
function IndigenousChip({ className, on }: { className: string; on: boolean }) {
  return (
    <button type="button" className={className} aria-pressed={on} onClick={() => indigenousOn.set(!on)} title="Lay Indigenous homelands over these borders" data-indigenous-chip>
      ◌ Homelands {on ? 'on' : 'off'}
    </button>
  )
}

/** Indigenous Nations & Ancestral Territories, directly beneath Historic Borders. */
function IndigenousNationsToggle({ entry }: { entry: CatalogEntry }) {
  const on = useStore(indigenousOn)
  const status = useStore(indigenousStatus)
  const borders = useStore(bordersOn)
  const hint = !on
    ? entry.hint
    : status === 'live'
      ? `${entry.count} curated nations · Native Land Digital’s territories for this view${borders ? ' · laid over the borders' : ''}`
      : status === 'loading'
        ? `${entry.count} curated nations · asking Native Land Digital…`
        : `${entry.count} curated nations · zoom in for Native Land Digital’s territories (or offline: curated only)`
  return <Toggle icon={<span aria-hidden="true">◌</span>} label={entry.label} hint={hint} checked={on} onChange={indigenousOn.set} />
}

function ChartsPanel(p: AtlasControls) {
  return (
    <>
      {p.charts.length === 0 && (
        <p className="mb-2 rounded-lg border border-hairline px-3 py-2 font-serif text-[0.92rem] italic text-muted">
          The chart room’s archives can’t be reached just now. The old charts will return when they can be read again.
        </p>
      )}
      <ChartWorkbench {...p} />
    </>
  )
}

/* ------------------------------------------------------------ the four tabs */

/** Tab 3, Time & Maps: base globes, the Era Slider, borders and antique charts. */
export function TimeTab(p: AtlasControls) {
  return (
    <div className="flex flex-col gap-1" data-explore-panel="time">
      <h4 className="kl-eyebrow px-1 pb-1 pt-1">Base Globe Skins</h4>
      <ImageryPicker {...p} />
      <h4 className="kl-eyebrow px-1 pb-1 pt-3">Time Travel</h4>
      <HistoricEraSlider />
      <HistoricBordersToggle />
      {CATALOG.filter((e) => e.tab === 'time' && e.control === 'indigenous').map((e) => (
        <IndigenousNationsToggle key={e.id} entry={e} />
      ))}
      <InlineYearScrubber />
      {CATALOG.filter((e) => e.tab === 'time' && e.control === 'campaign').map((e) => (
        <div key={e.id} className="mt-2 border-t border-hairline pt-3">
          <WartimeCampaignsPanel entry={e} />
        </div>
      ))}
      <h4 className="kl-eyebrow px-1 pb-1 pt-3">Time-Travel Antique Charts · {p.charts.length} {p.charts.length === 1 ? 'chart' : 'charts'}</h4>
      <ChartsPanel {...p} />
    </div>
  )
}
