import { useEffect, useMemo, useState } from 'react'
import { builtinTitle, eraOf, SKIN_ERAS, VINTAGE_SKINS, type SkinEra, type SkinPalette, type VintageSkin } from '../data/maps/vintageGlobeSkins'
import type { BaseMapId } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { curatedSkin, gallerySkinId, liveWorldMaps, loadLiveWorldMaps, matchCatalogue, vectorSkin, withDetails } from '../lib/vintageSkins'
import { coverageLine, mapDetails, yearMakerLine } from '../utils/allmapsDiscovery'
import type { WorldSkin } from '../lib/worldSkins'

type EraFilter = 'all' | SkinEra

interface Props {
  baseMap: BaseMapId
  setBaseMap: (b: BaseMapId) => void
  current: WorldSkin | null
  onWrapSkin: (s: WorldSkin | null) => void
}

const swatchFor = (p: SkinPalette) =>
  `repeating-linear-gradient(45deg, transparent 0 7px, color-mix(in srgb, ${p.ink} 30%, transparent) 7px 8px), radial-gradient(circle at 35% 35%, ${p.sea}, ${p.land} 60%, color-mix(in srgb, ${p.land} 70%, ${p.ink}))`

const LIVE_SWATCH: SkinPalette = { sea: '#E4D8BC', land: '#CDB27E', ink: '#4A3420' }

/** A small round preview: the map's own world tile once known, else the style's colours. */
function Thumb({ n, skin, palette }: { n?: number; skin: WorldSkin | null; palette: SkinPalette }) {
  const [broken, setBroken] = useState(false)
  const src = skin && !broken ? skin.tiles.replace('{z}/{x}/{y}', '0/0/0') : null
  return (
    <span
      aria-hidden="true"
      className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-1 ring-black/30 shadow-[inset_-4px_-5px_8px_rgba(0,0,0,0.35),0_1px_3px_rgba(0,0,0,0.4)]"
      style={{ background: swatchFor(palette) }}
    >
      {src && <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" onError={() => setBroken(true)} />}
      {n !== undefined && <span className="absolute bottom-0 right-0 rounded-tl bg-black/55 px-0.5 font-mono text-[0.5rem] leading-tight text-white">{n}</span>}
    </span>
  )
}

function Card(props: { on: boolean; busy?: boolean; id: string; n?: number; skin: WorldSkin | null; palette: SkinPalette; title: string; line: string; status: string; onClick: () => void }) {
  const { on } = props
  return (
    <li>
      <button
        type="button"
        aria-pressed={on}
        aria-busy={props.busy}
        data-skin-card={props.id}
        onClick={props.onClick}
        className={`kl-touch kl-focus flex w-full items-center gap-2.5 rounded-xl border p-1.5 text-left transition-all active:scale-[0.98] ${
          on ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--kl-accent)]' : 'border-hairline hover:border-line hover:bg-accent-soft'
        }`}
      >
        <Thumb n={props.n} skin={props.skin} palette={props.palette} />
        <span className="flex min-w-0 flex-col">
          <span className={`line-clamp-2 font-serif text-[0.88rem] leading-tight ${on ? 'text-accent' : 'text-ink'}`}>{props.title}</span>
          <span className="truncate font-serif text-[0.76rem] italic leading-snug text-muted">{props.line}</span>
          <span className="truncate font-mono text-[0.52rem] uppercase tracking-[0.08em] text-faint">{props.status}</span>
        </span>
      </button>
    </li>
  )
}

const heading = 'px-1 pt-1 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-faint'

/**
 * The Vintage Globe Gallery: six period styles and the engraved globe drawn on
 * the device, then world maps found live on Allmaps, then a catalogue of famous
 * world maps that load from Allmaps when it has them and are drawn in the
 * nearest built-in style when it does not.
 */
export function VintageSkinGallery({ baseMap, setBaseMap, current, onWrapSkin }: Props) {
  const [era, setEra] = useState<EraFilter>('all')
  const live = useStore(liveWorldMaps)
  const chosen = useStore(gallerySkinId)
  const style = useStore(vectorSkin)
  const [curated, setCurated] = useState<Record<string, WorldSkin | null>>({})

  // Asked once per visit, the first time the gallery opens (the list is cached for a week).
  useEffect(() => {
    void loadLiveWorldMaps()
  }, [])
  // Catalogue maps with a curated Allmaps id load directly.
  useEffect(() => {
    for (const v of VINTAGE_SKINS) if (v.mapId) void curatedSkin(v).then((s) => setCurated((m) => ({ ...m, [v.id]: s })))
  }, [])

  const details = useStore(mapDetails)
  // Each live map with its real title, date and maker once its IIIF manifest is read.
  const liveMaps = useMemo(() => (live.state === 'idle' ? [] : live.maps).map((m) => withDetails(m, details[m.id])), [live, details])
  const inEra = (year: number | undefined) => era === 'all' || (!!year && eraOf(year) === era)
  const builtins = VINTAGE_SKINS.filter((v) => v.source === 'builtin' && inEra(v.year))
  const catalogue = VINTAGE_SKINS.filter((v) => v.source === 'allmaps' && inEra(v.year))
  const liveShown = liveMaps.filter((m) => inEra(parseInt(m.year, 10) || undefined))
  const counts = useMemo(() => {
    const c: Record<EraFilter, number> = { all: VINTAGE_SKINS.length + liveMaps.length, '1500s': 0, '1600s': 0, '1700s': 0, '1800s': 0 }
    for (const v of VINTAGE_SKINS) c[v.era]++
    for (const m of liveMaps) {
      const y = parseInt(m.year, 10)
      if (y) c[eraOf(y)]++
    }
    return c
  }, [liveMaps])

  const showBuiltin = (id: string, card: string) => {
    gallerySkinId.set(card)
    vectorSkin.set(id)
    onWrapSkin(null)
    setBaseMap('antique')
  }

  const chooseBuiltin = (v: VintageSkin) => {
    const active = baseMap === 'antique' && !current && style === v.id && (chosen === null || chosen === v.id)
    if (active) {
      gallerySkinId.set(null)
      setBaseMap('satellite')
    } else showBuiltin(v.id, v.id)
  }

  const chooseMap = (skin: WorldSkin) => {
    if (current?.id === skin.id && current.gallery?.id === skin.gallery?.id) {
      // Unwrap: the built-in style beneath stays on the globe.
      gallerySkinId.set(null)
      onWrapSkin(null)
      return
    }
    gallerySkinId.set(skin.gallery?.id ?? null)
    onWrapSkin(skin)
  }

  const catalogueSkin = (v: VintageSkin) => curated[v.id] ?? matchCatalogue(v, liveMaps)

  const chooseCatalogue = (v: VintageSkin) => {
    const skin = catalogueSkin(v)
    if (skin) return chooseMap(skin)
    const standing = chosen === v.id && !current && baseMap === 'antique'
    if (standing) {
      gallerySkinId.set(null)
      setBaseMap('satellite')
    } else showBuiltin(v.style, v.id)
  }

  const finding = live.state === 'loading' || live.state === 'idle'
  // Catalogue maps that are on Allmaps lead the list with the live finds (each map once);
  // the ones Allmaps lacks wait in a closed section below the built-in styles.
  const linked = catalogue.flatMap((v) => {
    const skin = catalogueSkin(v)
    return skin ? [{ v, skin }] : []
  })
  const unlinked = catalogue.filter((v) => !catalogueSkin(v))
  const linkedIds = new Set(linked.map((l) => l.skin.id))
  const liveRest = liveShown.filter((m) => !linkedIds.has(m.id))

  return (
    <div className="flex flex-col gap-2" data-skin-gallery>
      <div role="radiogroup" aria-label="Filter skins by century" className="flex flex-wrap gap-1">
        {(['all', ...SKIN_ERAS] as EraFilter[]).map((e) => (
          <button
            key={e}
            type="button"
            role="radio"
            aria-checked={era === e}
            onClick={() => setEra(e)}
            className={`kl-focus min-h-[44px] rounded-full border px-2.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] transition-colors ${
              era === e ? 'border-accent bg-accent text-on-accent' : 'border-line text-ink hover:bg-accent-soft'
            }`}
          >
            {e === 'all' ? `All (${counts.all})` : `${e} (${counts[e]})`}
          </button>
        ))}
      </div>
      <div className="flex max-h-[420px] flex-col gap-1 overflow-y-auto overscroll-contain pr-0.5">
        <span className={heading}>Live &amp; verified Allmaps world maps · wrap the globe</span>
        {(linked.length > 0 || liveRest.length > 0) && (
          <ul className="grid grid-cols-1 gap-1" aria-label="World maps on Allmaps">
            {linked.map(({ v, skin }) => (
              <Card
                key={v.id}
                id={v.id}
                n={v.n}
                on={current?.gallery?.id === v.id}
                skin={skin}
                palette={v.palette}
                title={v.title}
                line={`${v.year} | ${v.cartographer}`}
                status="On Allmaps · ready to wrap"
                onClick={() => chooseCatalogue(v)}
              />
            ))}
            {liveRest.map((m) => (
              <Card
                key={m.id}
                id={`live-${m.id}`}
                on={current?.id === m.id}
                skin={m}
                palette={LIVE_SWATCH}
                title={m.title}
                line={yearMakerLine(details[m.id], m.year) || (details[m.id]?.state === 'pending' ? 'Reading the archive’s catalogue…' : 'World map · via Allmaps')}
                status={coverageLine(details[m.id], m.archive, m.bounds)}
                onClick={() => chooseMap(m)}
              />
            ))}
          </ul>
        )}
        <p className="px-1 font-serif text-[0.82rem] italic leading-snug text-muted" aria-live="polite">
          {finding
            ? 'Asking Allmaps for world maps over 0°, 0°…'
            : live.state === 'error'
              ? 'Couldn’t reach Allmaps just now. The built-in styles below still work offline.'
              : linked.length + liveRest.length === 0
                ? liveMaps.length === 0
                  ? 'No Allmaps world map over 0°, 0° passed the wrap check (at least 250° by 100°, 4+ control points, no severe twist).'
                  : 'No Allmaps world map from this century.'
                : `${linked.length + liveRest.length} world ${linked.length + liveRest.length === 1 ? 'map' : 'maps'} on Allmaps${live.state === 'done' && live.stale ? ' (from an earlier visit: Allmaps couldn’t be reached)' : ''}.`}
        </p>
        {live.state === 'error' && (
          <button
            type="button"
            onClick={() => void loadLiveWorldMaps(true)}
            className="kl-touch kl-focus self-start rounded-full border border-accent px-3 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-accent hover:bg-accent-soft"
          >
            Try Allmaps again
          </button>
        )}

        {builtins.length > 0 && (
          <>
            <span className={`${heading} pt-2`}>Built-in offline period styles ({builtins.length})</span>
            <ul className="grid grid-cols-1 gap-1" aria-label="Built-in Vintage Globe Skins">
              {builtins.map((v) => (
                <Card
                  key={v.id}
                  id={v.id}
                  n={v.n}
                  on={baseMap === 'antique' && !current && style === v.id && (chosen === null || chosen === v.id)}
                  skin={null}
                  palette={v.palette}
                  title={v.title}
                  line={v.cartographer}
                  status="Instant · drawn on this device"
                  onClick={() => chooseBuiltin(v)}
                />
              ))}
            </ul>
          </>
        )}

        {!finding && unlinked.length > 0 && (
          <details className="group pt-1">
            <summary className={`${heading} kl-focus cursor-pointer list-none`}>
              <span className="mr-1 inline-block transition-transform group-open:rotate-90">›</span>
              Famous world maps not on Allmaps yet ({unlinked.length})
            </summary>
            <ul className="mt-1 grid grid-cols-1 gap-1" aria-label="Famous world maps not yet on Allmaps">
              {unlinked.map((v) => (
                <Card
                  key={v.id}
                  id={v.id}
                  n={v.n}
                  on={chosen === v.id && !current && baseMap === 'antique'}
                  skin={null}
                  palette={v.palette}
                  title={v.title}
                  line={`${v.year} | ${v.cartographer}`}
                  status={`Drawn as ${builtinTitle(v.style).replace(/^\S+\s/, '')}`}
                  onClick={() => chooseCatalogue(v)}
                />
              ))}
            </ul>
          </details>
        )}
      </div>
    </div>
  )
}
