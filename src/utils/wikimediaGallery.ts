import { fetchWithTimeout } from '../lib/net'

/**
 * Illustrated plates for any reading, gathered in the visitor's browser from
 * two free Wikimedia services (no key):
 *
 *  1. Wikipedia's REST summary for the entry's article: its lead picture.
 *  2. Wikimedia Commons (the MediaWiki API, with `origin=*` for CORS): files
 *     named in our data or in OpenStreetMap's `wikimedia_commons` tag, the
 *     files of a Commons category, and a file search on the entry's name,
 *     with each file's caption, artist and licence.
 *
 * Only images are kept (no PDFs, audio or video). A gallery that finds
 * nothing is an empty list, and the reading simply shows no gallery. A
 * gallery that could not be reached throws, is not remembered, and can be
 * asked for again.
 */

export interface MediaItem {
  /** The Commons file title ("File:…"), used to drop duplicates. */
  key: string
  /** A rendering about 900 px wide. */
  src: string
  width?: number
  height?: number
  title: string
  caption?: string
  artist?: string
  license?: string
  /** The file's description page on Commons. */
  pageUrl: string
  from: 'wikipedia' | 'commons'
}

export interface GalleryQuery {
  /** A stable key for caching (e.g. "lighthouse:eddystone"). */
  key: string
  /** A Wikipedia article title, for the lead picture. */
  wikiTitle?: string
  /** Its language edition (default "en"). */
  lang?: string
  /**
   * When the article title is only a guess, the lead picture is used only if
   * the article's description or opening reads as this kind of thing.
   */
  expect?: RegExp
  /** Commons file names ("File:X.jpg" or "X.jpg") or one "Category:…". */
  commons?: string[]
  /** Words for a Commons file search (the name is searched as a phrase). */
  search?: string
  /** A word or two added to the search to keep it on topic ("lighthouse"). */
  context?: string
  /** Most Commons files to add beside the lead picture (default 4). */
  max?: number
}

export class GalleryUnreachable extends Error {}

const COMMONS_API = 'https://commons.wikimedia.org/w/api.php'
const WIDTH = 900
const unreachable = (status: number) => status === 429 || status >= 500

interface ImageInfo {
  url?: string
  thumburl?: string
  thumbwidth?: number
  thumbheight?: number
  descriptionurl?: string
  mime?: string
  extmetadata?: Record<string, { value?: string } | undefined>
}

interface CommonsPage {
  title: string
  index?: number
  imageinfo?: ImageInfo[]
}

/** HTML from Commons metadata, reduced to plain text. */
export function plainText(html: string | undefined, max = 220): string | undefined {
  if (!html) return undefined
  let text: string
  if (typeof DOMParser !== 'undefined') {
    text = new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''
  } else {
    text = html.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
  }
  text = text.replace(/\s+/g, ' ').trim()
  if (!text) return undefined
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text
}

const fileTitle = (name: string) => {
  const n = decodeURIComponent(name.replace(/^.*\/wiki\/|^.*Special:FilePath\//i, '')).replace(/_/g, ' ').trim()
  return /^(File|Image):/i.test(n) ? n.replace(/^Image:/i, 'File:') : `File:${n}`
}

/** The file name inside an upload.wikimedia.org URL, for matching a lead picture with a Commons file. */
function fileFromUpload(url: string): string | undefined {
  const m = url.match(/\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/]+)/)
  return m ? `File:${decodeURIComponent(m[1]).replace(/_/g, ' ')}` : undefined
}

const SKIP_FILE = /\.(pdf|djvu|ogg|oga|ogv|webm|mp3|wav|mid|stl)$/i
// Logos, flags, locator maps and icons rarely illustrate a story.
const SKIP_NAME = /\b(logo|flag of|coat of arms|locator|location map|icon|signature|blank map)\b/i

function toItem(page: CommonsPage): MediaItem | null {
  const info = page.imageinfo?.[0]
  if (!info?.thumburl || !info.descriptionurl) return null
  if (info.mime && !info.mime.startsWith('image/')) return null
  if (SKIP_FILE.test(page.title) || SKIP_NAME.test(page.title)) return null
  // A tiny file is an icon, not a plate.
  if ((info.thumbwidth ?? WIDTH) < 200) return null
  const meta = info.extmetadata ?? {}
  const name = page.title.replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '')
  return {
    key: page.title,
    src: info.thumburl,
    width: info.thumbwidth,
    height: info.thumbheight,
    title: plainText(meta.ObjectName?.value, 120) ?? name,
    caption: plainText(meta.ImageDescription?.value),
    artist: plainText(meta.Artist?.value, 90),
    license: plainText(meta.LicenseShortName?.value, 40),
    pageUrl: info.descriptionurl,
    from: 'commons',
  }
}

async function commons(params: Record<string, string>, signal?: AbortSignal): Promise<CommonsPage[]> {
  const q = new URLSearchParams({
    action: 'query',
    prop: 'imageinfo',
    iiprop: 'url|mime|extmetadata',
    iiurlwidth: String(WIDTH),
    iiextmetadatafilter: 'ObjectName|ImageDescription|Artist|LicenseShortName',
    format: 'json',
    formatversion: '2',
    origin: '*',
    ...params,
  })
  const res = await fetchWithTimeout(`${COMMONS_API}?${q}`, { timeout: 10_000, signal }).catch((e: unknown) => {
    throw new GalleryUnreachable(String(e))
  })
  if (unreachable(res.status)) throw new GalleryUnreachable(`Commons ${res.status}`)
  if (!res.ok) return []
  const j = (await res.json()) as { query?: { pages?: CommonsPage[] | Record<string, CommonsPage> } }
  const pages = j.query?.pages ?? []
  const list = Array.isArray(pages) ? pages : Object.values(pages)
  // Search results carry their rank in `index`.
  return list.sort((a, b) => (a.index ?? 0) - (b.index ?? 0))
}

/** The lead picture of a Wikipedia article, as a plate. */
async function leadPicture(q: GalleryQuery, signal?: AbortSignal): Promise<MediaItem | null> {
  if (!q.wikiTitle) return null
  const lang = q.lang && /^[a-z-]{2,12}$/.test(q.lang) ? q.lang : 'en'
  const url = `https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(q.wikiTitle.replace(/ /g, '_'))}?redirect=true`
  const res = await fetchWithTimeout(url, { timeout: 10_000, signal, headers: { Accept: 'application/json' } }).catch((e: unknown) => {
    throw new GalleryUnreachable(String(e))
  })
  if (unreachable(res.status)) throw new GalleryUnreachable(`Wikipedia ${res.status}`)
  if (!res.ok) return null
  const j = (await res.json()) as {
    type?: string
    title?: string
    description?: string
    extract?: string
    thumbnail?: { source: string; width: number; height: number }
    originalimage?: { source: string; width: number; height: number }
    content_urls?: { desktop?: { page?: string } }
  }
  if (j.type === 'disambiguation' || !j.thumbnail) return null
  if (q.expect && !q.expect.test(`${j.description ?? ''} ${(j.extract ?? '').slice(0, 400)}`)) return null
  const file = fileFromUpload(j.originalimage?.source ?? j.thumbnail.source)
  if (file && (SKIP_FILE.test(file) || SKIP_NAME.test(file))) return null
  // Ask for a 900 px rendering where the thumbnail URL allows it.
  const src = j.thumbnail.source.replace(/\/(\d+)px-([^/]+)$/, (m, w: string, rest: string) =>
    Number(w) < WIDTH && (j.originalimage?.width ?? 0) > WIDTH ? `/${WIDTH}px-${rest}` : m,
  )
  return {
    key: file ?? j.thumbnail.source,
    src,
    width: j.thumbnail.width,
    height: j.thumbnail.height,
    title: j.title ?? q.wikiTitle,
    caption: j.description ? `${j.title ?? q.wikiTitle} — ${j.description}` : undefined,
    pageUrl: file ? `https://commons.wikimedia.org/wiki/${encodeURIComponent(file.replace(/ /g, '_'))}` : (j.content_urls?.desktop?.page ?? url),
    from: 'wikipedia',
  }
}

const quoted = (s: string) => `"${s.replace(/"/g, '').trim()}"`

async function gather(q: GalleryQuery, signal?: AbortSignal): Promise<MediaItem[]> {
  const max = q.max ?? 4
  const out: MediaItem[] = []
  const seen = new Set<string>()
  const add = (item: MediaItem | null) => {
    if (!item || seen.has(item.key) || out.length >= max + 1) return
    seen.add(item.key)
    out.push(item)
  }

  // The lead picture and the named Commons files are asked for together.
  const named = (q.commons ?? []).filter(Boolean)
  const category = named.find((n) => /^Category:/i.test(n.trim()))
  const files = named.filter((n) => !/^Category:/i.test(n.trim())).map(fileTitle)
  const [lead, listed, inCategory] = await Promise.all([
    leadPicture(q, signal),
    files.length ? commons({ titles: files.slice(0, 10).join('|') }, signal) : Promise.resolve([]),
    category
      ? commons({ generator: 'categorymembers', gcmtitle: category.trim(), gcmtype: 'file', gcmlimit: '10' }, signal)
      : Promise.resolve([]),
  ])
  add(lead)
  for (const p of [...listed, ...inCategory]) add(toItem(p))

  // Then a file search on the name, as a phrase (and on topic), if there is room.
  if (q.search && out.length < max + 1) {
    const phrase = quoted(q.search)
    const tries = q.context ? [`${phrase} ${q.context} filetype:bitmap`, `${phrase} filetype:bitmap`] : [`${phrase} filetype:bitmap`]
    for (const gsrsearch of tries) {
      const pages = await commons({ generator: 'search', gsrsearch, gsrnamespace: '6', gsrlimit: '8' }, signal)
      for (const p of pages) add(toItem(p))
      if (out.length >= Math.min(3, max + 1)) break
    }
  }
  return out
}

const cache = new Map<string, Promise<MediaItem[]>>()

/**
 * The plates for one reading: the lead picture first, then up to `max` Commons
 * files. Successful answers (empty ones included) are kept for the visit.
 */
export function fetchGallery(q: GalleryQuery): Promise<MediaItem[]> {
  let hit = cache.get(q.key)
  if (!hit) {
    const p = gather(q)
    hit = p
    cache.set(q.key, p)
    p.catch(() => {
      if (cache.get(q.key) === p) cache.delete(q.key)
    })
  }
  return hit
}

/** The leading part of an atlas title: "Nassau — the Republic of Pirates" → "Nassau". */
export const shortName = (name: string) => name.split(/\s+[—–-]\s+/)[0].trim()
