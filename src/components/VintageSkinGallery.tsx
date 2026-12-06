import { useMemo, useState } from 'react'
import { SKIN_ERAS, VINTAGE_SKINS, type SkinEra, type VintageSkin } from '../data/vintageGlobeSkins'
import type { BaseMapId } from '../lib/basemaps'
import { useStore } from '../lib/persisted'
import { antiqueTint, cachedSkin, gallerySkinId, resolveSkin, skinResolution, type UnavailableReason } from '../lib/vintageSkins'
import type { WorldSkin } from '../lib/worldSkins'

type EraFilter = 'all' | SkinEra

interface Props {
  baseMap: BaseMapId
  setBaseMap: (b: BaseMapId) => void
  current: WorldSkin | null
  onWrapSkin: (s: WorldSkin | null) => void
  /** CSS background of the built-in globe's swatch. */
  antiqueSwatch: string
}

/** Why a card could not wrap the globe, in plain words. */
const UNAVAILABLE_TEXT: Record<UnavailableReason, string> = {
  unreachable: 'Couldn’t reach Allmaps',
  'no-match': 'No world map found on Allmaps',
  tiles: 'Found on Allmaps, but its tiles wouldn’t load',
}

const swatchFor = (v: VintageSkin) =>
  `repeating-linear-gradient(45deg, transparent 0 7px, color-mix(in srgb, ${v.palette.ink} 30%, transparent) 7px 8px), radial-gradient(circle at 35% 35%, ${v.palette.sea}, ${v.palette.land} 60%, color-mix(in srgb, ${v.palette.land} 70%, ${v.palette.ink}))`

/** A small round preview: the chart's own world tile once known, else its era's engraved palette. */
function Thumb({ v, skin, swatch }: { v: VintageSkin; skin: WorldSkin | null; swatch: string }) {
  const [broken, setBroken] = useState(false)
  const src = skin && !broken ? skin.tiles.replace('{z}/{x}/{y}', '0/0/0') : null
  return (
    <span
      aria-hidden="true"
      className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-1 ring-black/30 shadow-[inset_-4px_-5px_8px_rgba(0,0,0,0.35),0_1px_3px_rgba(0,0,0,0.4)]"
      style={{ background: swatch }}
    >
      {src && <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" onError={() => setBroken(true)} />}
      <span className="absolute bottom-0 right-0 rounded-tl bg-black/55 px-0.5 font-mono text-[0.5rem] leading-tight text-white">{v.n}</span>
    </span>
  )
}

/**
 * The Vintage Globe Gallery: the built-in engraved globe and the Allmaps world
 * maps, filtered by century. Choosing an Allmaps card finds its map (once, then
 * cached) and wraps the globe in it. If Allmaps has no match or cannot be
 * reached, the engraved globe is shown in that era's palette instead.
 */
export function VintageSkinGallery({ baseMap, setBaseMap, current, onWrapSkin, antiqueSwatch }: Props) {
  const [era, setEra] = useState<EraFilter>('all')
  const resolution = useStore(skinResolution)
  const chosen = useStore(gallerySkinId)
  const tint = useStore(antiqueTint)
  const counts = useMemo(() => {
    const c: Record<EraFilter, number> = { all: VINTAGE_SKINS.length, '1500s': 0, '1600s': 0, '1700s': 0, '1800s': 0 }
    for (const v of VINTAGE_SKINS) c[v.era]++
    return c
  }, [])
  const shown = era === 'all' ? VINTAGE_SKINS : VINTAGE_SKINS.filter((v) => v.era === era)

  const choose = async (v: VintageSkin) => {
    if (v.source === 'builtin') {
      const active = baseMap === 'antique' && !current && !tint
      gallerySkinId.set(active ? null : v.id)
      onWrapSkin(null)
      antiqueTint.set(null)
      setBaseMap(active ? 'satellite' : 'antique')
      return
    }
    if (current?.gallery?.id === v.id) {
      // Unwrap: back to the plain engraved globe.
      gallerySkinId.set(null)
      onWrapSkin(null)
      return
    }
    gallerySkinId.set(v.id)
    const skin = await resolveSkin(v)
    if (gallerySkinId.get() !== v.id) return
    if (skin) onWrapSkin(skin)
    else {
      // No Allmaps map to hand: the engraved globe stands in, in this era's palette.
      onWrapSkin(null)
      setBaseMap('antique')
      antiqueTint.set(v.palette)
    }
  }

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
      <ul className="grid max-h-[380px] grid-cols-1 gap-1 overflow-y-auto overscroll-contain pr-0.5" aria-label="Vintage Globe Skins">
        {shown.map((v) => {
          const st = resolution[v.id]
          const skin = st?.state === 'ready' ? st.skin : v.source === 'allmaps' ? cachedSkin(v) : null
          const wrapped = v.source === 'builtin' ? baseMap === 'antique' && !current && (chosen === null || chosen === v.id) && !tint : current?.gallery?.id === v.id
          const standIn = v.source === 'allmaps' && chosen === v.id && !current && baseMap === 'antique' && tint === v.palette
          const on = wrapped || standIn
          const status =
            v.source === 'builtin'
              ? 'Instant · works offline'
              : st?.state === 'resolving'
                ? 'Finding it on Allmaps…'
                : st?.state === 'unavailable'
                  ? `${UNAVAILABLE_TEXT[st.reason]}${standIn ? ' · engraved stand-in shown' : ''}`
                  : skin
                    ? 'Allmaps · ready'
                    : 'Allmaps · found on first use'
          return (
            <li key={v.id}>
              <button
                type="button"
                aria-pressed={on}
                aria-busy={st?.state === 'resolving'}
                data-skin-card={v.id}
                onClick={() => void choose(v)}
                className={`kl-touch kl-focus flex w-full items-center gap-2.5 rounded-xl border p-1.5 text-left transition-all active:scale-[0.98] ${
                  on ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--kl-accent)]' : 'border-hairline hover:border-line hover:bg-accent-soft'
                }`}
              >
                <Thumb v={v} skin={skin} swatch={v.source === 'builtin' ? antiqueSwatch : swatchFor(v)} />
                <span className="flex min-w-0 flex-col">
                  <span className={`line-clamp-2 font-serif text-[0.88rem] leading-tight ${on ? 'text-accent' : 'text-ink'}`}>{v.title}</span>
                  <span className="truncate font-mono text-[0.56rem] uppercase tracking-[0.08em] text-muted">
                    {v.cartographer}
                    {v.source === 'allmaps' ? ` · ${v.year}` : ''}
                  </span>
                  <span className="truncate font-mono text-[0.52rem] uppercase tracking-[0.08em] text-faint">{status}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
