/// <reference types="vite/client" />

interface ImportMetaEnv {
  // The OpenWeatherMap key and OpenWaters token are server-only now (OWM_KEY and
  // OPENWATERS_TOKEN, read by api/relay.ts), so they never reach the app's bundle.
  /** Optional Supabase project URL for Device Sync (https://<project>.supabase.co). */
  readonly VITE_SUPABASE_URL?: string
  /** Optional Supabase anon (public) key for Device Sync. */
  readonly VITE_SUPABASE_ANON_KEY?: string
}

/** The app's version from package.json, set by vite.config.ts (shown on the What's New card). */
declare const __APP_VERSION__: string
