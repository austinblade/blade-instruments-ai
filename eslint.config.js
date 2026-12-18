import { defineConfig, globalIgnores } from 'eslint/config'
import { bladeInstruments } from './eslint.blade-instruments.js'

// The Blade Instruments standards come from blade-instruments-ui (`pnpm standards`).
// Site-specific exceptions go here, never in eslint.blade-instruments.js.
export default defineConfig([
  globalIgnores(['dist', '.cloudflare', '.wrangler', 'public', 'src/routeTree.gen.ts']),
  ...bladeInstruments,
])
