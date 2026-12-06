import { fetchWithTimeout } from '../lib/net'
import { memoryStore, persistedRegistry } from '../lib/persisted'
import { changedAt, treasures, treasureTombstones, type TreasureChest, type Tombstones } from '../lib/treasures'
import { visited, type VisitedLog } from '../lib/visited'

/**
 * Device Sync: Saved Treasures, their notes, Explored stamps and settings,
 * carried between this reader's devices by a short Sync Code, with no login.
 *
 * Everything still lives in localStorage first and works offline; the Sync Code
 * only names a shared vault, one row of the Supabase table `atlas_vaults`
 * (see supabase/atlas_vaults.sql), read and written with plain REST calls.
 * Without VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY the card says sync is off
 * and nothing is sent anywhere; the JSON export and import still work.
 *
 * Merging never lets an older copy win: a treasure is kept by key at its newest
 * change (`updatedAt`, else `savedAt`), a deletion wins only if it is newer than
 * the treasure, Explored stamps keep the earliest date, and each setting keeps
 * the value changed most recently.
 */

const URL_BASE = (import.meta.env.VITE_SUPABASE_URL ?? '').replace(/\/+$/, '')
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''
export const syncConfigured = !!URL_BASE && !!ANON_KEY

const CODE_KEY = 'kl_sync_code_v1'
const META_KEY = 'kl_sync_meta_v1'
const DEBOUNCE_MS = 1500
/** Deletions older than this are forgotten: every device has long since seen them. */
const TOMBSTONE_TTL_MS = 120 * 24 * 60 * 60_000

/** Settings that travel with the vault: localStorage keys. */
const PREF_KEYS = [
  'kl.theme',
  'kl.basemap',
  'kl_vintage_vector_skin_v1',
  'kl_night_lights_enabled_v1',
  'kl_night_lights_opacity_v1',
  'kl.timeZones',
  'kl.currents',
  'kl.moonArc',
  'kl.nightSky',
  'kl.clock',
  'kl.reader',
  'kl.mythTradition',
  'kl_allmaps_in_view_v1',
  'kl.aisFeed',
]
/** Settings App.tsx keeps as plain strings (not JSON), read once at start. */
const RAW_PREF_KEYS = new Set(['kl.theme', 'kl.basemap'])
/** Fired on window after a pulled setting is written, so plain-string settings re-read it. */
export const PREF_APPLIED_EVENT = 'kl:pref-applied'
/** Fired on window by App.tsx when the reader changes a plain-string setting. */
export const PREF_CHANGED_EVENT = 'kl:pref-changed'

interface Pref {
  /** The localStorage string. */
  value: string
  /** When it was last changed on any device (ms); 0 if never changed since sync began. */
  at: number
}

export interface Vault {
  v: 1
  treasures: TreasureChest
  deleted: Tombstones
  visited: VisitedLog
  prefs: Record<string, Pref>
}

export type SyncStatus =
  | { state: 'disabled' }
  | { state: 'syncing' }
  | { state: 'synced'; at: number }
  | { state: 'offline' }
  | { state: 'error'; message: string }

export const syncStatus = memoryStore<SyncStatus>(syncConfigured ? { state: 'syncing' } : { state: 'disabled' })

/* ------------------------------------------------------------ the code */

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function newCode(): string {
  const bytes = new Uint8Array(4)
  crypto.getRandomValues(bytes)
  return `LANTERN-${[...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join('')}`
}

/** A typed code, cleaned: upper case, trimmed, spaces to hyphens. Null if it cannot be a code. */
export function normaliseCode(input: string): string | null {
  const c = input.trim().toUpperCase().replace(/\s+/g, '-')
  return /^[A-Z0-9][A-Z0-9-]{3,39}$/.test(c) ? c : null
}

function readCode(): string {
  try {
    const c = localStorage.getItem(CODE_KEY)
    if (c && normaliseCode(c) === c) return c
    const fresh = newCode()
    localStorage.setItem(CODE_KEY, fresh)
    return fresh
  } catch {
    return newCode()
  }
}

/** This device's Sync Code, made on first visit. */
export const syncCode = memoryStore<string>(readCode())

/* ------------------------------------------------------------ settings timestamps */

function readMeta(): { prefsAt: Record<string, number> } {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(META_KEY) ?? '{}')
    const p = v && typeof v === 'object' ? (v as { prefsAt?: unknown }).prefsAt : undefined
    return { prefsAt: p && typeof p === 'object' ? (p as Record<string, number>) : {} }
  } catch {
    return { prefsAt: {} }
  }
}

function stampPref(key: string, at = Date.now()) {
  try {
    const m = readMeta()
    m.prefsAt[key] = at
    localStorage.setItem(META_KEY, JSON.stringify(m))
  } catch {
    // Storage blocked: the setting still syncs, just without its time.
  }
}

/* ------------------------------------------------------------ local state ⇄ vault */

function localVault(): Vault {
  const prefsAt = readMeta().prefsAt
  const prefs: Record<string, Pref> = {}
  for (const k of PREF_KEYS) {
    const value = localStorage.getItem(k)
    if (value !== null) prefs[k] = { value, at: prefsAt[k] ?? 0 }
  }
  return { v: 1, treasures: treasures.get(), deleted: treasureTombstones.get(), visited: visited.get(), prefs }
}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/** A vault read from the server, with anything malformed dropped. */
function asVault(v: unknown): Vault {
  const o = isObj(v) ? v : {}
  const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x)
  const treasuresIn: TreasureChest = {}
  if (isObj(o.treasures))
    for (const [k, t] of Object.entries(o.treasures)) if (isObj(t) && typeof t.key === 'string' && num(t.savedAt)) treasuresIn[k] = t as unknown as TreasureChest[string]
  const deleted: Tombstones = {}
  if (isObj(o.deleted)) for (const [k, t] of Object.entries(o.deleted)) if (num(t)) deleted[k] = t as number
  const log: VisitedLog = {}
  if (isObj(o.visited)) for (const [k, t] of Object.entries(o.visited)) if (num(t)) log[k] = t as number
  const prefs: Record<string, Pref> = {}
  if (isObj(o.prefs))
    for (const [k, p] of Object.entries(o.prefs)) if (PREF_KEYS.includes(k) && isObj(p) && typeof p.value === 'string' && num(p.at)) prefs[k] = { value: p.value, at: p.at as number }
  return { v: 1, treasures: treasuresIn, deleted, visited: log, prefs }
}

/** Two vaults made one: newest change wins for each treasure and setting; earliest date for each stamp. */
export function mergeVaults(a: Vault, b: Vault): Vault {
  const cutoff = Date.now() - TOMBSTONE_TTL_MS
  const deleted: Tombstones = {}
  for (const src of [a.deleted, b.deleted])
    for (const [k, t] of Object.entries(src)) if (t > cutoff && t > (deleted[k] ?? 0)) deleted[k] = t
  const out: TreasureChest = {}
  for (const src of [a.treasures, b.treasures])
    for (const [k, t] of Object.entries(src)) {
      const have = out[k]
      if (!have || changedAt(t) > changedAt(have)) out[k] = t
    }
  for (const [k, t] of Object.entries(out)) {
    if ((deleted[k] ?? 0) > changedAt(t)) delete out[k]
    else delete deleted[k]
  }
  const log: VisitedLog = { ...a.visited }
  for (const [k, t] of Object.entries(b.visited)) log[k] = k in log ? Math.min(log[k], t) : t
  const prefs: Record<string, Pref> = { ...a.prefs }
  for (const [k, p] of Object.entries(b.prefs)) if (!prefs[k] || p.at > prefs[k].at) prefs[k] = p
  return { v: 1, treasures: out, deleted, visited: log, prefs }
}

const same = (x: unknown, y: unknown) => JSON.stringify(x) === JSON.stringify(y)

/** While a pulled vault is being written into this browser, its changes do not schedule a push. */
let applying = false

function applyVault(v: Vault) {
  applying = true
  try {
    if (!same(v.treasures, treasures.get())) treasures.set(v.treasures)
    if (!same(v.deleted, treasureTombstones.get())) treasureTombstones.set(v.deleted)
    if (!same(v.visited, visited.get())) visited.set(v.visited)
    const prefsAt = readMeta().prefsAt
    const applied: string[] = []
    for (const [k, p] of Object.entries(v.prefs)) {
      if (localStorage.getItem(k) === p.value) {
        if ((prefsAt[k] ?? 0) !== p.at) stampPref(k, p.at)
        continue
      }
      if (p.at < (prefsAt[k] ?? 0)) continue
      const store = persistedRegistry.get(k)
      if (store && !RAW_PREF_KEYS.has(k)) {
        try {
          if (!store.apply(JSON.parse(p.value))) continue
        } catch {
          continue
        }
      } else localStorage.setItem(k, p.value)
      stampPref(k, p.at)
      applied.push(k)
    }
    if (applied.length) window.dispatchEvent(new CustomEvent(PREF_APPLIED_EVENT, { detail: applied }))
  } finally {
    applying = false
  }
}

/* ------------------------------------------------------------ Supabase REST */

const headers = (code: string): Record<string, string> => ({
  apikey: ANON_KEY,
  Authorization: `Bearer ${ANON_KEY}`,
  'Content-Type': 'application/json',
  // The table's row-level policy lets a request see and write only the row with this code.
  'x-sync-code': code,
})

async function fetchRemote(code: string): Promise<Vault | null> {
  const r = await fetchWithTimeout(`${URL_BASE}/rest/v1/atlas_vaults?sync_code=eq.${encodeURIComponent(code)}&select=data`, {
    timeout: 15_000,
    headers: headers(code),
  })
  if (!r.ok) throw new Error(`Sync server answered ${r.status}`)
  const rows: unknown = await r.json()
  return Array.isArray(rows) && rows.length && isObj(rows[0]) ? asVault(rows[0].data) : null
}

async function storeRemote(code: string, v: Vault) {
  const r = await fetchWithTimeout(`${URL_BASE}/rest/v1/atlas_vaults?on_conflict=sync_code`, {
    timeout: 15_000,
    method: 'POST',
    headers: { ...headers(code), Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ sync_code: code, data: v, updated_at: new Date().toISOString() }]),
  })
  if (!r.ok) throw new Error(`Sync server answered ${r.status}`)
}

/* ------------------------------------------------------------ the sync loop */

let running: Promise<void> | null = null
let again = false

/**
 * Pull, merge, write back: reads the vault, merges it with this browser
 * (newest wins), applies the result here, and stores it if the server's copy
 * lacked anything. A push is the same round trip, so a newer treasure saved on
 * another device in the meantime is never overwritten.
 */
export function syncNow(): Promise<void> {
  if (!syncConfigured) return Promise.resolve()
  if (running) {
    again = true
    return running
  }
  running = (async () => {
    const code = syncCode.get()
    syncStatus.set({ state: 'syncing' })
    try {
      const remote = await fetchRemote(code)
      const merged = remote ? mergeVaults(remote, localVault()) : localVault()
      applyVault(merged)
      if (!remote || !same(remote, merged)) await storeRemote(code, merged)
      syncStatus.set({ state: 'synced', at: Date.now() })
    } catch (e) {
      syncStatus.set(navigator.onLine === false || e instanceof TypeError || (e instanceof DOMException && (e.name === 'AbortError' || e.name === 'TimeoutError')) ? { state: 'offline' } : { state: 'error', message: e instanceof Error ? e.message : 'Sync failed' })
    }
  })().finally(() => {
    running = null
    if (again) {
      again = false
      void syncNow()
    }
  })
  return running
}

let timer: ReturnType<typeof setTimeout> | null = null

/** A change here: sync 1.5 s after the last one. */
function schedule() {
  if (applying || !syncConfigured) return
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    timer = null
    void syncNow()
  }, DEBOUNCE_MS)
}

/**
 * Links this device to another device's vault: the code is remembered, the
 * vault pulled and merged with what is here, and the result stored for both.
 */
export async function linkCode(input: string): Promise<{ ok: true; code: string } | { ok: false; message: string }> {
  const code = normaliseCode(input)
  if (!code) return { ok: false, message: 'That doesn’t look like a Sync Code (letters, numbers and hyphens, e.g. LANTERN-84K2).' }
  try {
    localStorage.setItem(CODE_KEY, code)
  } catch {
    // Blocked storage: linked for this visit only.
  }
  syncCode.set(code)
  if (!syncConfigured) return { ok: true, code }
  await syncNow()
  const st = syncStatus.get()
  return st.state === 'synced' ? { ok: true, code } : { ok: false, message: st.state === 'offline' ? 'Offline: the code is saved and will sync once you’re back online.' : 'The sync server couldn’t be reached. The code is saved; it will try again.' }
}

let started = false

/** Starts Device Sync once: pull on load, on returning to the tab, and on reconnecting; push after changes. */
export function startVaultSync() {
  if (started || !syncConfigured) return
  started = true
  treasures.subscribe(schedule)
  treasureTombstones.subscribe(schedule)
  visited.subscribe(schedule)
  for (const k of PREF_KEYS) {
    const store = persistedRegistry.get(k)
    if (store && !RAW_PREF_KEYS.has(k))
      store.subscribe(() => {
        if (applying) return
        stampPref(k)
        schedule()
      })
  }
  window.addEventListener(PREF_CHANGED_EVENT, (e) => {
    const k = (e as CustomEvent<string>).detail
    if (applying || !PREF_KEYS.includes(k)) return
    stampPref(k)
    schedule()
  })
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void syncNow()
  })
  window.addEventListener('online', () => void syncNow())
  void syncNow()
}
