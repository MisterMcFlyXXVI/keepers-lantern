import { useEffect, type RefObject } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'

interface ModalOptions {
  /** Move focus into the dialog when it opens (default true). */
  initialFocus?: boolean
  /** Give focus back to what had it when the dialog closes (default true). */
  restoreFocus?: boolean
  /**
   * Make everything outside the dialog `inert` (default true): no clicks, no
   * focus, hidden from screen readers. Off for drawers that leave the map usable.
   */
  inertOutside?: boolean
}

const visible = (el: HTMLElement) => el.getClientRects().length > 0

/** Open modals, newest last: only the top one traps Tab. */
const stack: HTMLElement[] = []

/**
 * Turns an open element into a proper modal dialog for keyboard and screen
 * reader users: Tab and Shift+Tab cycle inside it, the page behind is made
 * inert, and focus returns where it was when it closes.
 */
export function useModal(ref: RefObject<HTMLElement | null>, active: boolean, opts: ModalOptions = {}) {
  const { initialFocus = true, restoreFocus = true, inertOutside = true } = opts
  useEffect(() => {
    const el = ref.current
    if (!active || !el) return
    const before = document.activeElement instanceof HTMLElement ? document.activeElement : null

    // Inert every sibling on the way up to <body>; siblings already inert (an outer dialog's) are left alone.
    const inerted: HTMLElement[] = []
    if (inertOutside) {
      for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
        const parent: HTMLElement | null = node.parentElement
        if (!parent) break
        for (const sib of Array.from(parent.children) as Element[]) {
          if (sib === node || !(sib instanceof HTMLElement) || sib.inert || sib.tagName === 'SCRIPT' || sib.tagName === 'STYLE') continue
          sib.inert = true
          inerted.push(sib)
        }
      }
    }

    if (initialFocus && !el.contains(document.activeElement)) {
      const first = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].find(visible)
      ;(first ?? el).focus({ preventScroll: true })
    }

    stack.push(el)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || e.defaultPrevented || stack[stack.length - 1] !== el) return
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(visible)
      if (!items.length) {
        e.preventDefault()
        el.focus()
        return
      }
      const first = items[0]
      const last = items[items.length - 1]
      const at = document.activeElement
      const outside = !el.contains(at)
      if (e.shiftKey && (at === first || outside)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && (at === last || outside)) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      stack.splice(stack.indexOf(el), 1)
      for (const s of inerted) s.inert = false
      if (restoreFocus && before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [ref, active, initialFocus, restoreFocus, inertOutside])
}
