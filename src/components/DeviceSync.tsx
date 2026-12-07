import { useState } from 'react'
import { useStore } from '../lib/persisted'
import { linkCode, normaliseCode, syncCode, syncConfigured, syncedKeyRemoved, syncNow, syncStatus, type SyncStatus } from '../utils/vaultSync'

const small = 'kl-touch kl-focus min-h-[40px] rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em]'

function statusText(s: SyncStatus): { label: string; tone: string; title: string } {
  switch (s.state) {
    case 'synced':
      return { label: 'Synced', tone: 'bg-[#4F8A5B]', title: `Last synced ${new Date(s.at).toLocaleTimeString()}` }
    case 'syncing':
      return { label: 'Syncing…', tone: 'bg-[#B08A47] animate-pulse', title: 'Merging with your other devices' }
    case 'offline':
      return { label: 'Offline', tone: 'bg-[#8A8A8A]', title: 'Saved in this browser; will sync when back online' }
    case 'error':
      return { label: 'Not synced', tone: 'bg-[#A3262A]', title: s.message }
    default:
      return { label: 'Sync off', tone: 'bg-[#8A8A8A]', title: 'Device Sync is not set up on this site' }
  }
}

/**
 * Device Sync: this device's Sync Code, copied in one tap, and a box to link
 * another device's code. Saved Treasures, notes, Explored stamps and settings
 * then follow the reader between phone, tablet and computer. No login.
 */
export function DeviceSync() {
  const code = useStore(syncCode)
  const status = useStore(syncStatus)
  const keyRemoved = useStore(syncedKeyRemoved)
  const [copied, setCopied] = useState(false)
  const [linking, setLinking] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<string | null>(null)
  const st = statusText(status)
  const typed = normaliseCode(input)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setNote(`Copy it by hand: ${code}`)
    }
  }

  const link = async () => {
    if (!typed) return
    setBusy(true)
    const r = await linkCode(typed)
    setBusy(false)
    if (r.ok) {
      setInput('')
      setLinking(false)
      setNote(syncConfigured ? `Linked to ${r.code}. Treasures from both devices are merged; nothing was removed.` : `Code set to ${r.code}. Sync will start once it is set up on this site.`)
    } else setNote(r.message)
  }

  return (
    <section aria-label="Device Sync" data-device-sync className="flex flex-col gap-2 rounded-xl border border-[#B08A47]/70 bg-[#B08A47]/[0.06] p-3 shadow-[inset_0_0_0_1px_rgba(176,138,71,0.15)]">
      <div className="flex items-center justify-between gap-2">
        <span className="kl-eyebrow">Device Sync</span>
        <span className="flex items-center gap-1.5 font-mono text-[0.58rem] uppercase tracking-[0.12em] text-muted" title={st.title} role="status">
          <span aria-hidden="true" className={`h-2 w-2 rounded-full ${st.tone}`} />
          {st.label}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-lg border border-hairline px-3 py-2 font-mono text-[0.95rem] font-semibold tracking-[0.06em] text-ink" aria-label="This device's Sync Code">
          {code}
        </code>
        <button type="button" onClick={() => void copy()} className={`${small} border border-[#B08A47] text-ink hover:bg-accent-soft`}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <p className="font-serif text-[0.88rem] leading-snug text-muted">
        {syncConfigured
          ? 'Enter this code on your other devices to keep Saved Treasures, notes, Explored stamps and settings in step. Everything still works offline. Anyone with the code can see this vault, so share it only with your own devices. Personal AIS keys from the Radar Console never sync; they stay in this browser.'
          : 'Sync isn’t set up on this site yet, so everything stays in this browser. Export Treasures still moves them by file.'}
      </p>
      {linking ? (
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            void link()
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="LANTERN-XXXX-XXXX-XXXX"
            aria-label="Sync Code from another device"
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            className="kl-focus min-w-0 flex-1 rounded-full border border-line bg-transparent px-4 py-2 font-mono text-[0.95rem] uppercase tracking-[0.12em] text-ink placeholder:text-faint"
          />
          <button type="submit" disabled={!typed || busy || typed === code} className={`${small} border border-accent bg-accent text-on-accent disabled:opacity-40`}>
            {busy ? 'Linking…' : 'Link & Merge'}
          </button>
          <button type="button" onClick={() => setLinking(false)} className={`${small} text-muted hover:text-ink`}>
            Cancel
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => setLinking(true)} className={`${small} border border-line text-ink hover:bg-accent-soft`}>
            Link Another Device / Change Code
          </button>
          {syncConfigured && (status.state === 'offline' || status.state === 'error') && (
            <button type="button" onClick={() => void syncNow()} className={`${small} border border-line text-ink hover:bg-accent-soft`}>
              Try again
            </button>
          )}
        </div>
      )}
      {keyRemoved && (
        <p role="alert" className="rounded-lg border border-[#A3262A]/60 px-3 py-2 font-serif text-[0.86rem] leading-snug text-ink">
          An earlier version of the app copied your personal AIS key into this sync vault. It has now been removed from the vault and stays only in this
          browser. To be safe, you may want to replace that key with a new one from your AIS provider.
        </p>
      )}
      {note && <p className="font-serif text-[0.86rem] italic leading-snug text-muted">{note}</p>}
    </section>
  )
}
