import type { HNStory } from '@src/server'

/** Wrap the first paragraph in a <p>. HN already escapes the text, so never decode it */
export function formatComment(text: string) {
  const endOfFirstP = text.indexOf('<p>')
  const firstP = text.substring(0, endOfFirstP)
  const otherP = text.substring(endOfFirstP, text.length)

  return `<p>${firstP}</p>${otherP}`
}

export function printDisplayUrl(url: string) {
  return new URL(url).hostname.replace('www.', '')
}

/** Turn a raw `?page=` value into a page number between 1 and pageCount */
export function parsePage(value: string | undefined, pageCount: number) {
  const page = Math.trunc(Number(value)) || 1
  return Math.max(1, Math.min(page, pageCount))
}

export interface AlgoliaHit {
  objectID: string
  title: string
  url?: string
  author: string
  points: number | null
  num_comments: number | null
  created_at_i: number
}

/** Convert an Algolia search hit to the shape the official HN API uses */
export function hitToStory(hit: AlgoliaHit): HNStory {
  return {
    id: Number(hit.objectID),
    title: hit.title,
    // Some old stories have a malformed URL, which would break the card
    url: hit.url && URL.canParse(hit.url) ? hit.url : undefined,
    by: hit.author,
    score: hit.points ?? 0,
    descendants: hit.num_comments ?? 0,
    time: hit.created_at_i,
  }
}
