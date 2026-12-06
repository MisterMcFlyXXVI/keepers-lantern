import { memoryStore } from './persisted'

/** Chromium's install event (not yet in the DOM typings). */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type InstallPlatform = 'ios-safari' | 'ios-other' | 'android' | 'other'

export const INSTALL_DISMISSED_KEY = 'kl_install_dismissed_v1'

/** Running from the Home Screen already (Android and iOS each have their own signal). */
export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(display-mode: standalone)').matches || (window.navigator as { standalone?: boolean }).standalone === true
}

const ua = () => (typeof navigator === 'undefined' ? '' : navigator.userAgent)

/** iPadOS 13+ reports a Mac; a Mac with a multi-touch screen is an iPad. */
const isIOS = () => /iPhone|iPad|iPod/.test(ua()) || (/Macintosh/.test(ua()) && navigator.maxTouchPoints > 1)

/** A phone or tablet: a touch viewport under 1024 px, or a mobile user agent. */
export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(max-width: 1023.98px) and (pointer: coarse)').matches || isIOS() || /Android|Mobi/i.test(ua())
}

export function detectPlatform(): InstallPlatform {
  const u = ua()
  if (isIOS()) {
    // Chrome, Firefox, Edge, Opera, the Google app and in-app webviews (no "Safari/" token) are not Safari.
    const other = /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|YaBrowser|DuckDuckGo|FBAN|FBAV|Instagram|Line\/|LinkedInApp|Twitter/i.test(u) || !/Safari\//.test(u)
    return other ? 'ios-other' : 'ios-safari'
  }
  if (/Android/i.test(u)) return 'android'
  return 'other'
}

/** The deferred native install prompt, once Chromium offers one. */
export const installPrompt = memoryStore<BeforeInstallPromptEvent | null>(null)
/** The step-by-step guide modal. */
export const installGuideOpen = memoryStore(false)
/** Set once the app is installed during this visit. */
export const installedNow = memoryStore(false)

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Hold the native sheet for our own button instead of Chrome's mini-infobar.
    e.preventDefault()
    installPrompt.set(e as BeforeInstallPromptEvent)
  })
  window.addEventListener('appinstalled', () => {
    installPrompt.set(null)
    installedNow.set(true)
  })
}

/** Shows the native install sheet; true if the visitor accepted. */
export async function promptInstall(): Promise<boolean> {
  const e = installPrompt.get()
  if (!e) return false
  installPrompt.set(null) // each event can be prompted only once
  await e.prompt()
  const choice = await e.userChoice.catch(() => ({ outcome: 'dismissed' as const }))
  return choice.outcome === 'accepted'
}

export function installBannerDismissed(): boolean {
  try {
    return localStorage.getItem(INSTALL_DISMISSED_KEY) !== null
  } catch {
    return false
  }
}

export function dismissInstallBanner() {
  try {
    localStorage.setItem(INSTALL_DISMISSED_KEY, String(Date.now()))
  } catch {
    // Private mode: the banner may return next visit.
  }
}
