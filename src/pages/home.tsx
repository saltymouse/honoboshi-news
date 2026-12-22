import { type FC } from 'hono/jsx'
import { type HNStory } from '../server/index.js'
import { Page } from '../layouts/page.js'
import { StoryList } from '../components/story-list.js'
import { Pagination } from '../components/pagination.js'

interface HomePageProps {
  isDev?: boolean
  assets?: { css: string; js: string }
  stories: HNStory[]
  page: number
  pageCount: number
}

export const HomePage: FC<HomePageProps> = ({
  isDev,
  assets,
  stories,
  page,
  pageCount,
}) => (
  <Page isDev={isDev} assets={assets}>
    <>
      <h1 class="sr-only">Trending Stories</h1>

      <StoryList stories={stories} />
      <Pagination
        page={page}
        pageCount={pageCount}
        getPageUrl={(n) => `/?page=${n}`}
      />
    </>
  </Page>
)
