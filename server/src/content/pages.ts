// Editorial copy for section landing pages, served by GET /api/pages/:slug.
// Kept on the server so the client never hardcodes content; a later phase can move this into the
// database behind the admin. Brand facts come from the client brief; everything else is draft copy.
import { whyUs } from './brand.ts';
import { infoPages } from './infoPages.ts';
import { navPages } from './navPages.ts';
import { homeBlocks, type HomeBlocks } from './home.ts';

// TODO: confirm with client — all copy below (see CONTENT_TODO.md).

export interface PageSection {
  /** Stable anchor id, used by in-page links such as /zanzibar#stone-town */
  id: string;
  heading: string;
  body: string;
  image?: string;
}

export interface PageFeature {
  title: string;
  body: string;
}

/** Team member card. Placeholders are always labelled; names and bios are never invented. */
export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  isPlaceholder: boolean;
}

export interface FaqGroup {
  id: string;
  topic: string;
  items: { question: string; answer: string }[];
}

export interface ExternalLink {
  label: string;
  url: string;
  note?: string;
}

export interface PageContent {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  heroImage: string;
  features: PageFeature[];
  sections: PageSection[];
  isPlaceholder: boolean;
  team?: TeamMember[];
  faqGroups?: FaqGroup[];
  /** Official sources, e.g. visa and health authorities */
  links?: ExternalLink[];
  /** The client's own text in the structured text format (pages loaded from content/client/). */
  body?: string;
  /** Labelled "needs client photo" placeholders (only the client's own, consented photos go here). */
  photoSlots?: string[];
  /** Home page sections (home only) */
  home?: HomeBlocks;
}


export const pages: Record<string, PageContent> = {
  ...infoPages,
  ...navPages,
  home: {
    slug: 'home',
    metaTitle: 'Hakuna Matata Tanzania | Safaris, Kilimanjaro & Zanzibar',
    metaDescription:
      'Locally owned Tanzania safaris, Kilimanjaro climbs and Zanzibar holidays. All 22 national parks plus Ngorongoro, with transparent USD pricing.',
    eyebrow: '100% local · Arusha, Dar es Salaam, Zanzibar',
    title: 'Tanzania, guided by the people who call it home.',
    intro: 'Tanzania safaris, hiking, vacation, and local activities. All 22 national parks and iconic reserves.',
    heroImage: '/images/parks/serengeti.svg',
    features: whyUs,
    home: homeBlocks,
    sections: [
      { id: 'safaris', heading: 'Safaris', body: 'From a single day in Ngorongoro Crater to a week following the herds across the Serengeti.' },
      { id: 'kilimanjaro', heading: 'Kilimanjaro', body: 'Five routes to Uhuru Peak, 5,895m, with experienced mountain crews.' },
      { id: 'zanzibar', heading: 'Zanzibar', body: 'Stone Town, spice farms and the reefs of Mnemba Atoll after your safari.' },
    ],
    isPlaceholder: true,
  },
  safaris: {
    slug: 'safaris',
    metaTitle: 'Tanzania Safaris | Hakuna Matata Tanzania',
    metaDescription: 'Browse Tanzania safaris by park, length, travel style and budget. Prices in USD per person.',
    eyebrow: 'Safaris',
    title: 'Find your Tanzania safari',
    intro: 'Filter by park, trip length, travel style and budget. Every itinerary can be tailored.',
    heroImage: '/images/pages/safaris.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  parks: {
    slug: 'parks',
    metaTitle: 'National Parks & Reserves | Hakuna Matata Tanzania',
    metaDescription: "Guides to all 22 of Tanzania's national parks plus the Ngorongoro Conservation Area.",
    eyebrow: 'Parks & reserves',
    title: "All 22 national parks, plus Ngorongoro",
    intro:
      "Tanzania's 22 national parks, grouped by circuit, together with the Ngorongoro Conservation Area, which is managed separately from the national parks.",
    heroImage: '/images/pages/parks.svg',
    features: [],
    sections: [
      { id: 'NORTHERN', heading: 'Northern Circuit', body: 'The classic safari country around Arusha: Serengeti, Ngorongoro, Tarangire and more.' },
      { id: 'SOUTHERN', heading: 'Southern Circuit', body: 'Big, quiet wilderness: Nyerere, Ruaha, Mikumi and the Udzungwa Mountains.' },
      { id: 'WESTERN', heading: 'Western Circuit', body: 'Remote parks for chimpanzees and true solitude: Mahale, Gombe and Katavi.' },
      { id: 'COASTAL', heading: 'Coastal', body: 'Where the bush meets the Indian Ocean.' },
    ],
    isPlaceholder: true,
  },
  kilimanjaro: {
    slug: 'kilimanjaro',
    metaTitle: 'Climb Kilimanjaro | Routes & Prices | Hakuna Matata Tanzania',
    metaDescription: 'Compare Kilimanjaro routes by length, success rate and difficulty, and choose your climb to Uhuru Peak (5,895m).',
    eyebrow: 'Kilimanjaro',
    title: 'Climb Kilimanjaro to Uhuru Peak, 5,895m',
    intro: "Africa's highest mountain needs no technical climbing, just good acclimatisation, a strong crew and the right route.",
    heroImage: '/images/pages/kilimanjaro.svg',
    features: [
      { title: 'Acclimatisation first', body: 'Longer routes give your body time to adjust, which is the biggest factor in reaching the summit.' },
      { title: 'Experienced crews', body: 'Mountain guides, cooks and porters who climb Kilimanjaro season after season.' },
      { title: 'When to climb', body: '[Draft] The driest months, roughly late June to October and January to early March, are the most popular. You can climb all year, but the long rains of April and May make trails wet and cloudy.' },
      { title: 'How fit do I need to be?', body: '[Draft] No climbing experience is needed, but you should be comfortable walking five to eight hours a day for several days in a row. Regular hill walks with a loaded daypack in the months before are the best preparation.' },
      { title: 'Safety on the mountain', body: '[Draft] Your guides check your oxygen level and pulse twice a day, carry emergency oxygen and a first-aid kit, and will turn back with anyone showing serious altitude sickness. Travel insurance that covers trekking to 6,000 metres is essential.' },
      { title: 'Combine with a safari', body: '[Draft] Kilimanjaro is an hour from Arusha, the starting point for the northern safari parks. Many climbers add a few days in Tarangire, Ngorongoro or the Serengeti, or a week on Zanzibar, after coming down.' },
    ],
    // Scenery notes for the Compare routes table, keyed by route slug (DRAFT).
    sections: [
      { id: 'lemosho', heading: 'Scenery', body: 'Rainforest, the Shira Plateau and the Barranco Wall' },
      { id: 'machame', heading: 'Scenery', body: 'Rainforest, Shira, Lava Tower and the Barranco Wall' },
      { id: 'northern-circuit', heading: 'Scenery', body: 'Quiet northern slopes with wide views towards Kenya' },
      { id: 'rongai', heading: 'Scenery', body: 'Drier northern approach through remote wilderness' },
      { id: 'marangu', heading: 'Scenery', body: 'Rainforest and moorland, with hut accommodation' },
    ],
    isPlaceholder: true,
  },
  'rate-guide': {
    slug: 'rate-guide',
    metaTitle: 'Rate Guide: Seasonal Safari & Kilimanjaro Prices | Hakuna Matata Tanzania',
    metaDescription:
      'Indicative per-person daily rates in USD by season and comfort level for safaris, Kilimanjaro climbs and Zanzibar.',
    eyebrow: 'Rate guide',
    title: 'Seasonal rates',
    intro:
      'Indicative prices per person per day in US dollars, based on two people sharing. Your final quote is confirmed by our team and depends on dates, lodges and group size.',
    heroImage: '/images/pages/rate-guide.svg',
    features: [
      { title: 'What the rates include', body: 'Park fees, a private Land Cruiser with a window seat for everyone, a naturalist guide, accommodation and meals as listed.' },
      { title: 'Children and solo travellers', body: 'Children usually travel at a reduced rate. Solo travellers pay a single supplement.' },
    ],
    sections: [],
    isPlaceholder: true,
  },
  'plan-my-safari': {
    slug: 'plan-my-safari',
    metaTitle: 'Plan My Safari: Tailor-Made Tanzania Trips | Hakuna Matata Tanzania',
    metaDescription: 'Tell us your dates, interests and comfort level and get an instant estimate for a tailor-made Tanzania trip.',
    eyebrow: 'Plan My Safari',
    title: 'Plan your trip in five short steps',
    intro: 'Tell us when you want to travel and what you love. You will see an instant estimate, and our team will follow up with a tailored quote.',
    heroImage: '/images/pages/plan-my-safari.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  book: {
    slug: 'book',
    metaTitle: 'Request a Booking | Hakuna Matata Tanzania',
    metaDescription: 'Choose a trip, your start date and travellers to request a booking. No payment is taken until we confirm availability.',
    eyebrow: 'Book a trip',
    title: 'Request a booking',
    intro: 'Choose your trip, start date and travellers. We confirm availability and your final price before you pay any deposit.',
    heroImage: '/images/pages/book.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  zanzibar: {
    slug: 'zanzibar',
    metaTitle: 'Zanzibar Holidays | Hakuna Matata Tanzania',
    metaDescription: 'Stone Town, white-sand beaches, Mnemba Atoll and Jozani Forest. Zanzibar on its own or after a safari.',
    eyebrow: 'Zanzibar',
    title: 'Zanzibar: spice, coral and Stone Town',
    intro: 'Discover historic Stone Town, island wildlife and Indian Ocean beaches, whether Zanzibar is your whole holiday or the final chapter of a safari.',
    heroImage: '/images/pages/zanzibar.svg',
    features: [],
    sections: [
      { id: 'stone-town', heading: 'Walk through Stone Town', body: 'Explore winding lanes, carved doors and lively markets in the UNESCO-listed historic centre. A guided walk can bring the architecture, Indian Ocean trading history and the former slave market into context. Leave time for local food and an evening by the waterfront.', image: '/images/pages/zanzibar-stone-town.svg' },
      { id: 'beaches', heading: 'Find your stretch of coast', body: 'The north and east coasts offer different beach experiences, from the activity around Nungwi to quieter stays near Matemwe and the east coast villages. Tides can make a big difference to swimming and walks, especially on the east coast, so ask about the beach and tidal conditions before choosing a hotel.', image: '/images/pages/zanzibar-beaches.svg' },
      { id: 'mnemba', heading: 'Explore the reefs', body: 'A boat outing to the waters around Mnemba gives snorkellers and divers a chance to see coral and reef fish. Conditions, visibility and wildlife sightings vary with the weather and season. Choose a responsible operator, keep your distance from marine life and avoid touching or standing on coral.', image: '/images/pages/zanzibar-mnemba.svg' },
      { id: 'jozani', heading: 'Jozani forest and mangroves', body: 'Walk through Jozani Chwaka Bay National Park to look for the Zanzibar red colobus monkey and learn about the island’s forest habitats. A mangrove boardwalk offers a different view of the coast. Keep a respectful distance from wildlife and follow your guide’s instructions.', image: '/images/pages/zanzibar-jozani.svg' },
      // DRAFT (content pass, Dec 2026): our own words; see CONTENT_TODO.md.
      { id: 'spice-farms', heading: 'Visit a spice farm', body: '[Draft] Zanzibar earned the name "Spice Island" from its clove, nutmeg, cinnamon and black pepper plantations. A guided farm visit lets you see, smell and taste the spices growing, along with tropical fruit, and often ends with a simple Swahili lunch cooked with them.' },
      { id: 'prison-island', heading: 'Prison Island and the giant tortoises', body: '[Draft] A short boat ride from Stone Town, Changuu (Prison Island) is home to a colony of Aldabra giant tortoises, some of them more than a century old. The trip combines well with snorkelling on the nearby reefs and a sandbank stop on the way back.' },
      { id: 'best-time', heading: 'When to go', body: '[Draft] Zanzibar is warm all year. The driest and most popular months are roughly June to October and December to February. The long rains, around April and May, bring heavy showers, and some beach hotels close for part of that season.' },
      { id: 'getting-there', heading: 'Getting there', body: '[Draft] Zanzibar has its own international airport, close to Stone Town, with direct international flights as well as short domestic flights from Arusha, the Serengeti and Dar es Salaam. Fast ferries also cross from Dar es Salaam in about two hours. We arrange your flights or ferry and every transfer on the island.' },
    ],
    isPlaceholder: true,
  },
};
