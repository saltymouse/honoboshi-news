import { type FC } from 'hono/jsx'
import { type HNComment, type HNStory } from '@server/index.js'
import { Page } from '@layouts/page.js'
import { Comment } from '@components/comment'

interface CommentPageProps {
  isDev?: boolean
  assets?: { css: string; js: string }
  comment: HNComment
  /** The story or comment this one replies to */
  parent: HNStory | HNComment | null
}

export const CommentPage: FC<CommentPageProps> = ({
  isDev,
  assets,
  comment,
  parent,
}) => (
  <Page title={`Comment by ${comment.by}`} isDev={isDev} assets={assets}>
    <article class="story">
      <header class="story__header">
        <h1 class="story__title">Comment by {comment.by}</h1>

        <div class="story__meta">
          {parent && 'title' in parent ? (
            <a class="story__url" href={`/story/${parent.id}`}>
              {parent.title}
            </a>
          ) : (
            <a class="story__url" href={`/comment/${comment.parent}`}>
              View parent comment
            </a>
          )}

          <a
            class="story__url shrink-0"
            href={`https://news.ycombinator.com/item?id=${comment.id}`}
          >
            View on HN
          </a>
        </div>
      </header>

      <ul class="story__comments">
        <Comment {...comment} />
      </ul>
    </article>
  </Page>
)
