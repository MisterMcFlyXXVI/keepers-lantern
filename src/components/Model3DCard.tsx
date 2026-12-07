import { useState } from 'react'
import type { Model3D } from '../data/types'

/** The Sketchfab player for a model ID, or null if it is not a Sketchfab ID. */
function sketchfabEmbedUrl(modelId: string): string | null {
  return /^[0-9a-f]{32}$/.test(modelId) ? `https://sketchfab.com/models/${modelId}/embed?autostart=1&ui_theme=dark&ui_infos=0` : null
}

/**
 * A brass-framed 3D card in a reading: "3D Photogrammetry & Artifact Scan"
 * for a real scan, "Interactive 3D Reconstruction" for a vetted model.
 *
 * Drawn only for an entry with a curated, verified `model3d` in the atlas
 * data. There is no live search: an entry without one shows no card.
 *
 * The <iframe> is mounted only after "Launch Interactive 3D Scan", so a
 * reading on a phone or tablet loads no 3D player until it is wanted.
 */
export function Model3DCard({ model }: { model?: Model3D }) {
  const [launched, setLaunched] = useState(false)
  const m = model
  const embed = m ? sketchfabEmbedUrl(m.modelId) : null
  if (!m || !embed) return null
  const reconstruction = m.kind === 'reconstruction'
  const heading = reconstruction ? 'Interactive 3D Reconstruction' : '3D Photogrammetry & Artifact Scan'
  const launch = reconstruction ? 'Launch Interactive 3D Reconstruction' : 'Launch Interactive 3D Scan'
  const viewer = m.viewerUrl.startsWith('https://sketchfab.com/') ? m.viewerUrl : `https://sketchfab.com/3d-models/${m.modelId}`

  return (
    <section aria-label={heading} className="kl-plate-frame flex flex-col gap-2 p-2">
      <div className="flex items-baseline justify-between gap-3 px-1 pt-0.5">
        <span className="kl-eyebrow">{heading}</span>
        <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-faint">{reconstruction ? 'Curated reconstruction' : 'Curated scan'}</span>
      </div>
      {launched ? (
        <div className="relative aspect-[16/10] overflow-hidden rounded border border-[#8A6A35]/60 bg-black">
          <iframe
            className="absolute inset-0 h-full w-full"
            src={embed}
            title={`3D view: ${m.title}`}
            allow="autoplay; fullscreen; xr-spatial-tracking"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setLaunched(true)}
          aria-label={`${launch}: ${m.title}`}
          className="kl-focus group relative flex min-h-[132px] flex-col items-start justify-end gap-2 overflow-hidden rounded border border-[#8A6A35]/60 bg-[radial-gradient(ellipse_at_30%_20%,#1A2C3F_0%,#03060B_80%)] px-3 pb-3 pt-4 text-left"
        >
          <span aria-hidden="true" className="absolute right-3 top-3 text-[#D9B062] opacity-80 transition-transform group-hover:rotate-12">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
              <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z" />
              <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
            </svg>
          </span>
          <span className="pr-12 font-serif text-[1rem] italic leading-snug text-[#F4EBD0]">{m.title}</span>
          <span className="font-mono text-[0.58rem] uppercase tracking-[0.12em] text-[#CBB88F]">{m.source}</span>
          <span className="mt-1 inline-flex min-h-[44px] items-center rounded-full border border-[#D9B062] px-4 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-[#F4EBD0] group-hover:bg-[#D9B062]/15">
            {launch}
          </span>
        </button>
      )}
      <a
        href={viewer}
        target="_blank"
        rel="noopener noreferrer"
        className="kl-touch kl-focus inline-flex items-center justify-center rounded-full border border-line px-4 font-mono text-[0.64rem] uppercase tracking-[0.12em] text-ink hover:bg-accent-soft"
      >
        Open in Sketchfab ↗
      </a>
      <p className="px-1 font-mono text-[0.56rem] uppercase tracking-[0.12em] text-faint">
        The 3D player loads from sketchfab.com only when you press launch.
      </p>
    </section>
  )
}
