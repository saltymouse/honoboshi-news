import { type FC, useContext } from 'hono/jsx'
import { useSymbol } from '@layouts/page'
import { CopyLink } from '@components/copy-link'
import { formatComment } from '@src/lib/hn'
import { getTimeAsDate, printTimeAgo } from '@src/lib/time'
import { html, raw } from 'hono/html'
import { HNComment } from '@src/server'
import { LocaleContext } from '@src/server'

export const Comment: FC<HNComment> = ({ id, time, text, by, kids }) => {
  const locale = useContext(LocaleContext)

  return (
    <li class="comment">
      <details class="comment__details" open>
        <summary class="comment__header">
          <cite class="comment__by">
            {by ? <a href={`/user/${by}`}>{by}</a> : '[deleted]'}
          </cite>

          <a class="comment__permalink" href={`/comment/${id}`}>
            <time
              class="comment__time"
              datetime={getTimeAsDate(time).toISOString()}
              title={new Intl.DateTimeFormat('ja-JP').format(new Date(time * 1000))}
            >
              {printTimeAgo(time, locale)}
            </time>
          </a>

          <CopyLink path={`/comment/${id}`} />
        </summary>

        <section class="comment__text">{html`${raw(formatComment(text ?? ''))}`}</section>

        {/* Kids */}
        {kids?.length ? (
          <ul>
            {kids.map((kid) => {
              return (
                <li id={`comment-${kid}`} class="comment">
                  <button
                    type="button"
                    class="comment__load"
                    data-on:click={`@get("/api/comment/${kid}")`}
                  >
                    {useSymbol('chat')}
                    Load comment
                  </button>
                </li>
              )
            })}
          </ul>
        ) : null}
      </details>
    </li>
  )
}
