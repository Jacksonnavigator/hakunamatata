# UI/UX redesign notes

Patterns studied from the client's reference site (screenshots kept locally in `docs/reference/`,
git-ignored, never committed). We reproduce **structure and UX only**, in our own savanna design
language. No text, photos, logos, icons, awards, review content, client logos, names or code are
taken from it, and none of its claims carry over. All real claims come from our confirmed facts
list; anything else is a config placeholder listed in `CONTENT_TODO.md`.

## Observed patterns and how we map them

| # | Pattern on the reference | Our version | Data source |
|---|---|---|---|
| 1 | Slim utility bar above a white header; primary nav of 6 items; solid green "plan" button on the right | Header transparent over the hero, solid on scroll (and solid on pages without a dark hero). Items: Safari, Kilimanjaro, Zanzibar, Day Trips, Blog, About, Contact. Persistent "Plan my trip", search, WhatsApp, and a text trust badge ("4.9 rating · 2,400+ safaris") | `config/navigation.ts`, confirmed facts in `config/site.ts` |
| 2 | Mega-menu panel opened from a nav item: left column of links (with chevrons and small tags), centre text block with a CTA, right a single large photo | Mega panel: left link column; right 2-3 photo cards each with a one-line description and an arrow link. Opens on hover and click; Arrow keys move between items, Escape closes and returns focus to the trigger | navigation config + `<Img>` (SVG fallback) |
| 3 | Mobile: logo + hamburger | Full-screen drawer, accordion section per top item, focus trapped, Escape closes | same config |
| 4 | Hero: full-bleed photo, two-line headline left, floating planner card right: Safari / Kilimanjaro segmented switch, month select, big CTA, "free itinerary" microcopy; trust badges below | Same structure. Planner: tab switch, "When would you like to go?" month select, "Design my trip" opens `/plan-my-safari?interest=…&month=…` prefilled. Microcopy "Free itinerary and quote. No commitment." Trust row: 100% local · 15+ years · 2,400+ safaris · 4.9 rating | `pages/home` content + confirmed facts |
| 5 | Intro heading + short paragraph + two large square photo cards (Safari, Climb) with "Discover now" pill | Same: two large photo cards, "Discover now" | `pages/home` sections |
| 6 | "Why travel with…" carousel of dark image cards with icon, big headline, small caption; arrows + dots | Scroll-snap row of 6-8 image-background cards (icon, short headline, 1-2 lines) from confirmed facts; native scrolling, prev/next buttons, no autoplay | home content (draft copy) |
| 7 | Two inline CTAs (chat / enquiry) under the carousel | Omitted chat (no live chat); WhatsApp + enquiry appear in sections 9 and 13 | — |
| 8 | "Popular adventures": pill tabs (All / Safari / Kilimanjaro) over a horizontal row of tall trip cards with title + duration overlaid, "Starts from $X per person", "View trip"; "View all" button | Tabs All / Safari / Kilimanjaro / Zanzibar filter API data client-side and sync `?trips=` in the URL; trip cards: photo, duration badge, title, "Starts from $X per person", "View trip"; "View all" | `GET /api/tours` (category) |
| 9 | "Talk to an expert" card: heading, short text, round portrait, name and role, call button | Banner with a clearly marked placeholder portrait and name, WhatsApp and contact-form buttons. No booking widget | config placeholder |
| 10 | "…is the right match if:" carousel of 5+ short statement cards with line icons | 6 cards written fresh from confirmed facts | home content (draft) |
| 11 | Awards/certification grid of logos; "clients from" logo wall | Credentials strip of text badges only: AMREF Flying Doctors cover, TANAPA partner, TATO member, TripAdvisor Certificate of Excellence, B Corp aligned. No logo wall | confirmed facts; real logos = client placeholder |
| 12 | Reviews: two cards with photos, stars, title, excerpt, "Read review" | Keep our existing reviews block, sample-review label and flag; no JSON-LD for placeholders | existing API |
| 13 | Video banner | Omitted (no embeds) | — |
| 14 | "Stories": category pill tabs, cards with author, title, reading time, "Read" | Blog cards with category tabs and reading time | `GET /api/blog` |
| 15 | Instagram photo grid + YouTube video row (embedded thumbnails) | Two link-out cards (Instagram, YouTube) with handles from env placeholders; no embeds or scripts | env/config placeholders |
| 16 | Closing CTA: portrait, "Ready to plan your next adventure?", promise line, three tile buttons (WhatsApp, enquire, call) | Same structure, promise text from config placeholder | config |
| 17 | Footer: 4 link columns, emergency line, social icons, copyright + rating line, policy links, badge row | 4 columns, emergency/contact line from env, social links, text credential badges, policy links, photo credits | site info API + config |
| 18 | Tour page: breadcrumb, H1, large gallery (main + thumbs) left, sticky price card right (rating, start date, duration, difficulty, "Starts from", CTA), anchor tab bar (Overview, Price, Itinerary, Inclusions…), accordions for itinerary and inclusions | Same layout: gallery left, sticky booking summary card right, sticky section anchor nav, existing itinerary/inclusions content | existing tour API |
| 19 | Kilimanjaro hub: hero, long guide with sticky side TOC, route list with description, departures table | Routes as photo cards + a "Compare routes" table (days, difficulty, scenery, from-price) | existing routes API |
| 20 | Parks hub: centred intro, 3-column grid of tall photo cards with centred name and "Explore" pill | Tall photo cards grouped behind circuit tabs (Northern / Southern / Western / Coast) | existing parks API |
| 21 | Safari list | Sticky filter bar + the same trip cards | existing tours API |

## Visual language

- Warm off-white backgrounds, centred section headings with a short accent rule, generous vertical
  spacing (≈ 96-128px between sections on desktop), large rounded photo cards with dark gradient
  scrims and white text, pill-shaped buttons and tabs.
- Ours: keep the savanna palette (acacia green, sunset gold, sand, earth) and the existing serif display
  face; same rhythm and card language. Motion limited to hover zoom and header transition, disabled
  under `prefers-reduced-motion`.

## Not reproduced (out of scope or not allowed)

Currency and language switchers, cookie banner, live chat, call-booking widget, video embeds,
Instagram/YouTube embeds, success-rate calculator, visa calculator, PDF download gates, departure
calendar, client-logo wall, awards and any claim from the reference.

## Open decision

- **Day Trips** has no page or data type today. Plan: the menu item lists our existing 1-day tours
  (for example the Ngorongoro Crater day safari) through the tours API's existing `maxDays=1`
  filter, with no schema change. If you
  want a dedicated Day Trips page or category, that needs a seed or schema change; say so.
