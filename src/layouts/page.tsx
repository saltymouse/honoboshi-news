import type { FC, PropsWithChildren } from 'hono/jsx'
import { html, raw } from 'hono/html'
import { Settings } from '@components/settings'
import chatSvg from '@phosphor-icons/core/assets/duotone/chat-duotone.svg?raw'
import outSvg from '@phosphor-icons/core/assets/duotone/arrow-square-out-duotone.svg?raw'
import caretUpSvg from '@phosphor-icons/core/assets/duotone/caret-up-duotone.svg?raw'
import gearSvg from '@phosphor-icons/core/assets/duotone/gear-six-duotone.svg?raw'
import houseSvg from '@phosphor-icons/core/assets/duotone/house-duotone.svg?raw'
import searchSvg from '@phosphor-icons/core/assets/duotone/magnifying-glass-duotone.svg?raw'
import linkSvg from '@phosphor-icons/core/assets/duotone/link-simple-duotone.svg?raw'

const SITE_NAME = 'Honoboshi News'
const SITE_URL = 'https://honoboshi-news.xibalba.workers.dev'
const TECH_STACK = 'Hono, Datastar, Tailwind CSS, Vite, Cloudflare Workers'
const SITE_DESCRIPTION = `An unofficial Hacker News reader. This is a proof of concept built with ${TECH_STACK}.`

// Not built yet: Top, New, Show, Ask, Jobs, My Feed
const NAV_LINKS = [{ label: 'Home', href: '/', icon: houseSvg }]

interface PageProps {
  /** Leave out on the homepage to show only the site name */
  title?: string
  signals?: Record<string, unknown>
  /** Current search, shown in the header's search box */
  query?: string
  isDev?: boolean
  assets?: { css: string; js: string }
}

function sizeSvg(svg: string, size: number = 20) {
  return svg.replace('<svg ', `<svg width="${size}" height="${size}" `)
}

function stripSvg(svg: string) {
  return svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace('</svg>', '')
}

export function useSymbol(id: string) {
  return html`<svg
    width="20"
    height="20"
    fill="currentColor"
    aria-hidden="true"
  >
    <use href="#${id}" />
  </svg>`
}

export const Page: FC<PropsWithChildren<PageProps>> = ({
  title,
  signals = {},
  query,
  isDev = false,
  assets,
  children,
}) => {
  // In dev, Vite serves the source file directly
  // In production, use the built assets (with content hash for caching)
  const cssPath =
    assets?.css || (isDev ? '/src/styles/main.css' : '/client/assets/index.css')
  const jsPath =
    assets?.js || (isDev ? '/src/client/index.ts' : '/client/assets/index.js')

  return (
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{title ? `${title} | ${SITE_NAME}` : SITE_NAME}</title>
        <meta name="description" content={SITE_DESCRIPTION} />
        <meta name="generator" content={TECH_STACK} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title ?? SITE_NAME} />
        <meta property="og:description" content={SITE_DESCRIPTION} />
        {/* Link previews need the full address */}
        <meta property="og:image" content={`${SITE_URL}/og.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta
          property="og:image:alt"
          content={`A smiling clay flame with a star on its forehead, next to the name ${SITE_NAME}`}
        />
        <meta name="twitter:card" content="summary_large_image" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="stylesheet" href={cssPath} />
        {html`<style>
          body {
            background-color: #1c1917;
            color: #fff;
          }
        </style>`}
      </head>

      <body>
        {html`${raw(
          `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">
            <symbol id="chat" viewBox="0 0 256 256">
              ${stripSvg(chatSvg)}
            </symbol>
            <symbol id="up" viewBox="0 0 256 256">
              ${stripSvg(caretUpSvg)}
            </symbol>
            <symbol id="out" viewBox="0 0 256 256">
              ${stripSvg(outSvg)}
            </symbol>
            <symbol id="link" viewBox="0 0 256 256">
              ${stripSvg(linkSvg)}
            </symbol>
          </svg>`,
        )}`}

        <header class="header">
          <div class="header__inner">
            <a href="/" class="header__logo">
              {SITE_NAME}
            </a>

            <form class="header__search" action="/search" role="search">
              <input
                class="header__search-input"
                type="search"
                name="q"
                value={query}
                placeholder="Search stories"
                aria-label="Search stories"
                required
              />
              <button class="header__search-button" aria-label="Search">
                {html`${raw(sizeSvg(searchSvg))}`}
              </button>
            </form>

            <nav class="header__nav" aria-label="Main">
              {NAV_LINKS.map(({ label, href, icon }, i) => (
                <a
                  class="header__link"
                  href={href}
                  aria-current={i === 0 ? 'page' : undefined}
                >
                  {html`${raw(sizeSvg(icon))}`}
                  <span class="header__label">{label}</span>
                </a>
              ))}
              <button
                type="button"
                class="header__link"
                popovertarget="settings"
              >
                {html`${raw(sizeSvg(gearSvg))}`}
                <span class="header__label">Settings</span>
              </button>
            </nav>
            <Settings />
          </div>
        </header>

        <main id="root" data-signals={JSON.stringify(signals)}>
          {children}
        </main>

        <footer class="footer">
          <div class="footer__inner">
            <p>
              <a href="/" class="footer__logo">
                {SITE_NAME}
              </a>{' '}
              <span class="footer__tagline">Hacker News on Hono + Datastar</span>
            </p>

            <nav class="footer__nav" aria-label="Footer">
              {NAV_LINKS.map(({ label, href }) => (
                <a class="footer__link" href={href}>
                  {label}
                </a>
              ))}
            </nav>
          </div>
        </footer>

        <script type="module" src={jsPath}></script>
      </body>
    </html>
  )
}
