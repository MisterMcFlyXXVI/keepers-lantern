import type { PaddingOptions } from 'maplibre-gl'
import type { SheetSnap } from '../components/BottomSheet'
import { bottomInset, PEEK_PX } from './sheetMetrics'

/** The desktop Reading Drawer: 440 px wide, 12 px from the right edge. */
const DRAWER_PX = 440 + 12

export const NO_PADDING: PaddingOptions = { top: 0, bottom: 0, left: 0, right: 0 }

/**
 * Camera padding that keeps a selected place in the part of the globe the
 * reading panel does not cover.
 *
 * - Phones: the bottom sheet covers the bottom of the screen, by its snap point
 *   (peek about 116 px, half about 52% of the screen, full about 72%), and the
 *   control bar the top.
 * - Desktops: the drawer covers the right-hand 452 px.
 * - Panel closed: no padding, so the globe centres on the whole screen.
 */
export function cameraPadding(desktop: boolean, panelOpen: boolean, snap: SheetSnap): PaddingOptions {
  if (!panelOpen) return NO_PADDING
  const w = window.innerWidth
  const h = window.visualViewport?.height ?? window.innerHeight
  if (desktop) {
    const right = Math.min(DRAWER_PX + 24, Math.max(0, w - 320))
    return { top: 72, bottom: 24, left: 24, right }
  }
  const bar = document.querySelector('main > header .kl-glass')?.getBoundingClientRect().bottom ?? 0
  const top = Math.max(64, Math.round(bar))
  const inset = bottomInset()
  const sheet = snap === 'peek' ? PEEK_PX + inset : snap === 'half' ? Math.max(h * 0.52, h * 0.5 + inset) : h * 0.72
  // Leave at least 120 px of globe between the bar and the sheet.
  const bottom = Math.round(Math.max(0, Math.min(sheet, h - top - 120)))
  return { top, bottom, left: 16, right: 16 }
}

/** True if a screen point lies outside the padded, unobstructed part of the map. */
export function hiddenByPanel(pt: { x: number; y: number }, pad: PaddingOptions, w: number, h: number, margin = 24): boolean {
  const { top = 0, bottom = 0, left = 0, right = 0 } = pad
  return pt.x < left + margin || pt.x > w - right - margin || pt.y < top + margin || pt.y > h - bottom - margin
}
