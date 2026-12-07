import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'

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

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), serviceWorker()],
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
