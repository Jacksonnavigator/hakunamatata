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

- [ ] Every image under `client/public/images/` is still a generated SVG placeholder. Real photos replace them
      without any data change: put originals in `client/photos/` (same path and name, `.jpg`) and run
      `npm run images:photos`. The 25 highest-priority images, with sizes and suggested subjects, are listed in
      `docs/photo-shotlist.md`. Add attribution for licensed photos to `client/photos/credits.json`.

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
