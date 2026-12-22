import { defineWorkersConfig } from '@cloudflare/vitest-pool-workers/config'
import { alias } from './vite.config.js'

export default defineWorkersConfig({
  resolve: { alias },
  test: {
    poolOptions: {
      workers: {
        // Same runtime settings as cloudflare.config.ts, which this package can't read
        miniflare: {
          compatibilityDate: '2025-12-17',
          compatibilityFlags: ['nodejs_compat'],
        },
      },
    },
  },
})
