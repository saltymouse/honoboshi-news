import { bindings, defineConfig } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'honoboshi-news',
    entrypoint: 'src/server/index.tsx',
    compatibilityDate: '2025-12-17',
    compatibilityFlags: ['nodejs_compat'],
    assets: {
      notFoundHandling: '404-page',
      runWorkerFirst: true, // try route matching on the server first
    },
    env: {
      ASSETS: bindings.assets(),
    },
    observability: { enabled: true },
  },
})
