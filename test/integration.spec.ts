import { beforeEach, describe, expect, it, vi } from 'vitest'
import app from '../src/server/index'

const HN = 'https://hacker-news.firebaseio.com/v0'
const time = 1700000000

const story = (id: number) => ({
  id,
  title: `Story ${id}`,
  url: 'https://example.com/post',
  by: 'alice',
  score: 5,
  descendants: 1,
  time,
  kids: [900],
})
const comment = {
  id: 900,
  by: 'bob',
  text: 'First line\n<p>&lt;script&gt;alert(1)&lt;/script&gt;',
  time,
  parent: 1,
  kids: [901],
}
const ids = Array.from({ length: 31 }, (_, i) => i + 1)

const responses: Record<string, unknown> = {
  [`${HN}/topstories.json`]: ids,
  ...Object.fromEntries(ids.map((id) => [`${HN}/item/${id}.json`, story(id)])),
  [`${HN}/item/900.json`]: comment,
  [`${HN}/user/alice.json`]: { id: 'alice', created: time, karma: 1234, submitted: [1, 900] },
}

const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
  const url = String(input)
  if (url.startsWith('https://hn.algolia.com/')) {
    const hit = {
      objectID: '42',
      title: 'Found story',
      author: 'alice',
      points: 5,
      num_comments: 3,
      created_at_i: time,
    }
    return Response.json({ hits: [hit], nbPages: 1 })
  }
  // Like the real API, unknown ids return null
  return Response.json(responses[url] ?? null)
})

const env = { ASSETS: { fetch: async () => new Response('', { status: 404 }) } }
const get = (path: string, headers = {}) => app.request(path, { headers }, env)
const countCards = (html: string) => html.split('<article class="card"').length - 1

beforeEach(() => {
  fetchMock.mockClear()
  vi.stubGlobal('fetch', fetchMock)
})

describe('pages', () => {
  it('splits the homepage into pages of 30', async () => {
    const first = await get('/')
    expect(first.status).toBe(200)
    expect(countCards(await first.text())).toBe(30)

    const second = await (await get('/?page=2')).text()
    expect(countCards(second)).toBe(1)
    expect(second).toContain('Story 31')
  })

  it('renders the saved layout setting', async () => {
    const html = await (await get('/', { Cookie: 'layout=list' })).text()
    expect(html).toMatch(/<input id="layout-list"[^>]* checked/)
  })

  it('shows a story with its comments, and keeps HN text escaped', async () => {
    const html = await (await get('/story/1')).text()
    expect(html).toContain('<meta property="og:title" content="Story 1"')
    expect(html).toContain('href="https://news.ycombinator.com/item?id=1"')
    expect(html).toContain('First line')
    expect(html).toContain('&lt;script&gt;')
    expect(html).not.toContain('<script>alert(1)')
  })

  it('shows a comment permalink, but not for a story id', async () => {
    const response = await get('/comment/900')
    expect(response.status).toBe(200)
    expect(await response.text()).toContain('href="https://news.ycombinator.com/item?id=900"')
    expect((await get('/comment/1')).status).toBe(404)
  })

  it('shows a user with their stories and comments', async () => {
    const html = await (await get('/user/alice')).text()
    expect(html).toContain('Story 1')
    expect(html).toContain('First line')
    expect((await get('/user/nobody')).status).toBe(404)
  })

  it('searches Algolia, but only with a query', async () => {
    await get('/search')
    expect(fetchMock).not.toHaveBeenCalled()

    const html = await (await get('/search?q=hono+css')).text()
    expect(String(fetchMock.mock.calls[0][0])).toContain('query=hono+css')
    expect(html).toContain('Found story')
  })

  it('returns 404 for unknown pages and stories', async () => {
    expect((await get('/story/12345')).status).toBe(404)
    expect((await get('/story/abc')).status).toBe(404)
    expect((await get('/nope')).status).toBe(404)
  })
})

describe('GET /api/comment/:id', () => {
  it('sends the comment as a Datastar patch', async () => {
    const response = await get('/api/comment/900')
    expect(response.headers.get('content-type')).toContain('text/event-stream')

    const lines = (await response.text()).trim().split('\n')
    expect(lines[0]).toBe('event: datastar-patch-elements')
    expect(lines[1]).toBe('data: selector #comment-900')
    // Datastar drops lines without the prefix, which would cut the comment short
    expect(lines.length).toBeGreaterThan(3)
    for (const line of lines.slice(2)) expect(line).toMatch(/^data: elements /)
  })

  it('returns 404 for an unknown comment', async () => {
    expect((await get('/api/comment/12345')).status).toBe(404)
  })
})
