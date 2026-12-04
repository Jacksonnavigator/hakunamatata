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

- [ ] Every image under `client/public/images/` is a generated SVG placeholder
      (`npm run images:placeholders`). Replace them with real photos (and update the seed paths from `.svg`).

## Other

- [ ] The 3 testimonials are labelled placeholders. Replace them with real, consented reviews before launch.
- [ ] The 3 blog posts are stubs (title, excerpt and outline only).
- [ ] Real contact details: owner email, sending address, phone/WhatsApp.
