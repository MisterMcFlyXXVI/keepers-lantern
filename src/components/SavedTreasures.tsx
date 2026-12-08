import { DeviceSync } from './DeviceSync'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { HISTORIC_CHARTS } from '../data/maps/historicCharts'
import type { Selection } from '../state'
import { OnThisDayCard } from './OnThisDayCard'
import { PrintDossierButton } from './ReaderTools'
import { formatDM } from '../lib/format'
import { useStore } from '../lib/persisted'
import { atlasProgress, resetVisited, visited } from '../lib/visited'
import {
  CATEGORIES,
  CATEGORY_LABEL,
  exportTreasures,
  importTreasures,
  removeTreasure,
  treasures,
  updateTreasure,
  type Treasure,
  type TreasureCategory,
} from '../lib/treasures'

interface Props {
  onOpen: (t: Treasure) => void
  /** Fly to a place and open its reading (the On This Day dispatch). */
  onSail?: (s: Selection) => void
}

type Filter = 'all' | TreasureCategory

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'lighthouse', label: 'Lighthouses' },
  { id: 'shipwreck', label: 'Shipwrecks' },
  { id: 'pirate', label: 'Pirates' },
  { id: 'voyage', label: 'Voyages' },
  { id: 'island', label: 'Islands' },
  { id: 'landmark', label: 'Landmarks' },
  { id: 'stream', label: 'Livestreams' },
  { id: 'vessel', label: 'Vessels' },
  { id: 'sky', label: 'Sky Spots' },
]

const small = 'kl-touch kl-focus rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em]'

function chartTitle(id: string | null | undefined) {
  if (!id) return null
  return HISTORIC_CHARTS.find((c) => c.id === id)?.title ?? 'Historic chart'
}

function TreasureCard({ t, onOpen }: { t: Treasure; onOpen: Props['onOpen'] }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(t.title)
  const [notes, setNotes] = useState(t.notes)
  const [category, setCategory] = useState<TreasureCategory>(t.category)
  // Remove asks once more before it deletes; the question folds away on its own after a few seconds.
  const [confirmRemove, setConfirmRemove] = useState(false)
  useEffect(() => {
    if (!confirmRemove) return
    const id = window.setTimeout(() => setConfirmRemove(false), 5000)
    return () => window.clearTimeout(id)
  }, [confirmRemove])
  const lng = ((((t.camera.lng + 180) % 360) + 360) % 360) - 180
  const chart = chartTitle(t.chartId)
  return (
    <li className="kl-crossover flex flex-col gap-2 rounded-xl px-3 py-3">
      {editing ? (
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-1">
            <span className="kl-eyebrow">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="kl-focus rounded-lg border border-line bg-transparent px-3 py-2 font-serif text-[1.05rem] text-ink"
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className="kl-eyebrow">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as TreasureCategory)}
              className="kl-focus rounded-lg border border-line bg-bg px-3 py-2 font-serif text-[1rem] text-ink"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="kl-eyebrow">Reading notes</span>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
              className="kl-focus w-full resize-y rounded-lg border border-line bg-transparent px-3 py-2 font-serif text-[0.98rem] text-ink"
            />
          </label>
        </div>
      ) : (
        <button type="button" onClick={() => onOpen(t)} className="kl-focus flex min-h-[44px] flex-col items-start gap-0.5 text-left">
          <span className="kl-eyebrow">
            {CATEGORY_LABEL[t.category]} · {t.subtitle}
          </span>
          <span className="font-display text-[1.25rem] font-semibold leading-tight text-ink">{t.title}</span>
          {t.notes && <span className="mt-1 whitespace-pre-line font-serif text-[0.98rem] italic leading-relaxed text-ink/90">{t.notes}</span>}
        </button>
      )}
      <p className="flex flex-wrap gap-x-3 font-mono text-[0.6rem] tabular-nums text-faint">
        <span>Saved {new Date(t.savedAt).toISOString().slice(0, 10)}</span>
        <span>
          {formatDM(t.camera.lat, 'lat')} {formatDM(lng, 'lon')} · zoom {t.camera.zoom.toFixed(1)}
        </span>
        {chart && <span className="text-accent">Chart: {chart}</span>}
      </p>
      <div className="flex flex-wrap items-center justify-end gap-1">
        {editing ? (
          <>
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                setTitle(t.title)
                setNotes(t.notes)
                setCategory(t.category)
              }}
              className={`${small} text-muted hover:text-ink`}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                updateTreasure(t.key, { title: title.trim() || t.title, notes: notes.trim(), category })
                setEditing(false)
              }}
              className={`${small} border border-accent text-ink hover:bg-accent-soft`}
            >
              Save
            </button>
          </>
        ) : confirmRemove ? (
          <>
            <span className="font-serif text-[0.85rem] italic text-muted" role="status">
              Remove this treasure?
            </span>
            <button type="button" onClick={() => setConfirmRemove(false)} className={`${small} text-muted hover:text-ink`}>
              Keep
            </button>
            <button
              type="button"
              onClick={() => removeTreasure(t.key)}
              aria-label={`Yes, remove ${t.title} from Saved Treasures`}
              className={`${small} border border-accent text-ink hover:bg-accent-soft`}
            >
              Remove
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => setConfirmRemove(true)} aria-label={`Remove ${t.title} from Saved Treasures`} className={`${small} text-muted hover:text-ink`}>
              Remove
            </button>
            <button type="button" onClick={() => setEditing(true)} className={`${small} text-muted hover:text-ink`}>
              Edit
            </button>
            <button type="button" onClick={() => onOpen(t)} className={`${small} text-accent hover:bg-accent-soft`}>
              Fly there →
            </button>
          </>
        )}
      </div>
    </li>
  )
}

/** The Saved Treasures drawer: the reader's own collection, filterable, searchable and backed up as a file. */
export function SavedTreasures({ onOpen, onSail }: Props) {
  const chest = useStore(treasures)
  const all = useMemo(() => Object.values(chest).sort((a, b) => b.savedAt - a.savedAt), [chest])
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [withProgress, setWithProgress] = useState(true)
  const fileRef = useRef<HTMLInputElement>(null)

  const q = query.trim().toLowerCase()
  const shown = all.filter(
    (t) => (filter === 'all' || t.category === filter) && (!q || `${t.title} ${t.notes} ${t.subtitle}`.toLowerCase().includes(q)),
  )
  const counts = useMemo(() => {
    const c: Partial<Record<Filter, number>> = { all: all.length }
    for (const t of all) c[t.category] = (c[t.category] ?? 0) + 1
    return c
  }, [all])

  const explored = Object.keys(useStore(visited)).length
  const canExport = all.length > 0 || (withProgress && explored > 0)

  const download = () => {
    const blob = new Blob([exportTreasures(withProgress)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `keepers-lantern-treasures-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMessage(
      `Exported ${all.length} ${all.length === 1 ? 'treasure' : 'treasures'}${withProgress && explored ? ` and ${explored} explored ${explored === 1 ? 'place' : 'places'}` : ''}. Keep the file somewhere safe.`,
    )
  }

  const upload = async (file: File | undefined) => {
    if (!file) return
    try {
      const r = importTreasures(await file.text())
      setMessage(
        `Imported: ${r.added} new, ${r.updated} updated${r.explored ? `, ${r.explored} explored places` : ''}${r.skipped ? `, ${r.skipped} not recognised` : ''}. Nothing already here was removed.`,
      )
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'That file could not be read.')
    }
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <article className="flex flex-col gap-4 pb-6">
      <header className="flex flex-col gap-2">
        <span className="kl-eyebrow">Your own collection</span>
        <h2 className="font-display text-[2.1rem] font-bold leading-[1.05] text-ink">Saved Treasures</h2>
        <p className="font-serif text-[1.02rem] leading-relaxed text-muted">
          Places you have saved, with your own titles and reading notes. They are kept in this browser; export a backup file
          to keep them safe or move them to another device.
        </p>
      </header>

      <AtlasProgressCard />

      {onSail && <OnThisDayCard variant="inline" onSail={onSail} />}

      <label className="flex items-center gap-2 font-serif text-[0.95rem] text-muted">
        <input type="checkbox" checked={withProgress} onChange={(e) => setWithProgress(e.target.checked)} className="kl-focus h-4 w-4 accent-[#B08A47]" />
        Include Atlas Progress in the backup file
      </label>
      <div className="flex flex-wrap gap-1.5">
        <button type="button" onClick={download} disabled={!canExport} className={`${small} border border-line text-ink hover:bg-accent-soft disabled:opacity-35`}>
          Export Treasures (.json)
        </button>
        <button type="button" onClick={() => fileRef.current?.click()} className={`${small} border border-line text-ink hover:bg-accent-soft`}>
          Import Treasures
        </button>
        <PrintDossierButton
          selections={shown.map((t) => t.selection)}
          label={`Print / Save Dossier (${shown.length})`}
          heading={filter === 'all' && !q ? 'Saved Treasures' : `Saved Treasures · ${FILTERS.find((f) => f.id === filter)?.label ?? ''}${q ? ` · “${query.trim()}”` : ''}`}
        />
        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" aria-hidden="true" tabIndex={-1} onChange={(e) => upload(e.target.files?.[0])} />
      </div>
      {message && (
        <p role="status" className="rounded-lg border border-hairline px-3 py-2 font-serif text-[0.92rem] italic text-muted">
          {message}
        </p>
      )}

      <DeviceSync />

      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search titles and notes…"
        aria-label="Search your Saved Treasures"
        className="kl-focus w-full rounded-full border border-line bg-transparent px-4 py-2.5 font-serif text-[1rem] text-ink placeholder:italic placeholder:text-faint"
      />
      <div role="radiogroup" aria-label="Filter by category" className="kl-no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            role="radio"
            aria-checked={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={`kl-focus min-h-[44px] shrink-0 rounded-full border px-3 font-mono text-[0.62rem] uppercase tracking-[0.12em] ${
              filter === f.id ? 'border-accent bg-accent text-on-accent' : 'border-line text-ink hover:bg-accent-soft'
            }`}
          >
            {f.label}
            {counts[f.id] ? <span className="ml-1.5 opacity-70">{counts[f.id]}</span> : null}
          </button>
        ))}
      </div>

      {all.length === 0 ? (
        <p className="rounded-lg border border-hairline px-3 py-3 font-serif text-[0.98rem] italic text-muted">
          The chest is empty. Open any lighthouse, wreck, voyage stop, island, camera, ship or point at sea and press{' '}
          <span className="not-italic text-ink">Save Treasure</span> to keep it here.
        </p>
      ) : shown.length === 0 ? (
        <p className="font-serif text-[0.98rem] italic text-muted">Nothing saved matches that.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {shown.map((t) => (
            <TreasureCard key={`${t.key}-${t.savedAt}-${t.title}-${t.category}-${t.notes.length}`} t={t} onOpen={onOpen} />
          ))}
        </ul>
      )}
    </article>
  )
}

/** Atlas Progress: how much of the featured atlas this browser has explored. */
function AtlasProgressCard() {
  const log = useStore(visited)
  const p = atlasProgress(log)
  const [confirm, setConfirm] = useState(false)
  const total = Object.keys(log).length
  const rows: [string, [number, number]][] = [
    ['Lighthouses', p.lighthouses],
    ['Wrecks', p.wrecks],
    ['Pirate Sites', p.pirates],
    ['Voyage Legs', p.legs],
    ['Battles, Straits, Islands & Observatories', p.maritime],
  ]
  return (
    <section aria-label="Atlas Progress" className="kl-plate-frame flex flex-col gap-2 px-3 py-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="kl-eyebrow">Atlas Progress</span>
        <span className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-faint">{total} explored</span>
      </div>
      <p className="font-serif text-[0.98rem] leading-snug text-ink">
        {/* Each count stays on one line; the lines break between counts. */}
        {rows.map(([label, [n, of]], i) => (
          <Fragment key={label}>
            {i > 0 && <span className="text-faint"> · </span>}
            <span className="whitespace-nowrap">
              <span className="font-mono tabular-nums">
                {n} / {of}
              </span>{' '}
              {label}
            </span>
          </Fragment>
        ))}
        {p.landmarks > 0 && (
          <>
            <span className="text-faint"> · </span>
            <span className="whitespace-nowrap">
              <span className="font-mono tabular-nums">{p.landmarks}</span> Landmarks
            </span>
          </>
        )}
      </p>
      <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
        {rows.map(([label, [n, of]]) => (
          <span key={label} className="h-1.5 overflow-hidden rounded-full bg-accent-soft">
            <span className="block h-full rounded-full bg-[#B08A47]" style={{ width: `${of ? (100 * n) / of : 0}%` }} />
          </span>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {confirm ? (
          <>
            <span className="font-serif text-[0.92rem] italic text-muted">Forget every explored place in this browser?</span>
            <button
              type="button"
              onClick={() => {
                resetVisited()
                setConfirm(false)
              }}
              className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
            >
              Yes, reset
            </button>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className="kl-touch kl-focus rounded-full px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-muted hover:bg-accent-soft"
            >
              Keep it
            </button>
          </>
        ) : (
          <button
            type="button"
            disabled={!total}
            onClick={() => setConfirm(true)}
            className="kl-touch kl-focus rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft disabled:opacity-35"
          >
            Reset progress
          </button>
        )}
      </div>
    </section>
  )
}
