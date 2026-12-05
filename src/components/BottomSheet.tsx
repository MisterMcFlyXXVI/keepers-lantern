import { useEffect, useRef, useState, type ReactNode } from 'react'

export type SheetSnap = 'peek' | 'half' | 'full'
const ORDER: SheetSnap[] = ['peek', 'half', 'full']
const PEEK_PX = 116

interface Props {
  snap: SheetSnap
  onSnapChange: (snap: SheetSnap) => void
  children: ReactNode
}

function useViewportHeight() {
  const [h, setH] = useState(() => window.visualViewport?.height ?? window.innerHeight)
  useEffect(() => {
    const update = () => setH(window.visualViewport?.height ?? window.innerHeight)
    window.addEventListener('resize', update)
    window.visualViewport?.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      window.visualViewport?.removeEventListener('resize', update)
    }
  }, [])
  return h
}

/**
 * Mobile reading sheet. Three snap points: a collapsed peek, half screen and a
 * 90% full reading view. Drag the grip (or tap it) to move between them.
 */
export function BottomSheet({ snap, onSnapChange, children }: Props) {
  const vh = useViewportHeight()
  const sheetH = Math.round(vh * 0.9)
  const visible: Record<SheetSnap, number> = {
    peek: PEEK_PX,
    half: Math.round(vh * 0.5),
    full: sheetH,
  }
  const restingY = sheetH - visible[snap]

  const [dragY, setDragY] = useState<number | null>(null)
  const drag = useRef<{ startY: number; startOffset: number; lastY: number; lastT: number; v: number; moved: boolean } | null>(null)

  const onPointerDown = (e: React.PointerEvent) => {
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    drag.current = { startY: e.clientY, startOffset: restingY, lastY: e.clientY, lastT: e.timeStamp, v: 0, moved: false }
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dy = e.clientY - d.startY
    if (Math.abs(dy) > 4) d.moved = true
    const dt = Math.max(1, e.timeStamp - d.lastT)
    d.v = (e.clientY - d.lastY) / dt
    d.lastY = e.clientY
    d.lastT = e.timeStamp
    const min = 0
    const max = sheetH - PEEK_PX
    let y = d.startOffset + dy
    if (y < min) y = min - Math.sqrt(min - y) * 2
    if (y > max) y = max + Math.sqrt(y - max) * 2
    setDragY(y)
  }

  const settle = (y: number, velocity: number) => {
    const current = sheetH - y
    let idx = ORDER.reduce(
      (best, s, i) => (Math.abs(visible[s] - current) < Math.abs(visible[ORDER[best]] - current) ? i : best),
      0,
    )
    // A quick flick moves one snap in the flick's direction.
    if (velocity < -0.5) idx = Math.min(ORDER.length - 1, ORDER.indexOf(snap) + 1)
    else if (velocity > 0.5) idx = Math.max(0, ORDER.indexOf(snap) - 1)
    onSnapChange(ORDER[idx])
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    if (!d.moved) {
      // Tap on the grip: step up, or fold back down from full.
      onSnapChange(snap === 'full' ? 'peek' : ORDER[ORDER.indexOf(snap) + 1])
    } else if (dragY !== null) {
      settle(dragY, d.v)
    }
    setDragY(null)
  }

  const y = dragY ?? restingY

  return (
    <section
      aria-label="Reading sheet"
      className="kl-glass absolute inset-x-0 bottom-0 z-20 flex flex-col rounded-t-[22px] border-b-0"
      style={{
        height: sheetH,
        transform: `translate3d(0, ${y}px, 0)`,
        transition: dragY === null ? 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
        paddingLeft: 'env(safe-area-inset-left)',
        paddingRight: 'env(safe-area-inset-right)',
      }}
    >
      <div
        role="button"
        tabIndex={0}
        aria-label={`Reading sheet, ${snap === 'peek' ? 'collapsed' : snap === 'half' ? 'half open' : 'fully open'}. Tap to resize.`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onSnapChange(snap === 'full' ? 'peek' : ORDER[ORDER.indexOf(snap) + 1])
          }
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="kl-focus flex min-h-[44px] shrink-0 cursor-grab touch-none select-none flex-col items-center justify-center pt-2 pb-1 active:cursor-grabbing"
      >
        <span className="h-1.5 w-11 rounded-full bg-line" />
      </div>
      <div
        className={`kl-safe-bottom-pad flex-1 overscroll-contain px-5 ${snap === 'peek' ? 'overflow-hidden' : 'overflow-y-auto'}`}
      >
        {children}
      </div>
    </section>
  )
}
