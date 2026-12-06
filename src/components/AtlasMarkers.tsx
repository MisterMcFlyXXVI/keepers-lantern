import { BEACON_COLOR, GLYPH_LABEL, LIGHTHOUSE_PIN, glyphSvg, type GlyphKind } from '../lib/markerGlyphs'

/**
 * The engraved atlas glyphs as React elements: the same 24×24 artwork the globe
 * pins use, for the layer panel and the chart key.
 */
export function MarkerGlyph({ kind, size = 18 }: { kind: GlyphKind | 'lighthouse'; size?: number }) {
  const svg = kind === 'lighthouse' ? LIGHTHOUSE_PIN.replace('class="kl-pin-svg ', 'class="') : glyphSvg(kind, 'kl-glyph-icon')
  return (
    <span
      className="kl-marker-glyph"
      data-glyph={kind}
      aria-hidden="true"
      style={{ width: kind === 'lighthouse' ? size * 0.78 : size, height: size }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

const KEY: (GlyphKind | 'lighthouse')[] = ['lighthouse', 'wreck', 'battle', 'strait', 'island', 'observatory', 'cable', 'museum', 'mystery', 'myth']

/**
 * The chart key: each category's engraved glyph (region and local zoom) beside
 * the coloured beacon it becomes at world zoom.
 */
export function AtlasKey() {
  return (
    <details className="kl-atlas-key mt-2 rounded-lg border border-[var(--kl-border)] px-2.5 py-1.5" data-atlas-key>
      <summary className="cursor-pointer select-none text-[11px] uppercase tracking-[0.14em] text-[var(--kl-muted)]">Chart Key</summary>
      <ul className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5 pb-1">
        {KEY.map((k) => (
          <li key={k} className="flex items-center gap-2 text-[12px] text-[var(--kl-text)]">
            <MarkerGlyph kind={k} size={20} />
            <span
              className="inline-block h-2 w-2 shrink-0 rounded-full"
              style={{ background: BEACON_COLOR[k], boxShadow: `0 0 6px ${BEACON_COLOR[k]}` }}
              title="World-zoom beacon"
            />
            <span className="truncate">{k === 'lighthouse' ? 'Lighthouse' : GLYPH_LABEL[k]}</span>
          </li>
        ))}
        <li className="col-span-2 flex items-center gap-2 text-[11px] text-[var(--kl-muted)]">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: BEACON_COLOR.pirateWreck }} />
          Pirate wreck · lantern rays show each light’s charted colour
        </li>
      </ul>
    </details>
  )
}
