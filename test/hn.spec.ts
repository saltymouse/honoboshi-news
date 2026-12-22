import { describe, expect, it } from 'vitest'
import { formatComment, hitToStory, parsePage } from '../src/lib/hn'

describe('parsePage', () => {
  it.each([
    [undefined, 1],
    ['', 1],
    ['abc', 1],
    ['-3', 1],
    ['0', 1],
    ['2', 2],
    ['2.9', 2],
    ['999', 17],
    ['Infinity', 17],
  ])('%s -> %i', (value, expected) => {
    expect(parsePage(value, 17)).toBe(expected)
  })
})

describe('hitToStory', () => {
  const hit = {
    objectID: '42',
    title: 'A story',
    url: 'https://example.com/a',
    author: 'someone',
    points: 5,
    num_comments: 3,
    created_at_i: 1700000000,
  }

  it('maps a search hit to a story', () => {
    expect(hitToStory(hit)).toEqual({
      id: 42,
      title: 'A story',
      url: 'https://example.com/a',
      by: 'someone',
      score: 5,
      descendants: 3,
      time: 1700000000,
    })
  })

  it('handles missing counts and malformed URLs', () => {
    const story = hitToStory({ ...hit, url: 'http://', points: null, num_comments: null })
    expect(story).toMatchObject({ url: undefined, score: 0, descendants: 0 })
  })
})

describe('formatComment', () => {
  it('keeps escaped HTML escaped', () => {
    expect(formatComment('&lt;script&gt;alert(1)&lt;/script&gt;')).not.toContain('<script>')
  })
})
