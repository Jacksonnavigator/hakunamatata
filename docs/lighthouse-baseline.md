# Lighthouse baseline (end of Phase 2)

Recorded 2026-12-05 to measure later work against. Nothing has been fixed yet.

- **Tool:** Lighthouse 13.7.0 via `npx` (not a project dependency), local Chrome, headless
- **Target:** production build served by `vite preview` (port 4173), API from `server/dist`, SQLite seed data
- **Pages:** Home `/` and tour page `/safaris/serengeti-6-day-safari`
- **Modes:** mobile (default throttling) and desktop (`--preset=desktop`)

## Scores

| Page | Mode | Performance | Accessibility | Best Practices | SEO |
|---|---|---:|---:|---:|---:|
| Home | Mobile | 83 | 100 | 100 | 92 |
| Home | Desktop | 77 | 100 | 100 | 92 |
| Tour | Mobile | 79 | 100 | 100 | 92 |
| Tour | Desktop | 78 | 100 | 100 | 92 |

## Core metrics

| Page | Mode | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---|---|---|---|---|
| Home | Mobile | 2.0 s | 3.4 s | 330 ms | 0 | 2.7 s |
| Home | Desktop | 1.0 s | 1.5 s | 0 ms | 0.303 | 1.4 s |
| Tour | Mobile | 2.0 s | 3.6 s | 360 ms | 0.013 | 2.7 s |
| Tour | Desktop | 1.0 s | 1.5 s | 0 ms | 0.304 | 1.3 s |

## Flagged audits (to address in the performance pass)

- **Layout shift on desktop (CLS ≈ 0.30).** This is the main reason desktop performance is lower.
  Content arrives from the API after first paint and pushes the page down.
- **LCP on mobile (3.4 to 3.6 s) and main-thread work / TBT.** The single 298 kB JS bundle plus
  client-side data fetching before the hero renders. "Reduce unused JavaScript" is flagged.
- **Render-blocking requests.** The Google Fonts stylesheet in `index.html`.
- **SEO 92: `robots.txt` is not valid.** There is no `robots.txt` yet, so the SPA fallback serves
  `index.html` at that path.
- **`label-content-name-mismatch` (informational, no score weight).** Some elements' accessible
  names don't contain their visible text.

Raw JSON reports were not committed; re-run with the same command to regenerate them:

```
npx lighthouse@13.7.0 http://localhost:4173/ --form-factor=mobile \
  --only-categories=performance,accessibility,best-practices,seo --chrome-flags="--headless=new"
```
