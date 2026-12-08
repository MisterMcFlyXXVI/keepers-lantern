import { PIRATE_CHAPTER_LABEL, PIRATE_SITES, pirateChapter } from '../../data/pirates/pirates'
import type { PirateKind } from '../../data/types'
import { MediaGallery } from '../MediaGallery'
import { WreckVideoCard } from '../WreckVideoCard'
import { galleryFor } from '../../utils/galleryQueries'
import { Chapter, Header, Position, ThenVsNowPanel } from './parts'

const KIND_LABEL: Record<PirateKind, string> = {
  haven: 'Pirate haven',
  battle: 'Battle & capture',
  treasure: 'Treasure',
  route: 'Sea route',
  justice: 'Trial, pardon & gallows',
}

export function PirateReading({ id }: { id: string }) {
  const p = PIRATE_SITES.find((x) => x.id === id)
  if (!p) return null
  return (
    <article className="flex flex-col gap-6 pb-6">
      <Header eyebrow={`${PIRATE_CHAPTER_LABEL[pirateChapter(p)]} · ${KIND_LABEL[p.kind]} · ${p.era}`} title={p.name} emblem="pirate" />
      <div className="rounded-lg border border-hairline px-3 py-2.5">
        <span className="kl-eyebrow">Figures</span>
        <p className="mt-1 font-serif text-[1rem] italic text-ink">{p.figures}</p>
      </div>
      {p.flagship && (
        <div className="rounded-lg border border-hairline px-3 py-2.5">
          <span className="kl-eyebrow">Flagship</span>
          <p className="mt-1 font-serif text-[1rem] italic text-ink">{p.flagship}</p>
        </div>
      )}
      <Chapter numeral="I." title="The Account">{p.narrative}</Chapter>
      <ThenVsNowPanel kind="pirate" id={p.id} />
      {p.periodExcerpt && (
        <figure className="kl-parchment rounded-md px-4 py-3.5" aria-label="Period document">
          <figcaption className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-[#6b4a22]">{p.periodExcerpt.title}</figcaption>
          <blockquote className="mt-2 whitespace-pre-line font-serif text-[1rem] italic leading-relaxed text-[#3b2a16]">{p.periodExcerpt.text}</blockquote>
          <p className="mt-2 border-t border-[#8a6a3a]/40 pt-1.5 font-serif text-[0.8rem] text-[#5a4122]">{p.periodExcerpt.source}</p>
        </figure>
      )}
      {p.expeditionVideo && <WreckVideoCard key={p.id} video={p.expeditionVideo} name={p.name} />}
      <MediaGallery query={galleryFor({ kind: 'pirate', id: p.id })} />
      <Position lat={p.lat} lon={p.lon} approx={p.approximateLocation} />
    </article>
  )
}
