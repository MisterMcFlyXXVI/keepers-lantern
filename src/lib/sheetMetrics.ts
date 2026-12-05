/** Height of the collapsed (peek) reading sheet on phones, above the home indicator. */
export const PEEK_PX = 116

/** The home-indicator inset in px, read from CSS (JavaScript has no direct access to env()). */
export function bottomInset(): number {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;left:0;bottom:0;width:0;visibility:hidden;height:env(safe-area-inset-bottom,0px)'
  document.body.appendChild(probe)
  const h = probe.getBoundingClientRect().height
  probe.remove()
  return h
}
