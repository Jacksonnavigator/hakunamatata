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
      // The sections below are the client's own words (content/client/our-story.md, hadzabe-datoga.md, camping-safaris.md).
      {
        id: 'contrasts',
        heading: 'A country of extraordinary contrasts',
        body: 'Tanzania is a country of extraordinary contrasts. From the vast plains of the Serengeti and the ancient volcanic landscapes of Ngorongoro to the baobab-dotted wilderness of Tarangire, the shores of Lake Victoria and the foothills of Mount Kilimanjaro, every region has its own character, history and story to tell.',
      },
      {
        id: 'lake-eyasi',
        heading: 'Add the Hadzabe and Datoga of Lake Eyasi',
        body: 'A visit to the Hadzabe and Datoga communities around Lake Eyasi is an opportunity to experience this lesser-known side of Tanzania. Away from the usual safari routes, this cultural encounter introduces you to two distinct communities whose traditional lifestyles, skills and relationship with the natural environment have been shaped over generations.\n\nAt HAKUNA MATATA TANZANIA, we can incorporate this experience into your Northern Circuit safari, combining it with destinations such as Ngorongoro, Serengeti, Tarangire or Lake Manyara.',
      },
      {
        id: 'camping',
        heading: 'Camping on the northern circuit',
        body: "For travellers seeking an adventurous, affordable and rewarding way to explore Tanzania's northern safari circuit, basic camping safaris offer an excellent opportunity to experience the country's remarkable national parks without compromising on the essential elements of a memorable safari.\n\nWhether you are exploring the vast plains of the Serengeti, discovering the wildlife-rich landscapes of Tarangire, visiting Lake Manyara or experiencing the spectacular Ngorongoro Conservation Area, a basic camping safari allows you to enjoy Tanzania's wilderness in a more intimate and adventurous way.",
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
      // The client's own words (content/client/our-story.md).
      {
        id: 'beyond',
        heading: 'Beyond the familiar safari routes',
        body: 'We also believe that some of Tanzania’s most rewarding discoveries lie beyond the familiar safari routes. This is why we value opportunities to introduce our guests to lesser-explored destinations, local traditions, historical places and authentic encounters that reveal a deeper understanding of the country.',
      },
      // DRAFT (content pass, Dec 2026): our own words; see CONTENT_TODO.md.
      {
        id: 'parks',
        heading: 'The parks of the south',
        body: '[Draft] Nyerere National Park, created from the northern part of the Selous Game Reserve, is one of the largest protected areas in Africa. The Rufiji River and its lakes make it ideal for boat safaris, alongside game drives and guided walks.\n\nRuaha National Park is known for its big lion prides, large elephant herds and rugged baobab landscapes along the Great Ruaha River. Mikumi, the closest of the southern parks to Dar es Salaam, has open plains that are good for a short safari, and the forested Udzungwa Mountains next door are a destination for hikers and primate lovers.',
      },
      {
        id: 'when',
        heading: 'When to go',
        body: '[Draft] The dry season, roughly June to October, is the best time for game viewing in the south, as wildlife gathers along the rivers. Some camps close during the long rains, around April and May.',
      },
      {
        id: 'getting-there',
        heading: 'Getting there',
        body: '[Draft] Southern safaris usually start in Dar es Salaam. Light aircraft fly to airstrips in Nyerere and Ruaha, and Mikumi is reachable by road. The south combines easily with a few days on Zanzibar.',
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
      // The client's own words (content/client/about-us.md, camping-safaris.md).
      {
        id: 'people',
        heading: 'Our people, our strength',
        body: 'We value the people behind every successful journey. From our guides and drivers to our wider team and local partners, we believe everyone deserves dignity, respect, fair compensation and decent working conditions, together with opportunities to develop and grow.',
      },
      {
        id: 'on-safari',
        heading: 'Your guide on safari',
        body: "Throughout the day, your professional driver-guide takes you through the remarkable landscapes of Tanzania's northern parks, sharing knowledge about wildlife, animal behaviour, ecosystems and the surrounding environment.",
      },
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
        id: 'built-for-safari',
        heading: 'Built for game viewing',
        body: '[Draft] Our safaris run in Toyota Land Cruisers, the four-wheel-drive vehicle used across East Africa for its strength on rough tracks, river crossings and the steep road into Ngorongoro Crater. Each one is extended to seat seven guests, with wide side windows so that no one is stuck in a middle seat.\n\nThe pop-up roof lifts so you can stand for open, all-round views and steady photographs, and gives shade on hot afternoons.',
      },
      {
        id: 'on-board',
        heading: 'On board',
        body: '[Draft] Every vehicle carries charging points for cameras and phones, on-board Wi-Fi where there is mobile signal, a cool box or fridge for drinks, binoculars, a first-aid kit and a radio to stay in touch with other guides about sightings. Bottled water is provided throughout the day.',
      },
      {
        id: 'safety',
        heading: 'Safety and maintenance',
        body: '[Draft] Vehicles are serviced between safaris and checked every morning by your guide, who is also a trained driver-mechanic. Each one carries spare tyres, recovery equipment and a first-aid kit, and every guest is covered by the AMREF Flying Doctors evacuation service.\n\nWe keep group sizes small: a private safari has the vehicle to itself, and you will never share it with more than seven guests.',
      },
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
      // The sections below are the client's own words (content/client/our-story.md, camping-safaris.md).
      {
        id: 'approach',
        heading: 'No two journeys should be identical',
        body: 'At HAKUNA MATATA TANZANIA, we believe that no two travellers are alike, and no two journeys should be identical. We therefore approach every safari as an individual experience, carefully considering each guest’s interests, expectations, travel style and sense of adventure. Whether the desire is to witness the Great Migration, explore Tanzania’s celebrated national parks, discover remote and lesser-known landscapes, encounter local cultures or simply enjoy the beauty of Africa at a more relaxed pace, every journey is thoughtfully planned around the individual.\n\nOur approach combines local expertise, personal attention and carefully considered travel arrangements. From the selection of destinations and accommodation to the guiding experience and the smaller details along the way, we place great importance on creating journeys that are seamless, enriching and genuinely memorable.',
      },
      {
        id: 'accommodation',
        heading: 'Choose how you stay',
        body: 'Our safaris are privately arranged and thoughtfully tailored around you, with the flexibility to combine different accommodation categories where appropriate.\n\nWhether you choose basic camping, mid-range accommodation, luxury tented camps or lodges, our commitment remains the same: to create a rewarding and memorable journey through Tanzania.\n\nThere is no single way to experience Tanzania. The best accommodation choice is the one that matches your expectations, interests, comfort requirements and budget.',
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
    intro: 'Rooted in Tanzania. Inspired by its people, nature and heritage.',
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
    intro: 'Our Purpose: A Lasting Legacy for Tanzania',
    heroImage: '/images/pages/responsible-tourism.svg',
    features: [],
    sections: awaiting('Our purpose, mission, vision and commitments'),
    isPlaceholder: true,
  },
  'camping-safaris': {
    slug: 'camping-safaris',
    metaTitle: 'Camping Safaris | Hakuna Matata Tanzania',
    metaDescription: "Basic camping safaris on Tanzania's northern circuit: a private dome tent, sleeping equipment and a dedicated safari cook, at public campsites inside and outside the parks.",
    eyebrow: 'Safaris',
    title: 'Camping safaris',
    intro: 'Sleep beneath the African sky, wake up to the sounds of the wilderness and discover the beauty of Tanzania through an authentic camping safari.',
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
    intro: 'Discover the cultures and traditions of Lake Eyasi',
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
