import { useLayoutEffect, useRef, type ReactNode } from 'react'
import { selectionKey, type Selection } from '../state'

/**
 * Moving from one place to another fades the new reading in, rather than
 * jumping. The content is not remounted, so nothing it has loaded is lost.
 * With reduced motion turned on, the reading simply changes.
 */
export function ReadingFade({ selection, children }: { selection: Selection | null; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const key = selectionKey(selection)
  const last = useRef(key)
  useLayoutEffect(() => {
    if (last.current === key) return
    last.current = key
    const el = ref.current
    if (!el || !el.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    el.animate(
      [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    )
  }, [key])
  return <div ref={ref}>{children}</div>
}
