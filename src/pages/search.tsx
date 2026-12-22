import { type FC } from 'hono/jsx'
import { type HNStory } from '@server/index.js'
import { Page } from '@layouts/page.js'
import { StoryList } from '@components/story-list.js'
import { Pagination } from '@components/pagination.js'

interface SearchPageProps {
  isDev?: boolean
  assets?: { css: string; js: string }
  query: string
  stories: HNStory[]
  page: number
  pageCount: number
}

export const SearchPage: FC<SearchPageProps> = ({
  isDev,
  assets,
  query,
  stories,
  page,
  pageCount,
}) => (
  <Page
    title={query ? `Search: ${query}` : 'Search'}
    query={query}
    isDev={isDev}
    assets={assets}
  >
    <>
      <h1 class="sr-only">Search results</h1>

      {stories.length ? (
        <>
          <StoryList stories={stories} />
          <Pagination
            page={page}
            pageCount={pageCount}
            getPageUrl={(n) => `/search?${new URLSearchParams({ q: query, page: `${n}` })}`}
          />
        </>
      ) : (
        <p>{query ? `No stories found for "${query}".` : 'Type something to search for.'}</p>
      )}
    </>
  </Page>
)
