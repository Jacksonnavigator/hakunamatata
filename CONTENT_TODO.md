# Content to confirm with the client

Everything below is placeholder or draft content in the seed data. Search the code for
`TODO: confirm with client` to find each spot.

## Parks and protected areas

- [ ] **Ngorongoro is not a national park.** The site has 23 park pages: Tanzania's 22
      national parks (TANAPA) plus the Ngorongoro Conservation Area, which is run separately by the
      Ngorongoro Conservation Area Authority (NCAA). Please confirm you want Ngorongoro listed alongside
      the national parks, and whether it should be labelled "Conservation Area" on the site.
- [ ] Summaries, descriptions, wildlife lists, best months and activities for all 23 pages
      (`server/prisma/seed-data/parks.ts`).
- [ ] Photos for each park.

## Tours

- [ ] Itineraries, inclusions/exclusions, accommodation and meals for every tour
      (`server/prisma/seed-data/tours.ts`).
- [ ] Duration of the $890 Ngorongoro package.
- [ ] **Combo tour price**: $5,400 for 10 days is a placeholder (`priceConfirmed: false`).
- [ ] Tour highlights and FAQs.

## Kilimanjaro routes

- [ ] Success rates and difficulty ratings for all 5 routes.

## Rates

- [ ] All 36 seasonal rate rows (4 categories × 3 styles × 3 seasons). These are placeholder base prices
      per person per day, with season months and multipliers (`server/prisma/seed-data/misc.ts`).

## Pricing rules and payments (`server/src/shared/estimate.ts`)

- [ ] Children's rate: currently 50% of the adult rate, for under-16s.
- [ ] Solo supplement: currently 1.3 × the rate for a single traveller.
- [ ] Estimate range shown to customers: currently −10% / +15% around the computed figure.
- [ ] How interests map to rate tables (e.g. Kilimanjaro + safari is priced as a safari).
- [ ] Deposit: currently 30% of the estimated total.
- [ ] Bank details for deposits (`BANK_*` env vars). The deposit page shows a visible placeholder until they're set.
- [ ] Whether card deposits are wanted (Stripe, currently off and test mode only).

## Page copy

- [ ] Hero text, intros, "why us" points and section copy for Home, Safaris, Parks, Kilimanjaro and
      Zanzibar (`server/src/content/pages.ts`). Brand facts come from the brief; the rest is draft copy.
- [ ] Zanzibar section copy: Stone Town, Beaches, Mnemba Atoll, Jozani Forest.

## Photography

- [x] 43 slots have freely licensed photos from Wikimedia Commons (credits on /photo-credits; sources, licences
      and checks in `docs/photo-sourcing-report.md`). Another 26 show an honest stand-in: a photo of the same
      place (a park the tour visits, the mountain for a route, the island for a Zanzibar item). Run
      `npm run photos:audit` for the current list. To add a photo: put the original in `client/photos/` (same path
      and name as the SVG, `.jpg`), add its credit to `client/photos/credits.json` if needed, run
      `npm run images:photos` (only new or changed photos are processed).
- [ ] **Photos only the client can supply** (people need their consent; the company's own vehicles and camps
      must be the real ones). Suggested subjects:
  - [ ] `pages/about.jpg` (About hero, Home "100% local" card): the team with the vehicles outside the Arusha office.
  - [ ] `tours/serengeti-6-day-safari-2.jpg` (Home "window seat" card, Serengeti gallery): guests in the pop-up-roof
        Land Cruiser on a game drive.
  - [ ] `tours/serengeti-6-day-safari-3.jpg` (Serengeti gallery): the tented camp or lodge used on the trip, at dusk.
  - [ ] `pages/our-guides.jpg`: one or two guides in the field, binoculars or spotting wildlife with guests.
  - [ ] `pages/our-safari-vehicles.jpg`: a company Land Cruiser with the roof up, side-on, in a park.
  - [ ] `pages/our-story.jpg`: the founders, or the team at the office.
  - [ ] `pages/camping-safaris.jpg`: the company's own camp set up at a public campsite, tents and dining area.
  - [ ] `pages/cultural-experiences.jpg`: a visit to a Hadzabe, Datoga or Maasai community, taken with the
        community's consent.
- [ ] **No usable licensed photo found** (client photos welcome; otherwise they keep the SVG): Rubondo Island,
      Saanane Island, Ugalla River, Burigi-Chato, Ibanda-Kyerwa, Rumanyika-Karagwe and Kigosi national parks;
      tour gallery photos for Ngorongoro (2 and 3), Tarangire (3), Nyerere (2 and 3) and Kilimanjaro Lemosho (3).
- [ ] Route-specific photos would improve Lemosho, Rongai and the Northern Circuit (they show the Shira Plateau or
      Kilimanjaro photos for now).

## About, Why Us, FAQ, Travel Info (`server/src/content/infoPages.ts`)

- [ ] **About: company story.** Founding year, founders and history (currently a "[Draft]" paragraph).
- [ ] **About: team.** 3 placeholder profiles labelled "Team member to be confirmed" with a visible
      "Placeholder profiles" badge. Supply real names, roles, photos and short bios (with each person's consent).
      No names or biographies have been invented.
- [ ] Why Us: built only from the brief's brand facts (100% local; offices in Arusha, Dar es Salaam and
      Zanzibar; 7-seater Land Cruisers with pop-up roofs, charging, Wi-Fi and fridge; guides with 8 to 15+
      years and wilderness first aid; itemised park fees locked at deposit; AMREF Flying Doctors cover).
      Please confirm the wording.
- [ ] FAQ: all answers are draft copy; those marked "[Draft]" (travelling with children, Kilimanjaro
      experience) especially need confirming. Add or remove questions as needed.
- [ ] Travel Info: visas, health, packing, best time to visit and safety are general draft guidance.
      Confirm the copy and the four official links (Tanzania eVisa portal, US CDC, UK FCDO, US State Department).

## Legal pages: DRAFT, pending legal review (database `Page` table, seeded from `server/prisma/seed-data/misc.ts`)

The pages are live at /privacy, /terms and /cancellation-policy so links work, but the copy is a draft and
**must be reviewed by a lawyer before launch**. Items in [brackets] on the pages are deliberately unfilled:
- [ ] Privacy: data retention periods; data controller name, address and contact email.
- [ ] Terms: when the balance is due; liability terms; governing law.
- [ ] Cancellation policy: cancellation charges and the day thresholds; what happens when we change a trip;
      which park and permit fees are non-refundable.
- [ ] Re-seeding never overwrites these pages once created; edit them in the database after review.

## Contact details (server env vars, shown on Contact, footer and WhatsApp button)

Unset values show a visible "… to be confirmed" placeholder; the floating WhatsApp button stays hidden until
`WHATSAPP_NUMBER` is set.
- [ ] `CONTACT_EMAIL`: public contact email.
- [ ] `CONTACT_PHONE`: public phone number.
- [ ] `WHATSAPP_NUMBER`: WhatsApp number in international format.
- [ ] `OFFICE_ARUSHA_ADDRESS`, `OFFICE_DAR_ADDRESS`, `OFFICE_ZANZIBAR_ADDRESS`: street addresses (each gets a
      plain Google Maps link).
- [ ] `OWNER_EMAIL` (team inbox for enquiries) and `MAIL_FROM` (sending address).

## Company name and registration (footer and legal pages)

- [x] Official trading/business name: **HAKUNA MATATA TANZANIA** (confirmed by the client). Shown in the footer
      copyright line and the company details on the footer and every legal page.
- [ ] `COMPANY_REGISTRATION_NUMBER`: company registration number. NOT confirmed: shows "to be confirmed".
- [ ] `COMPANY_TIN`: Tax Identification Number. NOT confirmed: shows "to be confirmed".
- [ ] `TOUR_OPERATOR_LICENCE`: tour operator licence number(s). NOT confirmed: shows "to be confirmed".
- [ ] `REGISTERED_ADDRESS`: registered office address. NOT confirmed: shows "to be confirmed".

## Prices hidden: quote-request wording (client feedback pass, DRAFT)

Prices are hidden on the public site while `SHOW_PRICES` is unset or false (the default). All amounts stay in
the database and the admin; `SHOW_PRICES=true` restores the priced site. The wording below is new and needs
client review:
- [ ] Fee claims reworded around itemised quotes (the old "zero hidden fees" / "itemised and locked at deposit"
      claims are gone in both modes): Why-us feature "Clear, itemised quotes" (`server/src/content/brand.ts`),
      home "Itemised quotes" and "you want a clear quote" (`home.ts`), Why Us "Itemised quotes" section and
      meta description, FAQ "Are park fees included?" (`infoPages.ts`), tour inclusion "All TANAPA, Ngorongoro
      and concession fees, itemised in your quote" and the matching tour FAQ (`seed-data/tours.ts`), Terms
      "Quotes" and "Booking and payment" bullets (`seed-data/misc.ts`). Existing databases were updated with
      `server/scripts/reword-fee-claims.ts`.
- [ ] Quote-mode page copy (`server/src/content/quoteMode.ts`): meta descriptions for home, safaris and Plan My
      Safari; Kilimanjaro meta title without "Prices"; the Request a quote page (title, intro, meta); FAQ "How do
      I book a trip?" and "How do I confirm my trip?" (replaces the deposit question; the currency question is
      removed).
- [ ] Budget options without amounts (`BUDGETS_NO_AMOUNTS` in `server/src/shared/forms.ts`): Value-focused,
      Mid-range, Premium, Top-end, Not sure yet. The stored values are unchanged.
- [ ] Booking flow as "Request a quote": card "Tailor-made · Request a quote"; tour sidebar "Our team replies
      with a tailored quote for your dates."; form note "No payment now. Our team checks availability and replies
      with a tailored quote."; confirmation "Thank you. We will be in touch soon." and quote request emails.
- [ ] Plan My Safari side panel "Your tailored quote" text.
## Reviews

- [ ] The 3 testimonials are labelled placeholders. They show on the Reviews page with a visible
      "Sample reviews, to be replaced" note while `SHOW_SAMPLE_REVIEWS` is on (default: on in
      development/staging, **off in production**, which hides them).
- [ ] Add real, consented reviews in the admin and tick "Verified real review" for each checked one. Only
      verified, non-placeholder reviews produce Review structured data (JSON-LD) for search engines.

## Blog and newsletter

- [ ] The 3 blog posts are stubs (title, excerpt and outline only). Body format: paragraphs separated by
      blank lines, "## " headings, "- " list items.
- [ ] Newsletter: the site collects consented subscribers (Subscriber table) and sends a confirmation email
      with an unsubscribe link. Decide which tool will send the newsletters themselves; every email must
      keep the unsubscribe link.
- [ ] Hero images for About, Why Us, Reviews, FAQ, Travel Info, Contact and Blog are generated placeholders.

## Redesign: new home sections and site chrome (DRAFT, needs client review)

- [ ] Home section copy is DRAFT, written only from confirmed facts (`server/src/content/home.ts`): intro,
      "Why travel with us" (8 cards), "Popular adventures" intro, "Talk to a Tanzania expert",
      "Hakuna Matata is the right match if:" (6 cards), credentials heading, stories and social intros,
      closing heading, and the hero planner microcopy ("Free itinerary and quote. No commitment.").
- [ ] Confirmed facts used as claims (`client/src/config/brand.ts`): 100% local; offices in Arusha,
      Dar es Salaam and Zanzibar; 15+ years; 2,400+ safaris; 4.9 rating; AMREF Flying Doctors cover;
      TANAPA partner; TATO member; TripAdvisor Certificate of Excellence; B Corp aligned; zero hidden fees;
      Land Cruiser fleet and guide details. Please re-confirm the exact wording and the source of the 4.9 rating.
- [ ] PLACEHOLDER response promise in the closing CTA (`placeholders.responsePromise` in `client/src/config/brand.ts`):
      "a tailor-made itinerary within [response time to be confirmed]". Shown with a visible "Placeholder promise" label.
      Confirm a response time you can always meet, or remove it.
- [ ] PLACEHOLDER expert in "Talk to a Tanzania expert" and the closing CTA (`placeholders.expert`): real photo, name
      and role of a team member who agrees to be shown. Shown with a visible "Placeholder photo and name" label.
- [ ] Credential logos: the credentials strip and footer show text badges only. Supply official logo files
      (AMREF, TANAPA, TATO, TripAdvisor, B Corp) with permission to use them, if wanted.
- [ ] New server env vars (shown as "to be confirmed" until set): `EMERGENCY_PHONE` (footer emergency line,
      not for bookings), `INSTAGRAM_HANDLE` and `YOUTUBE_HANDLE` (without @; footer and home "Follow our trips").
      Add them to `server/.env.example` when convenient (env files were out of scope for the redesign).
- [ ] Mega-menu card blurbs (`client/src/config/navigation.ts`) are short DRAFT descriptions.
- [ ] Day Trips menu lists published 1-day tours automatically (currently 1: Ngorongoro Crater Safari); it is
      hidden when none are published.
### Redesign step 4: inner pages (DRAFT)
- Kilimanjaro "Compare routes": scenery notes per route (`server/src/content/pages.ts`, kilimanjaro `sections`) are draft copy.
- **Gated by the sample-content flag (`SHOW_SAMPLE_REVIEWS`, the same single flag as the sample reviews; off by default in production):**
  - Kilimanjaro summit success rates (compare table on /kilimanjaro, route cards, route pages). Unconfirmed rates are labelled "Sample" while the flag is on. With the flag off the API returns `null` and the column and stats are hidden entirely. To publish a real figure: Admin > Kilimanjaro routes > enter the rate and tick "Success rate is a confirmed, real figure".
  - No other unconfirmed numeric claim was found. The rating, safari count, years, 22 parks and guide experience are on the confirmed brand-facts list; tour prices already show "(indicative)" until `priceConfirmed` is set.
- **UNESCO badges:** parks have an `unescoSite` field (default false, editable in Admin > Parks). It is seeded true only where the official World Heritage List names the site. The list for Tanzania (https://whc.unesco.org/en/statesparties/tz, checked 2026-12-05) has 7 properties. Natural: Kilimanjaro National Park (1987), Selous Game Reserve (1982), Serengeti National Park (1981). Mixed: Ngorongoro Conservation Area (1979, 2010). Cultural: Kondoa Rock-Art Sites, Ruins of Kilwa Kisiwani and Ruins of Songo Mnara, Stone Town of Zanzibar. So Serengeti, Ngorongoro and Kilimanjaro are true. **Nyerere is false:** UNESCO lists "Selous Game Reserve", not Nyerere National Park, and I could not confirm from UNESCO whether the listed property covers Nyerere (the property and state-of-conservation pages could not be fetched here). Selous has been on the List of World Heritage in Danger since 2014. Gombe is on the Tentative List only. No other park in our data is listed. **Client confirms all of these** before launch.
- Tour page "Price" section wording and the "Reviews of this trip" fallback (general reviews when none match the trip) are draft.

## Navigation pages (client feedback pass, Part 2) (DRAFT)

New pages from the navigation request. Brief facts only (guides, vehicles, offices, AMREF cover, 22 parks);
everything else is draft and needs client sign-off. Source: `server/src/content/navPages.ts`.

- [ ] /northern-circuit and /southern-circuit: the "About the circuit" paragraphs and intros are DRAFT.
- [ ] /tailor-made: "How it works" and "What we can plan" are DRAFT.
- [ ] /our-guides: guide names, photos and biographies (placeholder). Features are brief facts.
- [ ] /our-safari-vehicles: fleet photos (placeholder). Features are brief facts.
- [x] /our-story, /responsible-tourism, /camping-safaris, /cultural-experiences: now the client's own text (Part 3, below).
- [ ] Home "Explore" grid heading "Where would you like to start?" is DRAFT.
- [ ] Photos for all new pages: SVG placeholders in client/public/images/pages/ until real photos are supplied.
      No photos of Hadzabe or Datoga people without the client's own consented images.
## Client texts, verbatim (client feedback pass, Part 3)

Loaded word for word from `content/client/*.md` into the Page table (editable in Admin > Pages).
`server/test/client-text.test.ts` fails if the site's text differs from the source files.

| Source file | Page |
| --- | --- |
| about-us.md | /about |
| our-story.md | /our-story |
| purpose-mission-vision.md | /responsible-tourism |
| hadzabe-datoga.md | /cultural-experiences |
| camping-safaris.md | /camping-safaris |

- [ ] SEO (DRAFT): each meta description is the opening sentence(s) of the page's first full paragraph,
      unchanged. Page titles for search results are the existing drafts in `server/src/content/navPages.ts`
      and `infoPages.ts` (About). Confirm or supply your own.
- [ ] Original quirks kept on purpose, as supplied: "heritage ." (space before the full stop) and
      "local  knowledge" (double space) in our-story.md. Tell us if you want them corrected.
- [ ] **Needs client photo**: /cultural-experiences has two labelled placeholders (Hadzabe visit, Datoga
      blacksmith or homestead). Only the client's own photos taken with the community's consent; no stock
      or third-party photos of Hadzabe or Datoga people.
- [ ] Photos for /about, /our-story, /responsible-tourism and /camping-safaris (SVG placeholders for now).
- [ ] /about: the "Our team" cards remain placeholders until names, roles and photos are supplied.

### Content pass, December 2026 (DRAFT, our own words, general travel facts)

- [ ] /travel-info: new sections Getting there, Money and tipping, Climate, Electricity/phones/internet,
      Good to know (plastic bag ban, drones, photographing people, Swahili greetings).
- [ ] /faq: new questions on best time, a safari day, luggage limits, clothing, malaria/vaccinations,
      safety, Zanzibar combinations, best time to climb, altitude sickness, porters.
- [ ] /zanzibar: new sections Spice farm, Prison Island, When to go, Getting there.
- [ ] /southern-circuit: new sections The parks of the south, When to go, Getting there.
- [ ] Trips (all seven): three to six highlights each and three or four trip-specific FAQs
      (`server/prisma/seed-data/tourExtras.ts`), after the shared FAQs. Migration timing, the Ngorongoro
      crater-floor time limit, Kilimanjaro certificates and light-aircraft luggage limits to be checked.
- [ ] Client's own words reused (no review needed for wording, only placement): Northern/Southern
      Circuit, Tailor-made, Our Guides, Why Us, FAQ Camping safaris and Cultural experiences groups.
- [ ] Kilimanjaro Lemosho and Zanzibar escape trips: their own inclusions and exclusions instead of the
      shared safari list (`tourExtras.ts`). Confirm hotel nights before/after the climb, airport
      transfers and gear hire. Their three shared safari FAQs are replaced with trip-specific ones
      (`baseFaqs`: fees, crew, daypack; what is included, island transport, adding a safari).
- [ ] /our-safari-vehicles: new sections Built for game viewing, On board, Safety and maintenance.
      Confirm Wi-Fi, fridge or cool box, binoculars and radio for the real fleet.
- [ ] /peoples-of-tanzania (new page, Safaris menu): 16 peoples (Maasai, Hadzabe, Datoga, Iraqw, Chagga,
      Meru/Arusha, Sambaa, Pare, Sukuma, Nyamwezi, Gogo, Sandawe, Hehe, Haya, Makonde, Swahili coast),
      heritage sites (Olduvai, Laetoli, Kondoa, Engaruka, Mto wa Mbu, Kilwa/Bagamoyo), four experience
      cards and "Visiting respectfully". Confirm which visits the client actually offers, and the claim
      that every visit is arranged and paid for with the community. Needs the client's own consented photos.
- [x] /faq: the client's own FAQ (six groups, word for word, `server/src/content/clientFaq.ts`) replaces
      the draft "On safari" and "Travel and safety" groups. Booking, Camping, Culture and Kilimanjaro remain.
- [x] /explore-tanzania (new page, Parks menu and footer): the client's attractions directory by city and
      town, word for word (`server/src/content/exploreTanzania.ts`). No photos yet.
- [x] Logo: the client's logo (`client/public/brand/`): emblem in header and footer, browser and phone icons.
- [x] Phone: +255 669 820 807 for calls and WhatsApp (`CONTACT_PHONE`, `WHATSAPP_NUMBER`).
- [ ] /kilimanjaro: four new cards (When to climb, Fitness, Safety on the mountain, Combine with a safari).

## Noindex until confirmed

Pages listed here (a backticked path per list item) are still built, but carry `noindex` and are left out
of sitemap.xml until the client confirms their content. Add or remove lines as content is confirmed; the
next build picks them up (`server/src/seo/publicRoutes.ts`). Empty means every public page is indexable.
