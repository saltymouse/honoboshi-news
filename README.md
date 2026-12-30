<p align="center">
  <a href="https://honoboshi-news.xibalba.workers.dev">
    <img src="_public/og.png" alt="A smiling clay flame with a star on its forehead, next to the name Honoboshi News" width="600">
  </a>
</p>

# Honoboshi News

An unofficial Hacker News reader. A proof of concept for building a full website with
[Hono](https://hono.dev/) and [Datastar](https://data-star.dev/) on Cloudflare Workers.

## Develop

```sh
bun install
bun run dev      # http://localhost:8888
bun run lint
bun run test     # not `bun test`, which skips Vitest
```

## Deploy

```sh
bunx cf auth login
bun run deploy
```

Live at https://honoboshi-news.xibalba.workers.dev. Pushing to GitHub does not deploy.

The Worker is configured in `cloudflare.config.ts`. To check a deploy without publishing:

```sh
bun run build && bunx cf deploy --prebuilt --dry-run
```

## Routes

| Route | |
|---|---|
| `/` | Top stories, `?page=` |
| `/search` | Story search, `?q=` and `?page=` |
| `/story/:id` | Story and comments |
| `/comment/:id` | One comment and its replies |
| `/user/:id` | Profile, stories and comments, `?page=` |
| `/api/comment/:id` | Comment as a Datastar patch, used by "Load comment" |

## Layout

```
src/server      routes and data fetching
src/pages       one component per page
src/layouts     HTML shell, header, footer, site name and metadata
src/components  shared components
src/styles      Tailwind with BEM class names, one file per block
src/client      browser script: Datastar, copy link, saving settings
src/lib         helpers
```

## Notes

- Pages are rendered on the server. Datastar only loads replies.
- Data comes from the [HN API](https://github.com/HackerNews/API). Search uses
  [Algolia](https://hn.algolia.com/api), because the HN API has none.
- Cloudflare caches HN API responses for a minute, so scores and new comments can lag a little.
- HN text is already escaped HTML. Don't decode it before rendering.
- Settings are radio buttons. CSS applies them with `:has(:checked)`, and a cookie remembers them
  for the server.
- Visited stories, collapsing comments and the grid pattern are CSS and HTML only. The reasons
  for the odd parts are in comments in `src/styles`.
- `bun run build` runs `vite build` twice on purpose. The server bundle includes the client's
  manifest, but is built first, so the second run picks up the real file names.
- `robots.txt` blocks search engines but lets link preview bots in.
- Link previews use `_public/og.png`. Its address is built from `SITE_URL` in `src/layouts/page.tsx`.
