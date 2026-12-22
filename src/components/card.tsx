import type { FC, PropsWithChildren } from 'hono/jsx'
import { type HNStory } from '@src/server'
import { useSymbol } from '@layouts/page'
import { getTimeAsDate, printTimeAgo } from '@src/lib/time'
import { printDisplayUrl } from '@src/lib/hn'

export const Card: FC<PropsWithChildren<HNStory>> = ({
  id,
  title,
  url,
  // by,
  score,
  descendants,
  time,
}) => {
  return (
    <article class="card">
      <header class="card__header">
        {url && (
          <a href={url} class="card__domain" rel="noopener" target="_blank">
            {useSymbol('out')}
            <span class="truncate">{printDisplayUrl(url)}</span>
          </a>
        )}

        <h2 class="card__title">
          <a href={`story/${id}`}>
            {title}
            {url && <span class="card__domain-color" aria-hidden="true" />}
          </a>
        </h2>
      </header>

      <footer class="card__footer">
        <span class="card__score">
          {useSymbol('up')}
          {score}
        </span>

        <span class="card__comments">
          {useSymbol('chat')}
          {descendants}
        </span>

        <time class="card__time" datetime={getTimeAsDate(time).toISOString()}>
          {printTimeAgo(time)}
        </time>
      </footer>
    </article>
  )
}
