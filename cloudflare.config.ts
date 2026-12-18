import { defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'blade-instruments-ai',
    compatibilityDate: '2026-12-01',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: '@tanstack/react-start/server-entry',
    // A custom domain: Cloudflare keeps its DNS record and certificate.
    domains: ['ai.bladeinstruments.com'],
  },
})
