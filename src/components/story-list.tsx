import { type FC } from 'hono/jsx'
import { type HNStory } from '@src/server'
import { Card } from '@components/card'

export const StoryList: FC<{ stories: HNStory[] }> = ({ stories }) => (
  <ul class="cards">
    {stories.map((story) => (
      <li key={story.id}>
        <Card {...story} />
      </li>
    ))}
  </ul>
)
