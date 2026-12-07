/**
 * Allmaps title proxy: a Vercel Serverless Function.
 *
 *   GET /api/allmaps-title?id=<16 hex>
 *   GET /api/allmaps-title?ids=<id>,<id>,…   (up to 12; the app sends 10)
 *
 * For each Allmaps map id it reads the Georeference Annotation from
 * annotations.allmaps.org, finds the parent IIIF Presentation Manifest, and reads
 * that manifest on the server, where archives' CORS rules do not apply. It
 * returns the map's real title, year, creator and archive:
 *
 *   { "results": { "<id>": { "title": "…", "year": "1630", "creator": "…", "archive": "…" } } }
 *
 * Replies are cached by Vercel's CDN for a day (and served stale for a week while
 * refreshed), so each map is resolved once for everyone.
 */

interface Req {
  method?: string
  query: Record<string, string | string[] | undefined>
  headers?: Record<string, string | string[] | undefined>
}
interface Res {
  status: (code: number) => Res
  setHeader: (name: string, value: string) => void
  json: (body: unknown) => void
}

export interface TitleResult {
  title?: string
  year?: string
  creator?: string
  archive?: string
}

type Json = Record<string, unknown>

const MAX_IDS = 12
/** Per request to Allmaps or an archive: David Rumsey's Luna and NYPL often take 4–7 s on a cold cache. */
const TIMEOUT_MS = 9000
/** Stop starting new fetches for one map after this long, so a batch finishes inside the function's limit. */
const BUDGET_MS = 40_000
const HEADERS = {
  accept: 'application/ld+json, application/json;q=0.9, */*;q=0.5',
  'user-agent': 'Mozilla/5.0 (compatible; KeepersLanternAtlas/1.0; IIIF metadata lookup)',
}
const ID = /^[0-9a-f]{16}$/

const isObj = (v: unknown): v is Json => !!v && typeof v === 'object' && !Array.isArray(v)

const ARCHIVES: [RegExp, string][] = [
  [/(^|\.)davidrumsey\.com$/, 'David Rumsey Map Collection'],
  [/(^|\.)nypl\.org$/, 'New York Public Library'],
  [/(^|\.)loc\.gov$/, 'Library of Congress'],
  [/(^|\.)leventhalmap\.org$/, 'Leventhal Map Center'],
  [/(^|\.)bl\.uk$/, 'British Library'],
  [/(^|\.)universiteitleiden\.nl$/, 'Leiden University'],
  [/(^|\.)nationaalarchief\.nl$/, 'Nationaal Archief'],
  [/(^|\.)nls\.uk$/, 'National Library of Scotland'],
  [/(^|\.)stanford\.edu$/, 'Stanford Rumsey Map Center'],
]

function archiveOf(url: unknown): string | undefined {
  if (typeof url !== 'string') return undefined
  try {
    const host = new URL(url).hostname
    return ARCHIVES.find(([re]) => re.test(host))?.[1]
  } catch {
    return undefined
  }
}

/** The plain JSON request that resolved titles before the broader search was added. */
const PLAIN_HEADERS = { accept: 'application/json, application/ld+json' }

/**
 * The only hosts this function will fetch from: Allmaps and the map archives whose
 * IIIF manifests it reads. Any other URL found in an annotation is skipped, so the
 * function cannot be pointed at private or internal addresses.
 */
const ALLOWED_HOSTS: RegExp[] = [
  /(^|\.)allmaps\.org$/,
  /(^|\.)allmaps\.xyz$/,
  ...ARCHIVES.map(([re]) => re),
  /(^|\.)harvard\.edu$/,
  /(^|\.)digitalcommonwealth\.org$/,
  /(^|\.)princeton\.edu$/,
  /(^|\.)yale\.edu$/,
  /(^|\.)bnf\.fr$/,
  /(^|\.)rijksmuseum\.nl$/,
]
/** Redirects followed by hand, each checked against the allowlist. */
const MAX_REDIRECTS = 3

/** The URL, as https, if it is on an allowed host (and the default port), else undefined. */
function allowedUrl(raw: string, base?: string): URL | undefined {
  try {
    const u = new URL(raw, base)
    // Archives often still write http:// ids for https servers: ask over https instead.
    if (u.protocol === 'http:') u.protocol = 'https:'
    if (u.protocol !== 'https:' || u.username || u.password || (u.port && u.port !== '443')) return undefined
    return ALLOWED_HOSTS.some((re) => re.test(u.hostname)) ? u : undefined
  } catch {
    return undefined
  }
}

async function getJson(url: string, headers: Record<string, string> = PLAIN_HEADERS): Promise<unknown> {
  let at = allowedUrl(url)
  for (let hop = 0; at && hop <= MAX_REDIRECTS; hop++) {
    const r = await fetch(at, { signal: AbortSignal.timeout(TIMEOUT_MS), headers, redirect: 'manual' })
    if (r.status >= 300 && r.status < 400) {
      const next = r.headers.get('location')
      at = next ? allowedUrl(next, at.href) : undefined
      continue
    }
    if (!r.ok) throw new Error(`${at.href} answered ${r.status}`)
    return r.json()
  }
  throw new Error(`${url} is not an allowed https address`)
}

/** A IIIF label as text: v2 string, `@value` object or array; v3 language map (English first). */
function text(v: unknown, depth = 0): string | undefined {
  if (v == null || depth > 5) return undefined
  if (typeof v === 'string' || typeof v === 'number') {
    const t = String(v)
      .replace(/<[^>]*>/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
    return t || undefined
  }
  if (Array.isArray(v)) {
    for (const x of v) {
      const t = text(x, depth + 1)
      if (t) return t
    }
    return undefined
  }
  if (isObj(v)) {
    if ('@value' in v) return text(v['@value'], depth + 1)
    for (const k of ['en', 'none', ...Object.keys(v).filter((k) => !k.startsWith('@'))]) {
      const t = text(v[k], depth + 1)
      if (t) return t
    }
  }
  return undefined
}

const GENERIC = /^(image|page|canvas|sheet|scan|recto|verso|front|back|untitled|\[?\d+\]?|p\. ?\d+|img[_ ]?\d+.*)$/i

function cleanTitle(t: string | undefined): string | undefined {
  if (!t) return undefined
  const c = t.replace(/^covers:\s*/i, '').trim()
  return c.length >= 3 && !GENERIC.test(c) ? c : undefined
}

const idOf = (n: unknown): string | undefined => (isObj(n) ? ((typeof n.id === 'string' && n.id) || (typeof n['@id'] === 'string' && (n['@id'] as string)) || undefined) : undefined)
const partsOf = (n: Json): unknown[] => (Array.isArray(n.partOf) ? n.partOf : isObj(n.partOf) ? [n.partOf] : [])

/** The first Manifest up a `partOf` chain, else the outermost `partOf` id. */
function manifestUp(node: unknown, depth = 0): string | undefined {
  if (!isObj(node) || depth > 6) return undefined
  let outer: string | undefined
  for (const p of partsOf(node)) {
    if (!isObj(p)) continue
    const id = idOf(p)
    if (id && /manifest/i.test(String(p.type ?? p['@type'] ?? ''))) return id
    outer = manifestUp(p, depth + 1) ?? outer ?? id
  }
  return outer
}

/** Labels embedded in the annotation's `partOf` chain, outermost first. */
function embeddedLabel(node: unknown, depth = 0): string | undefined {
  if (!isObj(node) || depth > 6) return undefined
  for (const p of partsOf(node)) {
    const t = embeddedLabel(p, depth + 1)
    if (t) return t
  }
  return depth > 0 ? cleanTitle(text(node.label) ?? text(node.title)) : undefined
}

/**
 * A manifest URL from the IIIF image URL, for archives whose pattern is known.
 * David Rumsey (Luna): …/luna/servlet/iiif/<image id>/info.json → …/luna/servlet/iiif/m/<image id>/manifest.
 */
function derivedManifest(imageUrl: unknown): string | undefined {
  if (typeof imageUrl !== 'string') return undefined
  const rumsey = imageUrl.match(/^(https?:\/\/[^/]*davidrumsey\.com\/luna\/servlet\/iiif)\/(?!m\/)([^/]+)/)
  if (rumsey) return `${rumsey[1]}/m/${rumsey[2]}/manifest`
  return undefined
}

const YEAR_LABEL = /^(date|published|year|date issued|issued|date published|publication date|pub\.? date|created|date created)\b/i
const CREATOR_LABEL = /^(creator|author|cartographer|publisher|engraver|surveyor)s?\b/i
const ARCHIVE_LABEL = /^(collection|repository|holding institution|institution|source collection|library)\b/i

const yearIn = (s: string | undefined) => s?.match(/\b1[0-9]{3}\b/)?.[0]

function readManifest(m: unknown, out: TitleResult) {
  if (!isObj(m)) return
  const meta = Array.isArray(m.metadata) ? m.metadata : []
  let creatorRank = 99
  for (const e of meta) {
    if (!isObj(e)) continue
    const label = text(e.label)
    const value = text(e.value)
    if (!label || !value) continue
    if (!out.year && YEAR_LABEL.test(label)) out.year = yearIn(value)
    const c = label.match(CREATOR_LABEL)
    if (c) {
      // Cartographer or author outranks a publisher.
      const rank = /publisher/i.test(c[1]) ? 2 : /creator|author|cartographer/i.test(c[1]) ? 0 : 1
      if (rank < creatorRank) {
        creatorRank = rank
        out.creator = value.length > 90 ? `${value.slice(0, 87)}…` : value
      }
    }
    if (!out.archive && ARCHIVE_LABEL.test(label) && value.length <= 70) out.archive = value
  }
  out.year ??= yearIn(typeof m.navDate === 'string' ? m.navDate : undefined)
  if (!out.archive && Array.isArray(m.provider)) out.archive = m.provider.map((p) => (isObj(p) ? text(p.label) : undefined)).find((t) => t && t.length <= 70)
  // IIIF v2 fields beyond metadata: `within` (the collection), `attribution` and `description`.
  const within = Array.isArray(m.within) ? m.within[0] : m.within
  const withinLabel = isObj(within) ? text(within.label) : undefined
  if (!out.archive && withinLabel && withinLabel.length <= 70) out.archive = withinLabel
  const attribution = text(m.attribution) ?? (isObj(m.requiredStatement) ? text(m.requiredStatement.value) : undefined)
  if (!out.archive && attribution && attribution.length <= 70) out.archive = attribution
  const description = text(m.description) ?? text(m.summary)
  out.year ??= yearIn(description) ?? yearIn(withinLabel)
  if (!out.creator && description) {
    const by = description.match(/\b(?:by|drawn by|engraved by|published by)\s+([A-Z][^.;,()]{2,60})/)
    if (by) out.creator = by[1].trim()
  }
  out.title = cleanTitle(text(m.label)) ?? out.title
  out.year ??= yearIn(out.title)
}

/** Manifest ids listed in an Allmaps image record: `canvases[].manifests[]`, and any `partOf` Manifest. */
function manifestsInImage(rec: unknown): string[] {
  const out: string[] = []
  const root = isObj(rec) && Array.isArray(rec.items) && rec.items.length ? rec.items[0] : rec
  if (!isObj(root)) return out
  for (const c of Array.isArray(root.canvases) ? root.canvases : []) {
    if (!isObj(c)) continue
    for (const m of Array.isArray(c.manifests) ? c.manifests : []) {
      const id = idOf(m)
      if (id) out.push(id)
    }
  }
  const up = manifestUp(root)
  if (up) out.push(up)
  return out
}

async function resolve(id: string): Promise<TitleResult> {
  const started = Date.now()
  const inBudget = () => Date.now() - started < BUDGET_MS
  const out: TitleResult = {}
  const ann = await getJson(`https://annotations.allmaps.org/maps/${id}`)
  const a = isObj(ann) && Array.isArray(ann.items) && ann.items.length ? ann.items[0] : ann
  if (!isObj(a)) return out
  const body = isObj(a.body) ? a.body : undefined
  const target = isObj(a.target) ? a.target : undefined
  const source = target && isObj(target.source) ? target.source : undefined
  const allmaps = body && isObj(body._allmaps) ? body._allmaps : undefined
  const image = allmaps && isObj(allmaps.image) ? allmaps.image : undefined
  const imageUrl = idOf(source)

  out.title = embeddedLabel(source) ?? embeddedLabel(target) ?? embeddedLabel(body)
  out.archive = archiveOf(imageUrl)
  const tried = new Set<string>()
  /** Reads one manifest into `out`; true once it gave a title. */
  const read = async (m: string, headers?: Record<string, string>) => {
    tried.add(m)
    try {
      const before = out.title
      const found: TitleResult = { ...out, title: undefined }
      readManifest(await getJson(m, headers), found)
      Object.assign(out, found, { title: found.title ?? before })
      out.archive ??= archiveOf(m)
      return !!found.title
    } catch {
      // That manifest is down, slow or refuses this request.
      return false
    }
  }

  // 1. The direct route: the manifest the annotation names first, asked with a plain JSON
  //    request. This is the lookup that already resolved most titles; it runs first, alone.
  const allmapsManifests: (string | undefined)[] = []
  for (const c of image && Array.isArray(image.canvases) ? image.canvases : []) {
    if (isObj(c) && Array.isArray(c.manifests)) for (const m of c.manifests) allmapsManifests.push(idOf(m))
  }
  const primary = allmapsManifests.find(Boolean) ?? manifestUp(source) ?? manifestUp(target) ?? derivedManifest(imageUrl)
  if (primary && (await read(primary))) return clean(out)

  // 2. Only if that gave no title: every other place an annotation may name its manifest,
  //    Allmaps' image record for Luna images, and a browser-like request (some archives
  //    answer that and not the plain one).
  const candidates: (string | undefined)[] = [...allmapsManifests]
  const firstPart = (n: Json | undefined) => (n ? partsOf(n)[0] : undefined)
  const sp = firstPart(source)
  candidates.push(
    manifestUp(source),
    idOf(sp),
    isObj(sp) ? idOf(partsOf(sp)[0]) : undefined,
    manifestUp(target),
    idOf(firstPart(target)),
    manifestUp(body),
    idOf(firstPart(body)),
  )
  if (imageUrl && inBudget() && (/\/luna\/servlet\/iiif\//.test(imageUrl) || !candidates.some(Boolean))) {
    try {
      candidates.push(...manifestsInImage(await getJson(`https://annotations.allmaps.org/images/${encodeURIComponent(imageUrl)}`)))
    } catch {
      // No record for this image: carry on.
    }
  }
  candidates.push(derivedManifest(imageUrl))
  // A canvas id is not a manifest.
  const manifests = [...new Set(candidates.filter((c): c is string => !!c && !/\/canvas(es)?\//i.test(c)))]
  if (primary && inBudget()) await read(primary, HEADERS).then((ok) => ok && manifests.splice(0))
  for (const m of manifests.filter((m) => !tried.has(m)).slice(0, 3)) {
    if (!inBudget()) break
    if (await read(m, HEADERS)) break
  }
  out.archive ??= archiveOf(primary)
  return clean(out)
}

const clean = (out: TitleResult) => Object.fromEntries(Object.entries(out).filter(([, v]) => v)) as TitleResult

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? ''

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    res.setHeader('Cache-Control', 'no-store')
    res.status(405).json({ error: 'Only GET and HEAD are allowed.' })
    return
  }
  // The atlas calls this from its own pages; other sites get no CORS permission.
  const origin = one(req.headers?.origin)
  const host = one(req.headers?.['x-forwarded-host']) || one(req.headers?.host)
  try {
    if (origin && host && new URL(origin).host === host) res.setHeader('Access-Control-Allow-Origin', origin)
  } catch {
    /* a malformed Origin gets no CORS header */
  }
  res.setHeader('Vary', 'Origin')
  const raw = [req.query.ids, req.query.id].flat().filter((v): v is string => typeof v === 'string').join(',')
  const ids = [...new Set(raw.split(',').map((s) => s.trim().toLowerCase()))].filter((s) => ID.test(s)).slice(0, MAX_IDS)
  if (!ids.length) {
    res.setHeader('Cache-Control', 'no-store')
    res.status(400).json({ error: 'Pass ?id=<16 hex digits> or ?ids=<id>,<id>,… (up to 12).' })
    return
  }
  const settled = await Promise.allSettled(ids.map(resolve))
  const results: Record<string, TitleResult> = {}
  let failed = 0
  settled.forEach((s, i) => {
    if (s.status === 'fulfilled') results[ids[i]] = s.value
    else failed++
  })
  // Cache only replies where Allmaps answered; a failed lookup is retried on the next request.
  res.setHeader('Cache-Control', failed ? 'no-store' : 's-maxage=86400, stale-while-revalidate=604800')
  res.status(200).json({ results })
}
