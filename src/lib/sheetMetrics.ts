/** Height of the collapsed (peek) reading sheet's content on phones. */
export const PEEK_PX = 116
/** Padding under the sheet's text, above the home-indicator inset. */
export const SHEET_PAD_PX = 16

/** The home-indicator inset, read from CSS (JavaScript has no direct access to env()). */
export function safeAreaBottom(): number {
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;left:0;bottom:0;width:0;visibility:hidden;height:env(safe-area-inset-bottom,0px)'
  document.body.appendChild(probe)
  const h = probe.getBoundingClientRect().height
  probe.remove()
  return h
}

/**
 * What the sheet adds under its content: it stands on the bottom edge, over the
 * dedication bar, with 16 px of padding plus the home-indicator inset.
 */
export function sheetBase(): number {
  return SHEET_PAD_PX + safeAreaBottom()
}
