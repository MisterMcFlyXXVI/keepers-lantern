import { useState } from 'react'
import { logbook, removeEntry, setNote, type LogEntry } from '../lib/logbook'
import { useStore } from '../lib/persisted'
import type { Selection } from '../state'

interface Props {
  onOpen: (s: Selection) => void
}

function EntryCard({ e, onOpen }: { e: LogEntry; onOpen: Props['onOpen'] }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(e.note)
  return (
    <li className="kl-crossover flex flex-col gap-2 rounded-xl px-3 py-3">
      <button type="button" onClick={() => onOpen(e.selection)} className="kl-focus flex min-h-[44px] flex-col items-start text-left">
        <span className="kl-eyebrow">{e.subtitle}</span>
        <span className="font-display text-[1.25rem] font-semibold leading-tight text-ink">{e.title}</span>
      </button>
      {editing ? (
        <textarea
          value={draft}
          onChange={(ev) => setDraft(ev.target.value)}
          rows={3}
          aria-label={`Note on ${e.title}`}
          className="kl-focus w-full resize-y rounded-lg border border-line bg-transparent px-3 py-2 font-serif text-[0.98rem] text-ink"
        />
      ) : (
        e.note && <p className="whitespace-pre-line font-serif text-[0.98rem] italic leading-relaxed text-ink/90">{e.note}</p>
      )}
      <div className="flex flex-wrap items-center gap-1">
        <span className="mr-auto font-mono text-[0.6rem] text-faint">Saved {new Date(e.savedAt).toISOString().slice(0, 10)}</span>
        {editing ? (
          <button
            type="button"
            onClick={() => {
              setNote(e.selection, e.title, e.subtitle, draft.trim())
              setEditing(false)
            }}
            className="kl-touch kl-focus rounded-full border border-accent px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
          >
            Save
          </button>
        ) : (
          <button type="button" onClick={() => setEditing(true)} className="kl-touch kl-focus rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:text-ink">
            {e.note ? 'Edit note' : 'Add note'}
          </button>
        )}
        <button type="button" onClick={() => onOpen(e.selection)} className="kl-touch kl-focus rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-accent hover:bg-accent-soft">
          Open →
        </button>
        <button
          type="button"
          onClick={() => removeEntry(e.key)}
          aria-label={`Remove ${e.title} from the logbook`}
          className="kl-touch kl-focus rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:text-ink"
        >
          Remove
        </button>
      </div>
    </li>
  )
}

/** The Keeper’s Logbook: bookmarked places and notes, kept in this browser. */
export function Logbook({ onOpen }: Props) {
  const entries = Object.values(useStore(logbook)).sort((a, b) => b.savedAt - a.savedAt)
  return (
    <article className="flex flex-col gap-5 pb-6">
      <header className="flex flex-col gap-2">
        <span className="kl-eyebrow">Your own pages</span>
        <h2 className="font-display text-[2.1rem] font-bold leading-[1.05] text-ink">Keeper’s Logbook</h2>
        <p className="font-serif text-[1.02rem] leading-relaxed text-muted">
          Places you have marked with the star, and the notes you have written. They are kept only in this browser on this device.
        </p>
      </header>
      {entries.length === 0 ? (
        <p className="rounded-lg border border-hairline px-3 py-3 font-serif text-[0.98rem] italic text-muted">
          The log is empty. Open any lighthouse, wreck, voyage stop or point at sea and press the star to keep it here.
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((e) => (
            <EntryCard key={e.key} e={e} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </article>
  )
}
