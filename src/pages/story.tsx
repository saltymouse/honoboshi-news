import { type FC } from 'hono/jsx'
import { type HNStory, type HNComment } from '@server/index.js'
import { Page } from '@layouts/page.js'
import { printDisplayUrl } from '@lib/hn.js'
import { Comment } from '@src/components/comment'
import { CopyLink } from '@components/copy-link'

interface StoryPageProps {
  isDev?: boolean
  assets?: { css: string; js: string }
  story: HNStory
  comments?: HNComment[]
}

export const StoryPage: FC<StoryPageProps> = ({
  isDev,
  assets,
  story,
  comments,
}) => {
  return (
    <Page title={story.title} isDev={isDev} assets={assets}>
      <article class="story">
        <header class="story__header">
          <h1 class="story__title">{story.title}</h1>

          <div class="story__meta">
            {story.url ? (
              <a class="story__url" href={story.url}>
                {printDisplayUrl(story.url)}
              </a>
            ) : null}

            <CopyLink path={`/story/${story.id}`} />

            <a
              class="story__url"
              href={`https://news.ycombinator.com/item?id=${story.id}`}
            >
              View on HN
            </a>
          </div>
        </header>

        <ul class="story__comments">
          {comments?.map(({ id, parent, text, by, time, kids }) => (
            <Comment
              id={id}
              parent={parent}
              text={text}
              by={by}
              time={time}
              kids={kids}
            />
          ))}
        </ul>
      </article>
    </Page>
  )
}
