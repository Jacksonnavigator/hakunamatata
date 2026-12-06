// Pages added in the client feedback pass (Part 2: navigation). Confirmed brief facts only (offices,
// fleet, guides, AMREF cover, 22 parks); everything else is marked [Draft] and listed in CONTENT_TODO.md.
// Our Story, Responsible Tourism, Camping Safaris and Cultural Experiences are placeholders: their
// text is the client's own, loaded verbatim in Part 3 from content/client/*.md.
import type { PageContent } from './pages.ts';

const awaiting = (what: string): PageContent['sections'] => [
  {
    id: 'coming-soon',
    heading: 'Text to be supplied',
    body: `[Placeholder] ${what} will be added in Hakuna Matata Tanzania's own words.`,
  },
];

export const navPages: Record<string, PageContent> = {
  'northern-circuit': {
    slug: 'northern-circuit',
    metaTitle: 'Northern Circuit Safaris | Hakuna Matata Tanzania',
    metaDescription: 'Serengeti, Ngorongoro, Tarangire and the other parks of the northern safari circuit, planned from our Arusha headquarters.',
    eyebrow: 'Safaris',
    title: 'The Northern Circuit',
    intro: 'The classic safari country around Arusha, where our headquarters is based.',
    heroImage: '/images/pages/northern-circuit.svg',
    features: [],
    sections: [
      {
        id: 'overview',
        heading: 'About the circuit',
        body: '[Draft] The northern parks are close together, so a few days can cover the Serengeti plains, the Ngorongoro Crater and the baobab country of Tarangire. Every trip is tailor-made: tell us your dates and interests and we will send a quote.',
      },
    ],
    isPlaceholder: true,
  },
  'southern-circuit': {
    slug: 'southern-circuit',
    metaTitle: 'Southern Circuit Safaris | Hakuna Matata Tanzania',
    metaDescription: 'Nyerere, Ruaha, Mikumi and the Udzungwa Mountains: the quieter southern parks, planned from our Dar es Salaam office.',
    eyebrow: 'Safaris',
    title: 'The Southern Circuit',
    intro: 'Big, quiet wilderness, looked after by our branch office in Dar es Salaam.',
    heroImage: '/images/pages/southern-circuit.svg',
    features: [],
    sections: [
      {
        id: 'overview',
        heading: 'About the circuit',
        body: '[Draft] The southern parks are larger and see fewer visitors. They combine well with a few days on Zanzibar. Every trip is tailor-made: tell us your dates and interests and we will send a quote.',
      },
    ],
    isPlaceholder: true,
  },
  'our-guides': {
    slug: 'our-guides',
    metaTitle: 'Our Guides | Hakuna Matata Tanzania',
    metaDescription: 'Full-time Tanzanian naturalist guides with 8 to 15+ years in the field, trained in wilderness first aid.',
    eyebrow: 'About us',
    title: 'Our guides',
    intro: 'Full-time Tanzanian naturalist guides with 8 to 15+ years in the field.',
    heroImage: '/images/pages/our-guides.svg',
    features: [
      { title: 'Full-time naturalists', body: 'Our guides work with us full time and are Tanzanian naturalists.' },
      { title: '8 to 15+ years', body: 'Between 8 and more than 15 years of guiding experience in the field.' },
      { title: 'Wilderness first aid', body: 'Every guide is trained in wilderness first aid.' },
      { title: 'AMREF Flying Doctors', body: 'Evacuation cover with AMREF Flying Doctors is included on every trip.' },
    ],
    sections: [
      {
        id: 'team',
        heading: 'Meet the guides',
        body: '[Placeholder] Guide names, photos and biographies will be added once supplied by Hakuna Matata Tanzania.',
      },
    ],
    isPlaceholder: true,
  },
  'our-safari-vehicles': {
    slug: 'our-safari-vehicles',
    metaTitle: 'Our Safari Vehicles | Hakuna Matata Tanzania',
    metaDescription: 'Extended 7-seater Land Cruisers with pop-up roofs, a window seat for everyone, charging, Wi-Fi and a chilled fridge.',
    eyebrow: 'About us',
    title: 'Our safari vehicles',
    intro: 'Extended 7-seater Land Cruisers, built for game viewing.',
    heroImage: '/images/pages/our-safari-vehicles.svg',
    features: [
      { title: 'A window seat for everyone', body: 'Extended 7-seater Land Cruisers, so every guest sits by a window.' },
      { title: 'Pop-up roofs', body: 'Stand up for open views and photography.' },
      { title: 'Charging and Wi-Fi', body: 'Charging points and Wi-Fi on board.' },
      { title: 'A chilled fridge', body: 'Cold drinks between game drives.' },
    ],
    sections: [
      {
        id: 'photos',
        heading: 'Fleet photos',
        body: '[Placeholder] Photos of the Hakuna Matata Tanzania fleet will be added once supplied.',
      },
    ],
    isPlaceholder: true,
  },
  'tailor-made': {
    slug: 'tailor-made',
    metaTitle: 'Tailor-Made Tanzania Trips | Hakuna Matata Tanzania',
    metaDescription: 'Every safari, climb and beach stay is planned around your dates, interests and comfort level. Request a tailored quote.',
    eyebrow: 'Tailor-made',
    title: 'Every trip, planned around you',
    intro: 'Tell us when you want to travel and what you love, and our team will send a tailored quote.',
    heroImage: '/images/pages/tailor-made.svg',
    features: [],
    sections: [
      {
        id: 'how',
        heading: 'How it works',
        body: '[Draft] Share your dates, the number of travellers and what you would like to see. Our team in Arusha, Dar es Salaam or Zanzibar plans a route and sends you an itemised quote. We adjust it with you until it is right.',
      },
      {
        id: 'what',
        heading: 'What we can plan',
        body: '[Draft] Safaris in all 22 national parks and the iconic reserves, Kilimanjaro climbs, Zanzibar stays and day trips, on their own or combined.',
      },
    ],
    isPlaceholder: true,
  },
  'our-story': {
    slug: 'our-story',
    metaTitle: 'Our Story | Hakuna Matata Tanzania',
    metaDescription: 'The story of Hakuna Matata Tanzania, a locally owned and operated Tanzanian company.',
    eyebrow: 'About us',
    title: 'Our story',
    intro: 'A Tanzanian company, run by Tanzanians.',
    heroImage: '/images/pages/our-story.svg',
    features: [],
    sections: awaiting('The company history'),
    isPlaceholder: true,
  },
  'responsible-tourism': {
    slug: 'responsible-tourism',
    metaTitle: 'Responsible Tourism | Hakuna Matata Tanzania',
    metaDescription: 'Our purpose, mission, vision and commitments as a locally owned Tanzanian company.',
    eyebrow: 'About us',
    title: 'Responsible tourism',
    intro: 'Our purpose, mission and commitments.',
    heroImage: '/images/pages/responsible-tourism.svg',
    features: [],
    sections: awaiting('Our purpose, mission, vision and commitments'),
    isPlaceholder: true,
  },
  'camping-safaris': {
    slug: 'camping-safaris',
    metaTitle: 'Camping Safaris | Hakuna Matata Tanzania',
    metaDescription: 'Camping safaris in Tanzania with Hakuna Matata Tanzania.',
    eyebrow: 'Safaris',
    title: 'Camping safaris',
    intro: 'Sleep under canvas in the parks.',
    heroImage: '/images/pages/camping-safaris.svg',
    features: [],
    sections: awaiting('The camping safari description'),
    isPlaceholder: true,
  },
  'cultural-experiences': {
    slug: 'cultural-experiences',
    metaTitle: 'Cultural Experiences | Hakuna Matata Tanzania',
    metaDescription: 'Cultural experiences in Tanzania, including visits to the Hadzabe and Datoga communities.',
    eyebrow: 'Safaris',
    title: 'Cultural experiences',
    intro: 'Meet the communities of Tanzania, including the Hadzabe and Datoga.',
    heroImage: '/images/pages/cultural-experiences.svg',
    features: [],
    sections: awaiting('The Hadzabe and Datoga experience'),
    // No photos of Hadzabe or Datoga people except the client's own consented images.
    photoSlots: [
      "Hadzabe community visit at Lake Eyasi (the client's own consented photo)",
      "Datoga blacksmith or homestead visit (the client's own consented photo)",
    ],
    isPlaceholder: true,
  },
};
