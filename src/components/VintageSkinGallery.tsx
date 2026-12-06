import { useEffect, useMemo, useState } from 'react'
import { builtinTitle, eraOf, SKIN_ERAS, VINTAGE_SKINS, type SkinEra, type SkinPalette, type VintageSkin } from '../data/vintageGlobeSkins'
import type { BaseMapId } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { curatedSkin, gallerySkinId, liveWorldMaps, loadLiveWorldMaps, matchCatalogue, vectorSkin, withDetails } from '../lib/vintageSkins'
import { mapDetails } from '../utils/allmapsDiscovery'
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
          <span className="truncate font-mono text-[0.56rem] uppercase tracking-[0.08em] text-muted">{props.line}</span>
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
            className={`kl-focus min-h-[32px] rounded-full border px-2.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] transition-colors ${
              era === e ? 'border-accent bg-accent text-on-accent' : 'border-line text-ink hover:bg-accent-soft'
            }`}
          >
            {e === 'all' ? `All (${counts.all})` : `${e} (${counts[e]})`}
          </button>
        ))}
      </div>
      <div className="flex max-h-[420px] flex-col gap-1 overflow-y-auto overscroll-contain pr-0.5">
        {builtins.length > 0 && (
          <>
            <span className={heading}>Built in · works offline</span>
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

        <span className={heading}>Live from Allmaps · world maps</span>
        {liveShown.length > 0 && (
          <ul className="grid grid-cols-1 gap-1" aria-label="World maps found on Allmaps">
            {liveShown.map((m) => (
              <Card
                key={m.id}
                id={`live-${m.id}`}
                on={current?.id === m.id}
                skin={m}
                palette={LIVE_SWATCH}
                title={m.title}
                line={[m.gallery?.cartographer ?? m.archive, m.year].filter(Boolean).join(' · ')}
                status={
                  details[m.id]?.state === 'pending'
                    ? 'Reading the archive’s catalogue…'
                    : `Allmaps · ${Math.round(m.bounds[2] - m.bounds[0])}° × ${Math.round(m.bounds[3] - m.bounds[1])}° footprint`
                }
                onClick={() => chooseMap(m)}
              />
            ))}
          </ul>
        )}
        <p className="px-1 font-serif text-[0.82rem] italic leading-snug text-muted" aria-live="polite">
          {finding
            ? 'Asking Allmaps for world maps over 0°, 0°…'
            : live.state === 'error'
              ? 'Couldn’t reach Allmaps just now. The built-in skins above still work offline.'
              : liveMaps.length === 0
                ? 'Allmaps lists no map over 0°, 0° wide enough to wrap the globe (at least 250° by 100°).'
                : liveShown.length === 0
                  ? 'No Allmaps world map from this century.'
                  : `${liveMaps.length} world ${liveMaps.length === 1 ? 'map' : 'maps'} from Allmaps${live.state === 'done' && live.stale ? ' (from an earlier visit: Allmaps couldn’t be reached)' : ''}.`}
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

        {catalogue.length > 0 && (
          <>
            <span className={heading}>Famous world maps · catalogue</span>
            <ul className="grid grid-cols-1 gap-1" aria-label="Catalogue of famous world maps">
              {catalogue.map((v) => {
                const skin = catalogueSkin(v)
                const on = skin ? current?.gallery?.id === v.id : chosen === v.id && !current && baseMap === 'antique'
                const status = skin
                  ? 'On Allmaps · ready to wrap'
                  : finding
                    ? 'Looking among Allmaps’ world maps…'
                    : `Not on Allmaps yet · drawn as ${builtinTitle(v.style).replace(/^\S+\s/, '')}`
                return (
                  <Card
                    key={v.id}
                    id={v.id}
                    n={v.n}
                    on={on}
                    busy={finding && !skin}
                    skin={skin}
                    palette={v.palette}
                    title={v.title}
                    line={`${v.cartographer} · ${v.year}`}
                    status={status}
                    onClick={() => chooseCatalogue(v)}
                  />
                )
              })}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}
