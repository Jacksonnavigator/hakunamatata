# Prerendering, sitemap and hosting rules

The public site is prerendered at build time: every public route is a real HTML file with its content,
title, meta description, canonical link, Open Graph and Twitter tags and JSON-LD already in place. The
browser then hydrates that HTML into the normal React app.

## Build

`npm run build` (client part):

1. `vite build`: the browser bundle in `client/dist`.
2. `vite build --ssr src/entry-server.tsx`: a server-render bundle in `client/dist-ssr` (git-ignored).
3. `node scripts/prerender.mjs`:
   - Starts its own API instance (no `--watch`, port `PRERENDER_API_PORT`, default 4200), or uses `API_URL`.
   - Gets the route list from `GET /api/seo/routes`. That list comes from `server/src/seo/publicRoutes.ts`:
     the static pages (`/rate-guide` only when `SHOW_PRICES` is on), published tours and posts, published`n     legal and client-text Page rows (`/about`, `/camping-safaris`, ...), and all parks and Kilimanjaro routes.
     The sitemap is built from the same list, and a server test checks that the two are identical.
   - Renders each route with React Router's static router, collects `<head>` tags with react-helmet-async,
     and resolves data with React Query. It repeats the render until no query is left pending, then embeds
     the data in the page so the browser's first render uses the same data.
   - Fails the build, without writing the page, if the API is unreachable, any API request fails, or a
     page has no `<h1>`, a loading skeleton, a missing title, description, canonical or `og:image`, or
     invalid JSON-LD.
   - Scans every written page for prices while `SHOW_PRICES` is off (money amounts, `Offer`, `price*``n     JSON-LD fields) and fails the build on any hit.`n   - Writes `index.html` (home), `<route>/index.html`, `404.html`, `sitemap.xml` and `robots.txt`. It keeps
     the untouched Vite page as the app shell (`spa-fallback.html`, noindex) and copies it to `admin/`,
     `search/`, `newsletter/unsubscribe/` and `book/confirmation/`.

With prices hidden it also writes `_redirects` (`/rate-guide /plan-my-safari 301`, the format Netlify and`nCloudflare Pages read) and a `rate-guide/index.html` meta-refresh page for hosts that ignore that file.`n`n## Noindex pages`n`nPaths listed in the `## Noindex until confirmed` section of `CONTENT_TODO.md` are still prerendered, but get`n`<meta name="robots" content="noindex">` and are left out of `sitemap.xml`. `robots.txt` disallows `/admin`,`n`/search`, `/book/confirmation` and `/newsletter/unsubscribe` and points to the sitemap.`n`n## Build environment`n`nThe build reads the server `.env` (`SHOW_PRICES`, company details, database). Build with the same settings as`nthe running site, or the HTML will show different data until the browser revalidates it.`n`nWith prices hidden it also writes `_redirects` (`/rate-guide /plan-my-safari 301`, the format Netlify and
Cloudflare Pages read) and a `rate-guide/index.html` meta-refresh page for hosts that ignore that file.

## Noindex pages

Paths listed in the `## Noindex until confirmed` section of `CONTENT_TODO.md` are still prerendered, but get
`<meta name="robots" content="noindex">` and are left out of `sitemap.xml`. `robots.txt` disallows `/admin`,
`/search`, `/book/confirmation` and `/newsletter/unsubscribe` and points to the sitemap.

## Build environment

The build reads the server `.env` (`SHOW_PRICES`, company details, database). Build with the same settings as
the running site, or the HTML shows different data until the browser revalidates it.

Set `SITE_URL` (for example `https://www.example.com`) for production builds. It is used for canonical, Open
Graph, JSON-LD and sitemap URLs. Without it, the build warns and uses the fallback in `client/src/config/site.ts`.

## Hydration rules

- The browser hydrates only when the URL is the prerendered one: the same path and no query string
  (tracking parameters such as `utm_*` and `gclid` are ignored). Filter, prefill and pagination URLs render
  from scratch instead, because their content differs from the prerendered HTML.
- Anything that depends on the current date, the time zone or browser APIs renders a fixed value first and
  updates after mount (`useMounted`): the footer year, the planner months, date-input minimums and the print
  date. Below-the-fold card images are added after hydration (`<Img deferred>`).
- `main.tsx` logs any hydration mismatch as `[hydration] ...`. `scripts/check-pages.mjs` treats it as a failure.
- Prerendered data is used unchanged for hydration (no refetch on mount, `holdRefetchUntilHydrated`). Once the
  page has hydrated, `<AfterHydration />` (in the layout's Suspense boundary) revalidates every query once in
  the background, so admin edits made since the build (a new tour on `/safaris`, contact details) appear on
  the next visit. Refetching earlier triggers React error #421 (an update reaching a boundary still hydrating).

## Unknown URLs on a static host

A static host has no router. It can only look for a file:

- `/safaris/serengeti-6-day-safari` → `safaris/serengeti-6-day-safari/index.html` (200).
- `/admin/...`, `/search`, `/newsletter/unsubscribe`, `/book/confirmation/...` → no file for every possible
  URL, so the host must rewrite these prefixes to the app shell (200), which renders them in the browser.
- Anything else → `404.html` with HTTP status 404. The page says "Page not found" and is noindex. The app
  does not hydrate it as a different page: for an unknown URL it renders the router's Not Found route.
- A newly published tour has no file until the next build. Until then its URL returns the 404 page.

Hosts that serve `index.html` for every unknown URL (the "SPA fallback" setting) would answer 200 with the
home page HTML. The app still corrects itself in the browser, because the embedded path does not match. But
crawlers see a soft 404, so do not enable that setting. Use the 404 rule above.

## Caching and compression

| Path | Cache-Control |
|---|---|
| `/assets/*` (hashed file names) | `public, max-age=31536000, immutable` |
| `*.html` | `no-cache` (always revalidate, so a new build shows at once) |
| `/images/*` (not hashed) | `public, max-age=604800` |
| everything else (`sitemap.xml`, `robots.txt`, favicon) | `public, max-age=3600` |

Compress HTML, JS, CSS, SVG, JSON, XML and text with Brotli (gzip as fallback).

`scripts/serve-dist.mjs` implements exactly these rules with no dependencies. The page checker and
Lighthouse run against it: `node scripts/serve-dist.mjs --port=4173` (proxies `/api` to the API on 4000).

## End-to-end tests on the build

`E2E_DIST=1` makes the e2e suites (`scripts/lib/e2e-stack.mjs`) serve `client/dist` with `serve-dist.mjs`
instead of the Vite dev server. Run `npm run build` first.
