// @ts-check
import { defineConfig } from 'vite'
import { resolve } from 'path'
import { homedir } from 'os'
import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    define: {
      global: 'globalThis',
    },
    resolve: {
      alias: {
        '@src': resolve(__dirname, 'src'),
        '@components': resolve(__dirname, 'src/components'),
        '@pages': resolve(__dirname, 'src/pages'),
        '@layouts': resolve(__dirname, 'src/layouts'),
        '@client': resolve(__dirname, 'src/client'),
        '@server': resolve(__dirname, 'src/server'),
        '@styles': resolve(__dirname, 'src/styles'),
        '@lib': resolve(__dirname, 'src/lib'),
      },
    },
    plugins: [
      tailwindcss(),
      cloudflare({
        viteEnvironment: { name: 'ssr' },
        // miniflare's SQLite state can't lock files on the SMB share this repo lives on (SQLITE_BUSY)
        persistState: { path: resolve(homedir(), '.cache/wrangler-state/honoboshi-news') },
      }),
      {
        name: 'ssr-tsx-reload',
        handleHotUpdate({ file, server }) {
          if (file.endsWith('.tsx')) {
            server.ws.send({ type: 'full-reload' })
            return []
          }
        },
      },
    ],
    // https://github.com/vitejs/vite/issues/8644#issuecomment-1159308803
    esbuild: {
      logOverride: { 'this-is-undefined-in-esm': 'silent' },
    },
    publicDir: '_public',
    css: {},
    server: {
      port: 8888,
      host: 'localhost',
      open: false,
    },
    build: {
      cssMinify: 'lightningcss',
      target: 'esnext',
      minify: mode === 'production',
      outDir: './public',
      emptyOutDir: true,
      sourcemap: true,
      manifest: 'vite-manifest.json',
    },
  }
})
