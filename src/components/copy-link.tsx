import { type FC } from 'hono/jsx'
import { useSymbol } from '@layouts/page'

/** Copies the full URL of a path. The click is handled in src/client/index.ts */
export const CopyLink: FC<{ path: string }> = ({ path }) => (
  <button type="button" class="copy-link" value={path} title="Copy link">
    {useSymbol('link')}
    <span class="copy-link__label sr-only" aria-live="polite">
      Copy link
    </span>
  </button>
)
