import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PEEK_PX, SHEET_PAD_PX, sheetBase } from '../lib/sheetMetrics'
import { DEDICATION_EVENT } from './DedicationBar'
import { CloseIcon } from './icons'

export type SheetSnap = 'peek' | 'half' | 'full'
const ORDER: SheetSnap[] = ['peek', 'half', 'full']
/** A press that moves less than this is a tap, not a drag. */
const TAP_SLOP = 6

interface Props {
  snap: SheetSnap
  onSnapChange: (snap: SheetSnap) => void
  /** The sheet's title row. It sits in the drag zone with the grip and never scrolls. */
  header?: ReactNode
  /** Closes the sheet (the same as the desktop drawer's close): the ✕ button and Escape. */
  onClose: () => void
  children: ReactNode
}

/** Where the full sheet must stop: just under the top control bar, if there is one. */
function topLimit(): number {
  // The bar itself, not the header around it: search results drop down inside the header.
  const bar = document.querySelector('main > header .kl-glass')
  return bar ? bar.getBoundingClientRect().bottom + 8 : 0
}

function useViewport() {
  const read = () => ({ h: window.visualViewport?.height ?? window.innerHeight, base: sheetBase(), top: topLimit() })
  const [v, setV] = useState(read)
  useEffect(() => {
    const update = () => setV(read())
    // The control bar mounts alongside the sheet; measure again once it has laid out.
    const raf = requestAnimationFrame(update)
    window.addEventListener('resize', update)
    window.addEventListener(DEDICATION_EVENT, update)
    window.visualViewport?.addEventListener('resize', update)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', update)
      window.removeEventListener(DEDICATION_EVENT, update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])
  return v
}

/** Peek and half step to each other; full folds back to half. */
const tapTarget = (snap: SheetSnap): SheetSnap => (snap === 'peek' ? 'half' : snap === 'half' ? 'peek' : 'half')

/**
 * Mobile reading sheet with three snap points: a collapsed peek, half the
 * screen and a 90% reading view.
 *
 * The sheet stands on the bottom edge, over the dedication bar, with its text
 * kept clear of the home indicator, and is exactly as tall as what is showing: there is never an off-screen,
 * still-blurred part of it hovering over the map. Height, not a transform,
 * moves it.
 *
 * The grip and the title row (at least 56 px) are the drag zone. Drag them up
 * or down, or tap them: a tap steps between peek and half. In peek the whole
 * strip drags and nothing inside it scrolls.
 */
export function BottomSheet({ snap, onSnapChange, header, onClose, children }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const sheetRef = useRef<HTMLElement>(null)
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])
  // Focus the sheet's close button when it opens, hand focus back to what opened it when it
  // closes, and let Escape close it.
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    closeRef.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return
      // Leave Escape to whatever else has focus (search, a menu, a gallery).
      const t = e.target as Node | null
      if (t && t !== document.body && !sheetRef.current?.contains(t)) return
      e.preventDefault()
      onCloseRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  const { h: vh, base, top } = useViewport()
  // Content heights; the sheet adds `base` (padding and home-indicator inset) below them.
  // Full is 90% of the screen, but never so tall that the grip slides under the top bar.
  const visible: Record<SheetSnap, number> = {
    peek: PEEK_PX,
    half: Math.round(vh * 0.5),
    full: Math.round(Math.min(vh * 0.9, vh - top) - base),
  }

  const [dragH, setDragH] = useState<number | null>(null)
  const drag = useRef<{ id: number; startY: number; startH: number; lastY: number; lastT: number; v: number; moved: boolean; el: HTMLElement } | null>(null)

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { id: e.pointerId, startY: e.clientY, startH: visible[snap], lastY: e.clientY, lastT: e.timeStamp, v: 0, moved: false, el: e.currentTarget }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    const dy = e.clientY - d.startY
    if (!d.moved) {
      if (Math.abs(dy) < TAP_SLOP) return
      // Only now take the pointer, so a plain tap still reaches the buttons in the zone.
      d.moved = true
      try {
        d.el.setPointerCapture(e.pointerId)
      } catch {
        /* the pointer may already be gone */
      }
    }
    const dt = Math.max(1, e.timeStamp - d.lastT)
    d.v = (e.clientY - d.lastY) / dt
    d.lastY = e.clientY
    d.lastT = e.timeStamp
    const min = visible.peek
    const max = visible.full
    let h = d.startH - dy
    if (h < min) h = min - Math.sqrt(min - h) * 2
    if (h > max) h = max + Math.sqrt(h - max) * 2
    setDragH(h)
  }

  const settle = (h: number, velocity: number) => {
    let idx = ORDER.reduce((best, s, i) => (Math.abs(visible[s] - h) < Math.abs(visible[ORDER[best]] - h) ? i : best), 0)
    // A short quick flick, which would otherwise fall back to where it began,
    // moves one snap in its direction. A long drag lands where it was let go.
    const from = ORDER.indexOf(snap)
    if (idx === from && velocity < -0.5) idx = Math.min(ORDER.length - 1, from + 1)
    else if (idx === from && velocity > 0.5) idx = Math.max(0, from - 1)
    onSnapChange(ORDER[idx])
  }

  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d || e.pointerId !== d.id) return
    drag.current = null
    if (d.moved && dragH !== null) settle(dragH, d.v)
    else if (!d.moved && e.type === 'pointerup' && !(e.target as HTMLElement).closest('button, a, input, select, textarea, [role="switch"]')) {
      onSnapChange(tapTarget(snap))
    }
    setDragH(null)
  }

  const dragHandlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp }
  const h = dragH ?? visible[snap]
  // Publish the sheet's height so floating controls (the compass rose) can sit just above it.
  useEffect(() => {
    const root = document.documentElement.style
    root.setProperty('--kl-sheet-h', `${Math.round(h)}px`)
    // Everything the sheet covers from the bottom edge up, for whatever floats above it.
    root.setProperty('--kl-bottom-h', `calc(${Math.round(h)}px + ${SHEET_PAD_PX}px + env(safe-area-inset-bottom, 0px))`)
    root.setProperty('--kl-sheet-drag', dragH === null ? '0' : '1')
  }, [h, dragH])
  useEffect(
    () => () => {
      document.documentElement.style.removeProperty('--kl-sheet-h')
      document.documentElement.style.removeProperty('--kl-bottom-h')
      document.documentElement.style.removeProperty('--kl-sheet-drag')
    },
    [],
  )
  const peek = snap === 'peek' && dragH === null

  return (
    <section
      ref={sheetRef}
      role="dialog"
      aria-modal="true"
      aria-label="Reading sheet"
      data-snap={snap}
      className="kl-glass fixed inset-x-0 z-20 flex flex-col overflow-hidden rounded-t-[22px] border-b-0"
      style={{
        // On the bottom edge, over the dedication bar (z-10), so the bar never cuts across the text.
        bottom: 0,
        height: `calc(${Math.round(h)}px + ${SHEET_PAD_PX}px + env(safe-area-inset-bottom, 0px))`,
        paddingBottom: `calc(${SHEET_PAD_PX}px + env(safe-area-inset-bottom, 0px))`,
        transition: dragH === null ? 'height 380ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <div {...dragHandlers} data-sheet-drag className="flex min-h-[56px] shrink-0 touch-none select-none flex-col">
        <div
          role="button"
          tabIndex={0}
          aria-label={`Reading sheet, ${snap === 'peek' ? 'collapsed' : snap === 'half' ? 'half open' : 'fully open'}. Tap to resize.`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSnapChange(tapTarget(snap))
            }
          }}
          className="kl-focus flex h-6 shrink-0 cursor-grab items-center justify-center pt-1.5 active:cursor-grabbing"
        >
          <span className="h-1.5 w-11 rounded-full bg-[#C9A25E]/80" />
        </div>
        <div className="flex items-center gap-1 px-3 pb-1">
          <div className="min-w-0 flex-1">{header}</div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close the reading sheet"
            title="Close"
            className="kl-touch kl-focus kl-focus-tight inline-flex shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>
      </div>
      <div
        {...(peek ? dragHandlers : {})}
        className={`min-h-0 flex-1 px-5 ${peek ? 'touch-none overflow-hidden' : 'overflow-y-auto overscroll-y-contain'}`}
      >
        {children}
      </div>
    </section>
  )
}
