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
    heroImage: '/images/pages/home.svg',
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
    intro: 'The perfect place to slow down after a safari or a climb, from our own branch office on the island.',
    heroImage: '/images/pages/zanzibar.svg',
    features: [],
    sections: [
      { id: 'stone-town', heading: 'Stone Town', body: 'A UNESCO World Heritage old town of carved doors, narrow lanes, markets and Swahili history.', image: '/images/pages/zanzibar-stone-town.svg' },
      { id: 'beaches', heading: 'Beaches', body: 'White sand and turquoise water on the north and east coasts, from lively Nungwi to quiet Matemwe.', image: '/images/pages/zanzibar-beaches.svg' },
      { id: 'mnemba', heading: 'Mnemba Atoll', body: 'Snorkel and dive among coral gardens, turtles and dolphins in a protected marine area.', image: '/images/pages/zanzibar-mnemba.svg' },
      { id: 'jozani', heading: 'Jozani Forest', body: "Home of the rare Zanzibar red colobus monkey, with mangrove boardwalks.", image: '/images/pages/zanzibar-jozani.svg' },
    ],
    isPlaceholder: true,
  },
};
