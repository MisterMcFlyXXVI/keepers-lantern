import { useSyncExternalStore } from 'react'
import { vesselStore } from '../lib/vessels'

/** "Following MV Example · 12.4 kn" over the globe, with Stop. */
export function FollowPill({ id, onStop, onOpen }: { id: string; onStop: () => void; onOpen: () => void }) {
  useSyncExternalStore(vesselStore.subscribe, vesselStore.version)
  const v = vesselStore.get(id)
  return (
    <div
      role="status"
      className="kl-glass fixed bottom-[calc(var(--kl-bottom-h,var(--kl-ded-h,0px))+12px)] left-1/2 z-30 flex max-w-[92vw] -translate-x-1/2 items-center gap-2 rounded-full py-1 pl-4 pr-1 lg:bottom-[calc(var(--kl-ded-h,0px)+24px)]"
    >
      <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#E9C46A]" aria-hidden="true" />
      <button type="button" onClick={onOpen} className="kl-focus min-w-0 truncate text-left font-serif text-[0.92rem] text-ink">
        Following <strong>{v?.name ?? 'vessel'}</strong>
        <span className="ml-2 font-mono text-[0.62rem] text-faint">{v ? (v.sog !== undefined ? `${v.sog.toFixed(1)} kn` : 'last fix') : 'signal lost'}</span>
      </button>
      <button
        type="button"
        onClick={onStop}
        className="kl-touch kl-focus shrink-0 rounded-full border border-line px-3 font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
      >
        Stop
      </button>
    </div>
  )
}
