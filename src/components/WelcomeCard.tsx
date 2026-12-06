import { useStore } from '../lib/persisted'
import { dismissWelcome, welcomed } from '../lib/welcome'
import { CloseIcon } from './icons'

const NOTES: [string, string][] = [
  ['The globe', 'Drag to turn the Earth; pinch or scroll to come down to the coast. Night falls along the moving terminator.'],
  [
    'Spyglass charts',
    'Open the Time-Travel Charts workbench to lay an antique survey over the coast, then fade it, look through the brass Spyglass or draw the Split Curtain.',
  ],
  ['The lights', 'Every lighthouse flashes its own published character, the rhythm a watch officer would time from the deck.'],
  [
    'Sky & cloud',
    'Tap anywhere, sea or land, to read the clouds overhead, the wind by Beaufort’s scale, and tonight’s guiding stars.',
  ],
]

interface Props {
  compact: boolean
}

/** A first-visit note from the keeper. Shown once; the choice is kept in this browser. */
export function WelcomeCard({ compact }: Props) {
  const seen = useStore(welcomed)
  if (seen) return null
  return (
    <aside
      aria-labelledby="kl-welcome-title"
      className={`kl-glass kl-welcome absolute z-20 flex flex-col gap-2.5 overflow-y-auto overscroll-contain rounded-2xl px-5 py-4 ${
        compact ? 'inset-x-3' : 'left-5 w-[400px]'
      }`}
      style={
        compact
          ? {
              bottom: 'calc(var(--kl-bottom-h, var(--kl-ded-h, 0px)) + 16px)',
              maxHeight: 'calc(100dvh - 16px - 96px - var(--kl-bottom-h, var(--kl-ded-h, 0px)))',
            }
          : { bottom: 'calc(var(--kl-ded-h, 0px) + 20px)', maxHeight: 'calc(100dvh - 140px - var(--kl-ded-h, 0px))' }
      }
    >
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="kl-eyebrow">A note from the keeper</span>
          <h2 id="kl-welcome-title" className="font-display text-[1.45rem] font-bold leading-tight text-ink">
            Welcome Aboard
          </h2>
        </div>
        <button
          type="button"
          onClick={dismissWelcome}
          aria-label="Close the welcome note"
          className="kl-touch kl-focus -mr-2 -mt-1 inline-flex shrink-0 items-center justify-center rounded-full text-muted hover:text-ink"
        >
          <CloseIcon />
        </button>
      </div>
      {!compact && (
        <p className="font-serif text-[0.98rem] italic leading-relaxed text-muted">
          A lantern-lit atlas of the sea: its lights, its wrecks, its voyages and the sky that steered them. A few things to try
          before you set out:
        </p>
      )}
      <dl className="flex flex-col gap-2">
        {NOTES.map(([term, text]) => (
          <div key={term} className="flex flex-col gap-0.5">
            <dt className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-accent">{term}</dt>
            <dd className={`font-serif leading-snug text-ink/90 ${compact ? 'text-[0.9rem]' : 'text-[0.95rem]'}`}>{text}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={dismissWelcome}
        className="kl-touch kl-focus self-start rounded-full border border-accent px-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink hover:bg-accent-soft"
      >
        Set sail
      </button>
    </aside>
  )
}
