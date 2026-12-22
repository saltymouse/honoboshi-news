import { defineWorkersConfig } from '@cloudflare/vitest-pool-workers/config'
import { alias } from './vite.config.js'

export default defineWorkersConfig({
  resolve: { alias },
  test: {
    poolOptions: {
      workers: {
        wrangler: { configPath: './wrangler.jsonc' },
      },
    },
  },
})
