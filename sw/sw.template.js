/* Keeper's Lantern service worker: the atlas shell, its code and Saved Treasures'
 * readings keep working when the sea takes the signal away.
 *
 * Built by vite.config.ts, which fills in the hashed asset list below.
 *  - Pages: network first, falling back to the cached shell when offline.
 *  - Hashed /assets/*: cache first (a new build means new file names).
 *  - Icons, manifest, fonts, Wikipedia summaries and thumbnails: served from the
 *    cache at once and refreshed in the background.
 * Map tiles, weather and live feeds are never cached; offline, the globe falls
 * back to its own brass coastlines, which are part of the precached code.
 */
const VERSION = '__KL_VERSION__'
const PRECACHE = __KL_PRECACHE__
const SHELL = `kl-shell-${VERSION}`
const RUNTIME = 'kl-runtime'
const RUNTIME_MAX = 250

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(['/', '/manifest.webmanifest', '/favicon.png', '/icon-192.png', ...PRECACHE]))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('kl-shell-') && k !== SHELL).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function trim(cache) {
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - RUNTIME_MAX; i++) await cache.delete(keys[i])
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(RUNTIME)
  const hit = await cache.match(request, { ignoreVary: true })
  const fresh = fetch(request)
    .then((res) => {
      if (res.ok || res.type === 'opaque') {
        cache.put(request, res.clone()).then(() => trim(cache))
      }
      return res
    })
    .catch(() => hit)
  return hit ?? fresh
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) caches.open(SHELL).then((c) => c.put('/', res.clone()))
          return res
        })
        .catch(async () => (await caches.match('/', { ignoreSearch: true, ignoreVary: true })) ?? Response.error()),
    )
    return
  }

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/assets/')) {
      event.respondWith(
        // ignoreVary: module scripts carry an Origin header the precache requests did not.
        caches.match(request, { ignoreVary: true }).then(
          (hit) =>
            hit ??
            fetch(request).then((res) => {
              if (res.ok) caches.open(SHELL).then((c) => c.put(request, res.clone()))
              return res
            }),
        ),
      )
      return
    }
    if (/\.(png|webmanifest|svg|ico)$/.test(url.pathname)) event.respondWith(staleWhileRevalidate(request))
    return
  }

  const wiki = /\.wikipedia\.org$/.test(url.hostname) && url.pathname.includes('/api/rest_v1/page/summary/')
  const thumbs = url.hostname === 'upload.wikimedia.org'
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com'
  if (wiki || thumbs || fonts) event.respondWith(staleWhileRevalidate(request))
})
