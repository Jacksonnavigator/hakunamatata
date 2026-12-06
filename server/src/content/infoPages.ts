// Copy for About, Why Us, Reviews, FAQ, Travel Info, Contact, Blog, Search and Newsletter pages.
// Brand facts (offices, fleet, guides, fees, AMREF cover, 22 parks) come from the client brief.
// Everything else is DRAFT copy: TODO: confirm with client (see CONTENT_TODO.md).
// Team members are placeholders: never invent names or biographies.
import type { PageContent } from './pages.ts';
import { whyUs } from './brand.ts';

const placeholderMember = (role: string) => ({
  name: 'Team member to be confirmed',
  role,
  bio: 'Name, photo and biography to be supplied by Hakuna Matata Tanzania.',
  isPlaceholder: true,
});

export const infoPages: Record<string, PageContent> = {
  about: {
    slug: 'about',
    metaTitle: 'About Us & Our Team | Hakuna Matata Tanzania',
    metaDescription:
      'Hakuna Matata Tanzania is 100% locally owned and operated, with offices in Arusha, Dar es Salaam and Zanzibar.',
    eyebrow: 'About us',
    title: 'A Tanzanian company, run by Tanzanians',
    intro:
      'Tanzania safaris, hiking, vacation, and local activities. All 22 national parks and iconic reserves, planned by a team that lives here.',
    heroImage: '/images/pages/about.svg',
    features: whyUs,
    sections: [
      {
        id: 'offices',
        heading: 'Three offices across Tanzania',
        body: 'Our headquarters is in Arusha, the gateway to the northern safari circuit and Kilimanjaro. Branch offices in Dar es Salaam and Zanzibar look after southern safaris and the coast.',
      },
      {
        id: 'story',
        heading: 'Our story',
        body: '[Draft] The company history, founding year and founders’ story will be added once supplied by Hakuna Matata Tanzania.',
      },
    ],
    team: [
      placeholderMember('Role to be confirmed'),
      placeholderMember('Role to be confirmed'),
      placeholderMember('Role to be confirmed'),
    ],
    isPlaceholder: true,
  },
  'why-us': {
    slug: 'why-us',
    metaTitle: 'Why Travel With Us | Hakuna Matata Tanzania',
    metaDescription:
      'Locally owned, 7-seater Land Cruisers with a window seat for everyone, experienced naturalist guides and clear, itemised quotes.',
    eyebrow: 'Why us',
    title: 'Why travel with Hakuna Matata Tanzania',
    intro: 'What you can expect on every trip, whichever park, mountain or beach you choose.',
    heroImage: '/images/pages/why-us.svg',
    features: whyUs,
    sections: [
      {
        id: 'vehicles',
        heading: 'Vehicles built for game viewing',
        body: 'Extended 7-seater Land Cruisers with pop-up roofs, so everyone has a window seat. Charging points, Wi-Fi and a chilled fridge on board.',
      },
      {
        id: 'guides',
        heading: 'Experienced naturalist guides',
        body: 'Our guides are full-time Tanzanian naturalists with 8 to 15+ years in the field, trained in wilderness first aid.',
      },
      {
        id: 'pricing',
        // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
        heading: 'Itemised quotes',
        body: 'Every tailored quote lists park and concession fees line by line, so you can see exactly what is included. AMREF Flying Doctors cover is included.',
      },
      {
        id: 'coverage',
        heading: 'All of Tanzania',
        body: 'All 22 national parks and the iconic reserves, plus Kilimanjaro and Zanzibar, from our offices in Arusha, Dar es Salaam and Zanzibar.',
      },
    ],
    isPlaceholder: false,
  },
  reviews: {
    slug: 'reviews',
    metaTitle: 'Traveller Reviews | Hakuna Matata Tanzania',
    metaDescription: 'What travellers say about their safaris, Kilimanjaro climbs and Zanzibar holidays with Hakuna Matata Tanzania.',
    eyebrow: 'Reviews',
    title: 'What our travellers say',
    intro: 'Reviews from guests who have travelled with us.',
    heroImage: '/images/pages/reviews.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  faq: {
    slug: 'faq',
    metaTitle: 'Frequently Asked Questions | Hakuna Matata Tanzania',
    metaDescription: 'Answers to common questions about booking, payments, safaris, Kilimanjaro and Zanzibar.',
    eyebrow: 'FAQ',
    title: 'Frequently asked questions',
    intro: 'Can’t find your answer? Contact us and our team will help.',
    heroImage: '/images/pages/faq.svg',
    features: [],
    sections: [],
    faqGroups: [
      {
        id: 'booking',
        topic: 'Booking and payments',
        items: [
          {
            question: 'How do I book a trip?',
            answer: 'Choose a tour and send a booking request, or use Plan My Safari for a tailor-made trip. Our team confirms availability and your final price before you pay anything.',
          },
          {
            question: 'Is a deposit required?',
            answer: 'Yes. A deposit secures your booking; the amount is shown on your booking confirmation. The balance is due before travel. See our cancellation policy for details.',
          },
          {
            question: 'Which currency are prices in?',
            answer: 'All prices are in US dollars (USD), per person, unless stated otherwise.',
          },
          {
            question: 'Are park fees included?',
            // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
            answer: 'Park and concession fees are itemised in your quote, so you can see exactly what is included.',
          },
        ],
      },
      {
        id: 'safari',
        topic: 'On safari',
        items: [
          {
            question: 'What vehicles do you use?',
            answer: 'Extended 7-seater Land Cruisers with pop-up roofs, so everyone has a window seat, plus charging, Wi-Fi and a chilled fridge.',
          },
          {
            question: 'Who will guide us?',
            answer: 'Full-time Tanzanian naturalist guides with 8 to 15+ years in the field, trained in wilderness first aid.',
          },
          {
            question: 'Can I travel with children?',
            answer: '[Draft] Yes, many of our trips suit families. Tell us your children’s ages and we will recommend suitable parks and lodges.',
          },
        ],
      },
      {
        id: 'kilimanjaro',
        topic: 'Kilimanjaro',
        items: [
          {
            question: 'Which route should I choose?',
            answer: 'It depends on your time, budget and how much acclimatisation you want. Longer routes give a better chance of reaching the summit. Compare routes on our Kilimanjaro page.',
          },
          {
            question: 'Do I need climbing experience?',
            answer: '[Draft] No technical climbing is needed on the standard routes, but good fitness and a gradual ascent matter. Read our fitness and altitude advice before you go.',
          },
        ],
      },
      {
        id: 'travel',
        topic: 'Travel and safety',
        items: [
          {
            question: 'Do I need a visa?',
            answer: 'Most visitors need a visa. Rules change, so check the official Tanzania immigration website before you travel. See our Travel Info page for links.',
          },
          {
            question: 'Is medical evacuation cover included?',
            answer: 'AMREF Flying Doctors cover is included. You still need your own comprehensive travel insurance.',
          },
        ],
      },
    ],
    isPlaceholder: true,
  },
  'travel-info': {
    slug: 'travel-info',
    metaTitle: 'Tanzania Travel Information | Hakuna Matata Tanzania',
    metaDescription: 'Visas, health, packing, the best time to visit and safety tips for travelling to Tanzania and Zanzibar.',
    eyebrow: 'Travel info',
    title: 'Before you travel to Tanzania',
    intro:
      'Practical information to help you prepare. Visa and health rules change, so always check the official sources linked below before you travel.',
    heroImage: '/images/pages/travel-info.svg',
    features: [],
    sections: [
      {
        id: 'visas',
        heading: 'Visas',
        body: 'Most visitors need a visa to enter Tanzania, including Zanzibar. Apply through the official Tanzania Immigration eVisa website and allow plenty of time before travel.\n\nVisa requirements and fees change. Check the official website for the current rules for your nationality.',
      },
      {
        id: 'health',
        heading: 'Health and vaccinations',
        body: 'Speak to a travel health clinic or your doctor several weeks before travel about vaccinations and malaria prevention. A yellow fever certificate may be required depending on where you travel from.\n\nHealth entry requirements change. Check official health advice for Tanzania before you travel, and take out comprehensive travel insurance.',
      },
      {
        id: 'packing',
        heading: 'What to pack',
        body: 'Neutral-coloured, lightweight clothing in layers; a warm fleece for early game drives and the Ngorongoro rim; a sun hat, sunscreen and sunglasses; insect repellent; binoculars; and a soft-sided bag, which fits safari vehicles and light aircraft.\n\nClimbing Kilimanjaro? See the packing list on each route page.',
      },
      {
        id: 'best-time',
        heading: 'Best time to visit',
        body: 'The long dry season, roughly June to October, is the classic time for game viewing. January to February is calving season in the southern Serengeti. The long rains, around April and May, bring fewer visitors and lower rates.\n\nEach park page shows its best months.',
      },
      {
        id: 'safety',
        heading: 'Safety',
        body: 'Follow your guide’s instructions around wildlife at all times and stay in the vehicle unless told it is safe. In towns, take normal precautions with valuables. Respect local customs, especially in Stone Town, where modest dress is appreciated.\n\nCheck your government’s current travel advice for Tanzania before you travel.',
      },
    ],
    links: [
      { label: 'Tanzania Immigration: official eVisa portal', url: 'https://visa.immigration.go.tz/', note: 'Visa applications and current requirements' },
      { label: 'US CDC: Travelers’ health, Tanzania', url: 'https://wwwnc.cdc.gov/travel/destinations/traveler/none/tanzania', note: 'Vaccinations and health advice' },
      { label: 'UK FCDO: Tanzania travel advice', url: 'https://www.gov.uk/foreign-travel-advice/tanzania', note: 'Safety, entry requirements and health' },
      { label: 'US State Department: Tanzania', url: 'https://travel.state.gov/content/travel/en/international-travel/International-Travel-Country-Information-Pages/Tanzania.html', note: 'Entry, exit and safety information' },
    ],
    isPlaceholder: true,
  },
  contact: {
    slug: 'contact',
    metaTitle: 'Contact Us | Hakuna Matata Tanzania',
    metaDescription: 'Contact Hakuna Matata Tanzania by form, email, phone or WhatsApp. Offices in Arusha, Dar es Salaam and Zanzibar.',
    eyebrow: 'Contact',
    title: 'Get in touch',
    intro: 'Questions about a trip, a quote or a booking? Send us a message and our team will reply.',
    heroImage: '/images/pages/contact.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  blog: {
    slug: 'blog',
    metaTitle: 'Safari & Travel Blog | Hakuna Matata Tanzania',
    metaDescription: 'Safari tips, Kilimanjaro advice and Zanzibar guides from our team in Tanzania.',
    eyebrow: 'Blog',
    title: 'Stories and advice from Tanzania',
    intro: 'Safari tips, Kilimanjaro advice and Zanzibar guides from our team.',
    heroImage: '/images/pages/blog.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
  search: {
    slug: 'search',
    metaTitle: 'Search | Hakuna Matata Tanzania',
    metaDescription: 'Search safaris, parks, Kilimanjaro routes and articles.',
    eyebrow: 'Search',
    title: 'Search the site',
    intro: 'Find safaris, parks, Kilimanjaro routes and articles.',
    heroImage: '/images/pages/safaris.svg',
    features: [],
    sections: [],
    isPlaceholder: false,
  },
  newsletter: {
    slug: 'newsletter',
    metaTitle: 'Newsletter | Hakuna Matata Tanzania',
    metaDescription: 'Occasional safari news, travel tips and offers from Hakuna Matata Tanzania.',
    eyebrow: 'Newsletter',
    title: 'Safari news in your inbox',
    intro: 'Occasional emails with travel tips, news and offers. Unsubscribe at any time.',
    heroImage: '/images/pages/home.svg',
    features: [],
    sections: [],
    isPlaceholder: true,
  },
};
