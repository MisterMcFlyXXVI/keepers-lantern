import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Emits /sw.js from sw/sw.template.js with the build's hashed assets listed for
 * precaching, so the atlas (and the Keeper's Logbook) opens offline. The large
 * weather decoder (WebAssembly) is left to load on demand: it is no use offline.
 */
function serviceWorker(): Plugin {
  return {
    name: 'kl-service-worker',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = Object.keys(bundle)
        .filter((f) => f.startsWith('assets/') && !f.endsWith('.wasm') && !f.endsWith('.map'))
        .sort()
        .map((f) => `/${f}`)
      const version = createHash('sha256').update(files.join('\n')).digest('hex').slice(0, 12)
      const source = readFileSync(new URL('./sw/sw.template.js', import.meta.url), 'utf8')
        .replace('__KL_VERSION__', version)
        .replace('__KL_PRECACHE__', JSON.stringify(files))
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string }

/**
 * Serves the Vercel-style handlers in /api during `npm run dev`, so the keyless
 * live feeds (NOAA tides, NDBC buoys, NOAA wrecks, OpenSky, Native Land) and the
 * key relay behave the same locally as on the published site.
 *
 * The handlers are loaded through Vite's own module runner, so they see the
 * project's TypeScript and the variables in .env. A route whose key is missing
 * answers with its normal plain-English error, which the app already handles.
 */
function devApi(): Plugin {
  return {
    name: 'kl-dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv(server.config.mode, server.config.envDir, '')
      for (const [k, v] of Object.entries(env)) if (process.env[k] === undefined) process.env[k] = v

      const load = async (id: string): Promise<{ default?: (req: unknown, res: unknown) => Promise<unknown> }> => {
        const s = server as unknown as {
          ssrLoadModule?: (p: string) => Promise<unknown>
          environments?: { ssr?: { runner?: { import: (p: string) => Promise<unknown> } } }
        }
        if (s.ssrLoadModule) return (await s.ssrLoadModule(id)) as { default?: (req: unknown, res: unknown) => Promise<unknown> }
        return (await s.environments!.ssr!.runner!.import(id)) as { default?: (req: unknown, res: unknown) => Promise<unknown> }
      }

      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        if (!url.pathname.startsWith('/api/')) return next()
        const name = url.pathname.slice('/api/'.length).replace(/\/+$/, '')
        if (!/^[a-z0-9-]+$/.test(name)) return next()

        const query: Record<string, string | string[]> = {}
        for (const key of new Set(url.searchParams.keys())) {
          const all = url.searchParams.getAll(key)
          query[key] = all.length > 1 ? all : all[0]
        }

        let status = 200
        const headers: Record<string, string> = {}
        let sent = false
        const send = (body: unknown) => {
          if (sent) return
          sent = true
          headers['Content-Type'] ??= 'application/json; charset=utf-8'
          res.statusCode = status
          for (const [k, v] of Object.entries(headers)) res.setHeader(k, v)
          res.end(JSON.stringify(body ?? null))
        }
        const out = {
          status: (code: number) => {
            status = code
            return out
          },
          setHeader: (k: string, v: string) => {
            headers[k] = String(v)
          },
          json: send,
          end: send,
        }

        void (async () => {
          try {
            const mod = await load(`/api/${name}.ts`)
            if (typeof mod.default !== 'function') return next()
            await mod.default({ method: req.method, query }, out)
          } catch (err) {
            status = 500
            headers['Cache-Control'] = 'no-store'
            send({ error: err instanceof Error ? err.message : 'The local API route failed.' })
          }
        })()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker(), devApi()],
  // The release notes read the version from package.json.
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  // The Historic Borders worker loads the bundled Natural Earth land as its own chunk.
  worker: { format: 'es' },
  build: {
    // MapLibre alone is ~1 MB, and astronomy-engine (sun, moon and tides) is the
    // next largest library: each gets its own chunk, cached apart from app code.
    chunkSizeWarningLimit: 1200,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'maplibre', test: /node_modules[\\/]maplibre-gl/ },
            { name: 'astronomy', test: /node_modules[\\/]astronomy-engine/ },
            // The curated encyclopedia (wrecks, pirates, lighthouses, voyages, landmarks)
            // is cached apart from app code, so a UI-only release does not re-download it.
            { name: 'atlas-data', test: /src[\\/]data[\\/](?!.*\.json$)/ },
          ],
        },
      },
    },
  },
})
