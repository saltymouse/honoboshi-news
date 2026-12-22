import { Hono } from 'hono'
import { createContext } from 'hono/jsx'
import { contextStorage } from 'hono/context-storage'
import { cors } from 'hono/cors'
import { html } from 'hono/html'
import { type SSEMessage, streamSSE } from 'hono/streaming'
import { HomePage } from '@pages/home.js'
import { StoryPage } from '@pages/story.js'
import { SearchPage } from '@pages/search.js'
import { CommentPage } from '@pages/comment.js'
import { UserPage } from '@pages/user.js'
// Import manifest at build time
// (placeholder exists before build, real manifest after client build)
import manifestJson from '../../public/client/vite-manifest.json'
import { Comment } from '@src/components/comment'
import { type AlgoliaHit, hitToStory, parsePage } from '@src/lib/hn'

const STORIES_PER_PAGE = 30
// Algolia only returns the first 1000 results of a search
const MAX_SEARCH_PAGES = Math.ceil(1000 / STORIES_PER_PAGE)

export const LocaleContext = createContext('en')

/**
 * Return the priority language from Accept-Language header string
 *
 * @param acceptLang Accept-Language header e.g. "ja,en-US;q=0.9,en;q=0.8"
 * @returns
 */
function getAcceptLang(acceptLang?: string) {
  console.log('acc', acceptLang)
  console.log('acc', acceptLang?.split(',')[0])
  return acceptLang?.split(',')[0]
}

type Bindings = {
  ASSETS: Fetcher
  NODE_ENV?: string
}

interface ViteManifest {
  'index.html'?: {
    file: string
    css?: string[]
  }
}

export interface HNStory {
  id: number
  title: string
  url?: string
  by: string
  score: number
  descendants: number
  time: number
  kids?: number[]
}

export interface HNComment {
  id: number
  by: string
  text: string
  kids?: number[]
  time: number
  parent: number
}

export interface HNUser {
  id: string
  created: number
  karma: number
  about?: string
  submitted?: number[]
}

const manifest: ViteManifest = manifestJson

// Cache the computed asset paths
let cachedAssets: { css: string; js: string } | null = null

function sseMessage({
  fragment,
  selector,
}: {
  fragment: string
  selector?: string
}): SSEMessage {
  let data = ''
  if (selector) data += `selector ${selector}\n`
  // Datastar drops any line that doesn't start with the key
  data += fragment.replace(/^/gm, 'elements ')
  return { event: 'datastar-patch-elements', data }
}

/** Fetch a story or comment. The API returns null for unknown ids */
async function fetchItem<T>(id: string | number): Promise<T | null> {
  const res = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`)
  return res.json()
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('/api/*', cors())
// Lets components read the request, e.g. the settings cookies
app.use(contextStorage())

/**
 * Main page - server-rendered JSX
 */
app.get('/', async (c) => {
  const isDev = import.meta.env.DEV
  const lang = getAcceptLang(c.req.header('Accept-Language'))

  const ids: number[] = await fetch(
    'https://hacker-news.firebaseio.com/v0/topstories.json',
  ).then((res) => res.json())

  const pageCount = Math.ceil(ids.length / STORIES_PER_PAGE)
  const page = parsePage(c.req.query('page'), pageCount)
  const start = (page - 1) * STORIES_PER_PAGE

  const results = await Promise.allSettled(
    ids
      .slice(start, start + STORIES_PER_PAGE)
      .map((id) =>
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(
          (r) => r.json() as Promise<HNStory>,
        ),
      ),
  )
  const stories = results
    .filter(
      // The API returns null for some removed items
      (r): r is PromiseFulfilledResult<HNStory> =>
        r.status === 'fulfilled' && r.value !== null,
    )
    .map((r) => r.value)

  const assets = isDev ? undefined : getAssetPaths()

  return c.html(
    html`<!DOCTYPE html>${(
        <LocaleContext value={lang}>
          <HomePage
            isDev={isDev}
            assets={assets}
            stories={stories}
            page={page}
            pageCount={pageCount}
          />
        </LocaleContext>
      )}`,
  )
})

/**
 * Story search, using Algolia's HN API because the official one has no search
 */
app.get('/search', async (c) => {
  const isDev = import.meta.env.DEV
  const lang = getAcceptLang(c.req.header('Accept-Language')) ?? 'en'
  const query = c.req.query('q')?.trim() ?? ''
  const page = parsePage(c.req.query('page'), MAX_SEARCH_PAGES)

  let stories: HNStory[] = []
  let pageCount = 0

  if (query) {
    const params = new URLSearchParams({
      query,
      tags: 'story',
      queryType: 'prefixNone',
      hitsPerPage: `${STORIES_PER_PAGE}`,
      page: `${page - 1}`,
    })
    const res = await fetch(`https://hn.algolia.com/api/v1/search?${params}`)
    if (!res.ok) return c.text('Search is unavailable right now', 502)

    const results: { hits: AlgoliaHit[]; nbPages: number } = await res.json()
    stories = results.hits.map(hitToStory)
    pageCount = results.nbPages
  }

  const assets = isDev ? undefined : getAssetPaths()

  return c.html(
    html`<!DOCTYPE html>${(
        <LocaleContext value={lang}>
          <SearchPage
            isDev={isDev}
            assets={assets}
            query={query}
            stories={stories}
            page={page}
            pageCount={pageCount}
          />
        </LocaleContext>
      )}`,
  )
})

/**
 * Permalink page for a comment and its replies
 */
app.get('/comment/:id{[0-9]+}', async (c) => {
  const isDev = import.meta.env.DEV
  const lang = getAcceptLang(c.req.header('Accept-Language')) ?? 'en'

  const comment = await fetchItem<HNComment>(c.req.param('id'))
  // Deleted comments have no text, and stories have no parent
  if (!comment?.text || !comment.parent) return c.notFound()

  const parent = await fetchItem<HNStory | HNComment>(comment.parent)
  const assets = isDev ? undefined : getAssetPaths()

  return c.html(
    html`<!DOCTYPE html>${(
        <LocaleContext value={lang}>
          <CommentPage
            isDev={isDev}
            assets={assets}
            comment={comment}
            parent={parent}
          />
        </LocaleContext>
      )}`,
  )
})

/**
 * User profile with their latest stories and comments
 */
app.get('/user/:id{[\\w-]+}', async (c) => {
  const isDev = import.meta.env.DEV
  const lang = getAcceptLang(c.req.header('Accept-Language')) ?? 'en'

  const user: HNUser | null = await fetch(
    `https://hacker-news.firebaseio.com/v0/user/${c.req.param('id')}.json`,
  ).then((r) => r.json())
  if (!user) return c.notFound()

  const submitted = user.submitted ?? []
  const pageCount = Math.ceil(submitted.length / STORIES_PER_PAGE)
  const page = parsePage(c.req.query('page'), pageCount)
  const start = (page - 1) * STORIES_PER_PAGE

  const results = await Promise.allSettled(
    submitted
      .slice(start, start + STORIES_PER_PAGE)
      .map((id) => fetchItem<HNStory | HNComment>(id)),
  )
  const items = results.flatMap((r) =>
    r.status === 'fulfilled' && r.value ? [r.value] : [],
  )

  const assets = isDev ? undefined : getAssetPaths()

  return c.html(
    html`<!DOCTYPE html>${(
        <LocaleContext value={lang}>
          <UserPage
            isDev={isDev}
            assets={assets}
            user={user}
            // Deleted items have neither a title nor text
            stories={items.filter((item) => 'title' in item)}
            comments={items.filter(
              (item): item is HNComment => !('title' in item) && 'text' in item,
            )}
            page={page}
            pageCount={pageCount}
          />
        </LocaleContext>
      )}`,
  )
})

/**
 * Comment fragment for the "Load comment" buttons
 */
app.get('/api/comment/:id{[0-9]+}', async (c) => {
  const id = c.req.param('id')
  const comment = await fetchItem<HNComment>(id)
  if (!comment) return c.notFound()

  return streamSSE(c, async (stream) => {
    await stream.writeSSE(
      sseMessage({
        fragment: (<Comment {...comment} />).toString(),
        selector: `#comment-${id}`,
      }),
    )
    await stream.close()
  })
})

app.get('/story/:id', async (c) => {
  const lang = getAcceptLang(c.req.header('Accept-Language'))
  const id = c.req.param('id')
  const isDev = import.meta.env.DEV

  const story: HNStory = await fetch(
    `https://hacker-news.firebaseio.com/v0/item/${id}.json`,
  ).then((r) => r.json())

  const comments = await Promise.allSettled(
    (story.kids ?? [])
      .slice(0, 20)
      .map((id) =>
        fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`).then(
          (r) => r.json() as Promise<HNComment>,
        ),
      ),
  ).then((results) =>
    results
      .filter(
        (r): r is PromiseFulfilledResult<HNComment> => r.status === 'fulfilled',
      )
      .map((r) => r.value),
  )

  const assets = isDev ? undefined : getAssetPaths()

  return c.html(
    html`<!DOCTYPE html>${(
        <LocaleContext value={lang}>
          <StoryPage
            assets={assets}
            story={story}
            comments={comments}
            isDev={isDev}
          />
        </LocaleContext>
      )}`,
  )
})

/**
 * Serve static assets (frontend)
 */
app.all('*', (c) => {
  if (!c.env?.ASSETS) {
    // In dev mode, let Vite handle static assets
    return c.notFound()
  }

  return c.env.ASSETS.fetch(c.req.raw)
})

export default app

function getAssetPaths(): { css: string; js: string } {
  if (cachedAssets) return cachedAssets

  // Use imported manifest (embedded at build time)
  const entry = manifest['index.html']
  if (entry) {
    cachedAssets = {
      js: `/${entry.file}`,
      css: entry.css?.[0] ? `/${entry.css?.[0]}` : '',
    }
    return cachedAssets
  }

  // Fallback if manifest is empty (shouldn't happen in production)
  return { css: '/client/assets/index.css', js: '/client/assets/index.js' }
}
