# Navigation notes (client feedback pass, Part 2)

Structure study of four Tanzania operator sites, looked at for **information architecture only**. No text,
images, logos or code were copied. Screenshots at 1440 and 375 px are in `docs/reference/` (git-ignored,
never committed).

## What the reference sites do

| Site | Top bar | Grouping | Home page |
| --- | --- | --- | --- |
| africanenvironments.com | One row, uppercase, ~8 items, logo left, social right | Safaris, Camps, Kilimanjaro, About each open a short dropdown | Full-bleed hero with one button, then long themed bands |
| mazingirasafari.com | Utility strip (email, phone, social) above a plain menu | About Us, Your Trip, Travel Info as dropdowns; Contact, FAQ, Blog flat | Welcome block, then a row of tailor-made package cards |
| tanzania-experience.com | One row of 9 items with chevrons, search icon right | Safaris by style (camping, lodge, tailor-made, day trips), Trekking, Beach, Where to go (parks), What to do, Travel advice, About Us (team, vehicles, camping kit) | Hero, an "explore" carousel of trip types, parks strip, why-us list, then a 4-tile "experience more" grid; footer is a full sitemap (trip types, places, about) |
| uniquesafaris.com | Utility line (phone) plus one row, a highlighted "Start Planning" button | Why Tanzania, Why Us, Itineraries as dropdowns | Hero with one button, trust logos, why-us icons, specialities, reviews, blog, closing call to action |

## Patterns we adopt

1. **One always-visible top bar** on desktop with short labels, simple dropdown lists (no photo panels), and
   one highlighted call to action ("Plan my trip"). All four sites keep the bar on one row.
2. **An explicit "Home" link** as the first item, as well as the logo linking home (requested by the client).
3. **Safaris grouped by where and how**: circuits (Northern, Southern), Day Trips, Camping Safaris, Cultural
   Experiences. tanzania-experience.com groups the same way (by style and by place).
4. **About Us holds the trust pages**: Our Story, Why Us, Our Guides, Our Safari Vehicles, Responsible
   Tourism. Two of the sites put guides/team and vehicles here.
5. **Tailor-made is a top-level item**, because every site leads with tailor-made trips.
6. **Home gets an "Explore" grid** of the main sections (one tile each), so every nav destination is one
   click from Home, and a **fuller footer sitemap** (tanzania-experience.com style: trip types, places,
   about, help).
7. **Mobile**: the existing full-screen drawer with accordion groups stays.

## What we do not adopt

- No prices on cards ("from ... pp" appears on two sites); prices are hidden site-wide (SHOW_PRICES off).
- No utility strip above the bar, no social icons in the bar, no carousels for primary navigation.
- No pages the client did not ask for (balloon safaris, Mt Meru, honeymoon pages, agents' area).

## Final navigation

- Home
- Safaris: Northern Circuit, Southern Circuit, Day Trips (only if any are published), Camping Safaris, Cultural Experiences
- Kilimanjaro: the five routes
- Zanzibar
- Parks
- About Us: Our Story, Why Us, Our Guides, Our Safari Vehicles, Responsible Tourism
- Tailor-made
- Blog
- Contact
- Button: Plan my trip
