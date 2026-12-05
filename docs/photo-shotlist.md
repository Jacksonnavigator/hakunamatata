# Photo shotlist: the 25 highest-priority images

Every image on the site is currently a generated SVG placeholder (see CONTENT_TODO.md, "Photography").
This list covers the images that matter most for first impressions: the home hero, the three pillar
tiles, the six featured tours, the top parks, and the About page. Subjects are **suggestions** for
the client's own photography or properly licensed stock. Nothing here has been sourced.

## How to add a photo

1. Save the original (JPEG or PNG, at least the "minimum source width" below, ideally larger) under
   `client/photos/` using the **exact path and name** in the table, with a `.jpg` (or `.png`) extension.
   Example: `client/photos/tours/serengeti-6-day-safari.jpg`.
2. If the licence requires attribution, add an entry to `client/photos/credits.json` (see below).
3. Run `npm run images:photos`. It creates 480, 960 and 1600 px versions in WebP and JPEG under
   `client/public/images/…`, records each image's dominant colour, and enforces the size budget
   (hero ≤ 400 KB, all others ≤ 200 KB per file).
4. Commit the generated files. Any image without a photo keeps showing its SVG placeholder, so a
   partly filled folder never shows a broken image.

Rules: only photos the client owns or has licensed. Never hotlink or scrape, and never use
AI-generated images presented as real photographs.

## The list

Aspect ratios match the boxes the design uses, so photos aren't cropped awkwardly. "Minimum source
width" is the width needed for the largest generated size (1600 px).

| # | File (under `client/photos/`) | Used for | Aspect | Minimum source width | Suggested subject |
|---|---|---|---|---|---|
| 1 | `pages/home.jpg` | **Home hero** (full-bleed, LCP image) | 16:9 (safe area for 4:5 crop on mobile, subject centre-right) | 2400 px | Wide Serengeti plain at golden hour with a safari vehicle or wildlife, with calm sky on the left for the headline |
| 2 | `pages/safaris.jpg` | Pillar tile: Safaris, and the Safaris page hero | 4:5 tile and 16:9 hero | 1600 px | Elephants or a lion pride with a Land Cruiser in frame |
| 3 | `pages/kilimanjaro.jpg` | Pillar tile: Kilimanjaro, and the Kilimanjaro page hero | 4:5 and 16:9 | 1600 px | Kibo summit above the clouds, or trekkers on a ridge with the peak behind |
| 4 | `pages/zanzibar.jpg` | Pillar tile: Zanzibar, and the Zanzibar page hero | 4:5 and 16:9 | 1600 px | Dhow on turquoise water off a white-sand beach |
| 5 | `tours/serengeti-6-day-safari.jpg` | Featured tour card and tour hero | 16:9 | 1600 px | Wildebeest migration or a cheetah on a kopje, Serengeti |
| 6 | `tours/kilimanjaro-lemosho-8-day.jpg` | Featured tour card and tour hero | 16:9 | 1600 px | Lemosho route through the Shira Plateau with Kibo in view |
| 7 | `tours/zanzibar-6-day-escape.jpg` | Featured tour card and tour hero | 16:9 | 1600 px | Stone Town rooftops or a Nungwi beach at sunset |
| 8 | `tours/ngorongoro-crater-day-safari.jpg` | Featured tour card and tour hero | 16:9 | 1600 px | View into the Ngorongoro Crater from the rim, or a black rhino on the crater floor |
| 9 | `tours/tarangire-safari.jpg` | Featured tour card and tour hero | 16:9 | 1600 px | Elephant herd under baobab trees, Tarangire |
| 10 | `tours/nyerere-selous-safari.jpg` | Featured tour card and tour hero | 16:9 | 1600 px | Boat safari on the Rufiji River with hippos or crocodiles |
| 11 | `tours/serengeti-6-day-safari-1.jpg` | Tour gallery photo 1 | 4:3 | 1600 px | Close-up wildlife (lion, leopard) from the trip |
| 12 | `tours/serengeti-6-day-safari-2.jpg` | Tour gallery photo 2 | 4:3 | 1600 px | Guests in the pop-up-roof vehicle on a game drive (with guests' consent) |
| 13 | `tours/serengeti-6-day-safari-3.jpg` | Tour gallery photo 3 | 4:3 | 1600 px | Tented camp or lodge at dusk |
| 14 | `parks/serengeti.jpg` | Park card and park hero | 4:3 card and 16:9 hero | 1600 px | Endless Serengeti plain with acacia trees |
| 15 | `parks/ngorongoro.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Crater panorama with the lake and flamingos |
| 16 | `parks/tarangire.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Baobabs and elephants at the Tarangire River |
| 17 | `parks/lake-manyara.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Tree-climbing lions or the lake shore with flamingos |
| 18 | `parks/kilimanjaro.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Kilimanjaro rising above the montane forest |
| 19 | `parks/arusha.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Mount Meru with giraffes, or canoeing on the Momella Lakes |
| 20 | `parks/nyerere.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Rufiji River and palm-lined lakes |
| 21 | `parks/ruaha.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Great Ruaha River with baobabs, lions or wild dogs |
| 22 | `parks/mahale.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Forested mountains meeting Lake Tanganyika (chimpanzees if licensed) |
| 23 | `parks/gombe.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Lake Tanganyika shoreline and forest |
| 24 | `parks/katavi.jpg` | Park card and park hero | 4:3 and 16:9 | 1600 px | Large buffalo herd or hippos in the Katuma River |
| 25 | `pages/about.jpg` | About page hero | 16:9 | 2400 px | The real team and vehicles at the Arusha office (with everyone's consent) |

Next priorities after these: the other 14 park pages (`parks/<slug>.jpg`), the 5 Kilimanjaro routes
(`kilimanjaro/<slug>.jpg`), the remaining tour galleries, the Zanzibar section images
(`pages/zanzibar-stone-town.jpg`, `-beaches`, `-mnemba`, `-jozani`) and the blog covers (`blog/<slug>.jpg`).

## Credits (`client/photos/credits.json`)

Optional, one entry per image path that needs attribution. Credited images appear on the Photo
credits page (`/photo-credits`, linked in the footer).

```json
{
  "tours/serengeti-6-day-safari.jpg": {
    "author": "Photographer name",
    "licence": "CC BY 4.0",
    "url": "https://link-to-the-original-or-licence"
  }
}
```
