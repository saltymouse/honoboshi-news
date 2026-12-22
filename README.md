# Honoboshi News

An unofficial Hacker News reader. A proof of concept for building a full website with
[Hono](https://hono.dev/) and [Datastar](https://data-star.dev/) on Cloudflare Pages.

## Develop

```sh
npm install
npm run dev      # http://localhost:8888
npm run lint
npm test
```

## Deploy

```sh
npx wrangler login
npm run deploy
```

Live at https://honoboshi-news.pages.dev. Pushing to GitHub does not deploy.

It's a Cloudflare Pages project, with the server bundle copied in as `_worker.js`. Pages ignores
`wrangler.jsonc`, so the compatibility date and the `nodejs_compat` flag are set on the project.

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
- HN text is already escaped HTML. Don't decode it before rendering.
- Settings are radio buttons. CSS applies them with `:has(:checked)`, and a cookie remembers them
  for the server.
- Visited stories, collapsing comments and the grid pattern are CSS and HTML only. The reasons
  for the odd parts are in comments in `src/styles`.
- `npm run build` runs `vite build` twice on purpose. The server bundle includes the client's
  manifest, but is built first, so the second run picks up the real file names.
- `robots.txt` blocks all crawlers.

## Known issues

- `test/unit.spec.ts` and `test/integration.spec.ts` don't start: Vitest is missing the path
  aliases from `vite.config.js`.
