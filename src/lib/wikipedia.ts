import { fetchWithTimeout } from './net'

/**
 * A short history and picture for any OpenStreetMap feature, from Wikipedia's
 * free REST summary endpoint (no key). In order of trust:
 *   1. the feature's own `wikipedia` tag ("en:Bell Rock Lighthouse", any language);
 *   2. its `wikidata` tag, followed to the English article;
 *   3. its name (and, for lights, "<name> Lighthouse"), accepted only if the
 *      article reads as being about the right kind of thing.
 * Anything else ends in `null` and the reading says so plainly.
 */

export interface WikiSummary {
  title: string
  extract: string
  description?: string
  thumbnail?: { source: string; width: number; height: number }
  url: string
  lang: string
}

export type WikiTopic = 'lighthouse' | 'wreck' | 'island'

const TOPIC_WORDS: Record<WikiTopic, RegExp> = {
  lighthouse: /lighthouse|light ?house|beacon|light station|lightship/i,
  wreck: /wreck|sank|sunk|foundered|ran aground|shipwreck|steamship|schooner|barque|brig|frigate|vessel|ship/i,
  island: /island|archipelago|cape|headland|promontory|peninsula|atoll|islet/i,
}

const cache = new Map<string, Promise<WikiSummary | null>>()

async function summary(lang: string, title: string): Promise<WikiSummary | null> {
  const safeLang = /^[a-z-]{2,12}$/.test(lang) ? lang : 'en'
  const url = `https://${safeLang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`
  const res = await fetchWithTimeout(url, { timeout: 10_000, headers: { Accept: 'application/json' } })
  if (!res.ok) return null
  const j = (await res.json()) as {
    type?: string
    title?: string
    extract?: string
    description?: string
    thumbnail?: { source: string; width: number; height: number }
    content_urls?: { desktop?: { page?: string } }
  }
  if (!j.extract || j.type === 'disambiguation') return null
  return {
    title: j.title ?? title,
    extract: j.extract,
    description: j.description,
    thumbnail: j.thumbnail,
    url: j.content_urls?.desktop?.page ?? `https://${safeLang}.wikipedia.org/wiki/${encodeURIComponent(title)}`,
    lang: safeLang,
  }
}

async function enTitleFromWikidata(qid: string): Promise<string | null> {
  if (!/^Q\d+$/.test(qid)) return null
  const url = `https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=sitelinks&sitefilter=enwiki&format=json&origin=*`
  const res = await fetchWithTimeout(url, { timeout: 10_000 })
  if (!res.ok) return null
  const j = (await res.json()) as { entities?: Record<string, { sitelinks?: { enwiki?: { title?: string } } }> }
  return j.entities?.[qid]?.sitelinks?.enwiki?.title ?? null
}

async function lookup(tags: Record<string, string>, name: string | undefined, topic: WikiTopic): Promise<WikiSummary | null> {
  try {
    const tag = tags.wikipedia
    if (tag) {
      const m = tag.match(/^([a-z-]{2,12}):(.+)$/)
      const hit = m ? await summary(m[1], m[2]) : await summary('en', tag)
      if (hit) return hit
    }
    if (tags.wikidata) {
      const title = await enTitleFromWikidata(tags.wikidata)
      if (title) {
        const hit = await summary('en', title)
        if (hit) return hit
      }
    }
    if (!name) return null
    const guesses = topic === 'lighthouse' && !/light/i.test(name) ? [`${name} Lighthouse`, name] : [name]
    for (const g of guesses) {
      const hit = await summary('en', g)
      // A bare name is only trusted when the article is about the right kind of thing.
      if (hit && TOPIC_WORDS[topic].test(`${hit.description ?? ''} ${hit.extract.slice(0, 400)}`)) return hit
    }
    return null
  } catch {
    return null
  }
}

export function fetchWikiSummary(key: string, tags: Record<string, string>, name: string | undefined, topic: WikiTopic) {
  let hit = cache.get(key)
  if (!hit) {
    hit = lookup(tags, name, topic)
    cache.set(key, hit)
  }
  return hit
}
