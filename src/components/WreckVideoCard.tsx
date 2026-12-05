import { useState } from 'react'
import type { CuratedLink, ExpeditionVideo } from '../data/types'

/**
 * Expedition & ROV footage for a wreck. Nothing is loaded from YouTube until
 * the reader asks: a confirmed video plays in a youtube-nocookie.com player
 * only after a click, and every card also links to a YouTube search for the
 * expedition's footage, opened in a new tab.
 */
export function WreckVideoCard({ video, name }: { video: ExpeditionVideo; name: string }) {
  const [playing, setPlaying] = useState(false)
  const id = video.youtubeId && /^[\w-]{11}$/.test(video.youtubeId) ? video.youtubeId : null

  return (
    <section aria-label="Expedition footage" className="kl-plate-frame flex flex-col gap-2 p-2">
      <div className="flex items-baseline justify-between gap-3 px-1 pt-0.5">
        <span className="kl-eyebrow">Expedition &amp; ROV footage</span>
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-faint">{video.source}</span>
      </div>
      {id &&
        (playing ? (
          <div className="relative aspect-video overflow-hidden rounded border border-[#8A6A35]/60 bg-black">
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
              title={`${video.title} — ${name}`}
              allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play: ${video.title}`}
            className="kl-focus group relative grid aspect-video place-items-center overflow-hidden rounded border border-[#8A6A35]/60 bg-[radial-gradient(ellipse_at_center,#0E2236_0%,#03060B_75%)]"
          >
            <span className="grid h-14 w-14 place-items-center rounded-full border border-[#D9B062] text-[#F4EBD0] transition-transform group-hover:scale-110">
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            <span className="absolute inset-x-0 bottom-0 px-3 pb-2 text-left font-serif text-[0.9rem] italic text-[#F4EBD0]">{video.title}</span>
          </button>
        ))}
      {!id && <p className="px-1 font-serif text-[0.98rem] italic text-ink">{video.title}</p>}
      <a
        href={video.searchUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="kl-touch kl-focus inline-flex items-center justify-center rounded-full border border-line px-4 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
      >
        Watch ROV / expedition footage on YouTube ↗
      </a>
      {id && <p className="px-1 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-faint">The player loads from youtube-nocookie.com only when you press play.</p>}
    </section>
  )
}

/**
 * Curated pages from the expeditions, museums and archives that hold a
 * wreck's or a stream's record. Each opens the institution's own site in a new
 * tab; nothing is fetched or framed here.
 */
export function CuratedLinks({ links, title = 'Expeditions & archives' }: { links: CuratedLink[]; title?: string }) {
  const safe = links.filter((l) => l.url.startsWith('https://'))
  if (!safe.length) return null
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <span className="kl-eyebrow">{title}</span>
      <ul className="flex flex-col gap-1.5">
        {safe.map((l) => (
          <li key={l.url}>
            <a
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="kl-touch kl-focus flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2 hover:bg-accent-soft"
            >
              <span className="flex min-w-0 flex-col">
                <span className="font-serif text-[0.98rem] text-ink">{l.host}</span>
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-faint">{l.label}</span>
              </span>
              <span aria-hidden="true" className="text-accent">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
