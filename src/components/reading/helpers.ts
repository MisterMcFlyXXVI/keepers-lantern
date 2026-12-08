import { createContext, useEffect, useState } from 'react'
import { emblemSvg } from '../../lib/markerElements'
import { type Selection } from '../../state'
import {
  type ChartFootprint,
} from '../../utils/crossovers'

// The sky, weather and tide instruments load on first opening, off the main bundle.
// Code-split instrument panels (kept out of the main chunk); see hooks/useModule.
export const loadSky = () => import('../SkyInspector')
export const loadTide = () => import('../TideGaugeCard')
export const loadMyth = () => import('../MythReadingCard')

export interface Props {
  selection: Selection | null
  onSelect: (s: Selection) => void
  /** Opens a crossover: flies the globe in and opens the entry. */
  onCrossover: (s: Selection) => void
  charts: ChartFootprint[]
  onFlyToChart: (id: string) => void
  shipsOn: boolean
}

/* ------------------------------------------------------------ shared bits */

export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(t)
  }, [])
  return now
}

export type EmblemKind = Parameters<typeof emblemSvg>[0]

/** Where the open reading is: every header shows the civil time there. */
export const ReadingPlace = createContext<{ lat: number; lon: number } | null>(null)

/** Nautical miles to the sea horizon from a height in metres, with standard refraction (2.08 √h). */
export const horizonNm = (m: number) => 2.08 * Math.sqrt(m)
/** A watchkeeper's eye on a small ship's deck. */
export const EYE_M = 5

/** Scrolls the reading pane to the sky chart once it has drawn (as a tour stop does). */
export function scrollToSkyChart() {
  let tries = 0
  const go = () => {
    const el = document.querySelector('svg[aria-label^="Sky chart"]')
    let pane = el?.parentElement ?? null
    while (pane && !/(auto|scroll)/.test(getComputedStyle(pane).overflowY)) pane = pane.parentElement
    if (!el || !pane) {
      if (++tries < 20) window.setTimeout(go, 200)
      return
    }
    const top = el.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop
    pane.scrollTo({ top: Math.max(0, Math.round(top - 64)), behavior: 'smooth' })
  }
  window.setTimeout(go, 150)
}
