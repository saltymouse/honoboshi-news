import { type FC, useContext } from 'hono/jsx'
import { html, raw } from 'hono/html'
import {
  type HNComment,
  type HNStory,
  type HNUser,
  LocaleContext,
} from '@server/index.js'
import { Page } from '@layouts/page.js'
import { Comment } from '@components/comment'
import { Pagination } from '@components/pagination.js'
import { StoryList } from '@components/story-list.js'
import { formatComment } from '@lib/hn.js'
import { getTimeAsDate } from '@lib/time'

interface UserPageProps {
  isDev?: boolean
  assets?: { css: string; js: string }
  user: HNUser
  stories: HNStory[]
  comments: HNComment[]
  page: number
  pageCount: number
}

export const UserPage: FC<UserPageProps> = ({
  isDev,
  assets,
  user,
  stories,
  comments,
  page,
  pageCount,
}) => {
  const locale = useContext(LocaleContext)
  const joined = getTimeAsDate(user.created)

  return (
    <Page title={user.id} isDev={isDev} assets={assets}>
      <article class="user">
        <header class="user__header">
          <h1 class="user__name">{user.id}</h1>
          <p class="user__meta">
            {user.karma.toLocaleString(locale)} karma, joined{' '}
            <time datetime={joined.toISOString()}>
              {joined.toLocaleDateString(locale, { dateStyle: 'medium' })}
            </time>
          </p>
          {user.about && (
            <div class="user__about">{html`${raw(formatComment(user.about))}`}</div>
          )}
        </header>

        {stories.length > 0 && (
          <section>
            <h2 class="user__heading">Stories</h2>
            <StoryList stories={stories} />
          </section>
        )}

        {comments.length > 0 && (
          <section>
            <h2 class="user__heading">Comments</h2>
            <ul class="story__comments">
              {comments.map((comment) => (
                <Comment {...comment} />
              ))}
            </ul>
          </section>
        )}

        {pageCount > 0 ? (
          <Pagination
            page={page}
            pageCount={pageCount}
            getPageUrl={(n) => `/user/${user.id}?page=${n}`}
          />
        ) : (
          <p>Nothing posted yet.</p>
        )}
      </article>
    </Page>
  )
}
