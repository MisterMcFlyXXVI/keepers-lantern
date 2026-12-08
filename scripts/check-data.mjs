/**
 * The atlas data checker. `npm run check` (and every `npm run build`) loads all of
 * src/data through Vite and fails on mistakes a visitor would otherwise find:
 * repeated ids, impossible coordinates, journeys missing from the directory, and
 * sea routes that newly cross land. See scripts/dataChecks.ts for the rules.
 */
import { readFileSync } from 'node:fs'
import { createServer } from 'vite'

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

const server = await createServer({
  configFile: false,
  logLevel: 'error',
  appType: 'custom',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
})
let failed = false
try {
  const { runChecks } = await server.ssrLoadModule('/scripts/dataChecks.ts')
  const { errors, notes } = await runChecks({ updateBaseline: process.argv.includes('--update-baseline') })
  for (const n of notes) console.log(`  · ${n}`)
  if (errors.length) {
    failed = true
    console.error(`\n✗ Data check found ${errors.length} problem${errors.length === 1 ? '' : 's'}:`)
    for (const e of errors) console.error(`  - ${e}`)
  } else console.log('✓ Data check passed')
} catch (err) {
  failed = true
  console.error(err)
} finally {
  await server.close()
}
process.exit(failed ? 1 : 0)
