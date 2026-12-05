/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Optional OpenWeatherMap key: only used if Open-Meteo's live clouds cannot load. */
  readonly VITE_OWM_KEY?: string
  /** Optional OpenWaters AIS token: widens the live-ship window from 4° to 18°. */
  readonly VITE_OPENWATERS_TOKEN?: string
}
