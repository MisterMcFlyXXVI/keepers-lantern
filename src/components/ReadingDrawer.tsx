import type { ReactNode } from 'react'
import { CloseIcon } from './icons'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  tools?: ReactNode
  children: ReactNode
}

/** Desktop: 440px editorial reading drawer on the right. */
export function ReadingDrawer({ open, onClose, title, tools, children }: Props) {
  return (
    <aside
      aria-label="Reading drawer"
      aria-hidden={!open}
      inert={!open}
      className={`kl-glass absolute bottom-3 right-3 top-3 z-20 flex w-[440px] flex-col rounded-2xl transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        open ? 'translate-x-0 opacity-100' : 'pointer-events-none translate-x-[calc(100%+24px)] opacity-0'
      }`}
      style={{
        top: 'max(12px, env(safe-area-inset-top))',
        right: 'max(12px, env(safe-area-inset-right))',
        bottom: 'max(12px, env(safe-area-inset-bottom))',
      }}
    >
      <div className="flex items-center justify-between border-b border-hairline py-2 pl-6 pr-2">
        <span className="kl-eyebrow">{title}</span>
        <div className="flex items-center gap-0.5">
          {tools}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reading drawer"
            className="kl-touch kl-focus inline-flex items-center justify-center rounded-full text-muted transition-colors hover:bg-accent-soft hover:text-ink"
          >
            <CloseIcon />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto overscroll-contain px-6 pt-5">{children}</div>
    </aside>
  )
}
