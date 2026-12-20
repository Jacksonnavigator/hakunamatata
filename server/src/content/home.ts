// Home page sections (redesign). DRAFT copy written from the client's confirmed facts only
// (listed in CONTENT_TODO.md for client review). Images are placeholder paths; a processed photo
// replaces each one automatically when it exists.

export interface HomeCard {
  /** Icon key, mapped to an icon on the client */
  icon: string;
  title: string;
  body: string;
  image?: string;
}

export interface HomePillar {
  id: string;
  title: string;
  tagline: string;
  to: string;
  image: string;
}

export interface HomeBlocks {
  planner: { heading: string; note: string };
  intro: { heading: string; body: string };
  pillars: HomePillar[];
  why: { heading: string; items: HomeCard[] };
  adventures: { heading: string; intro: string };
  expert: { heading: string; body: string };
  match: { heading: string; items: HomeCard[] };
  credentials: { heading: string; note: string };
  stories: { heading: string; intro: string };
  social: { heading: string; intro: string };
  closing: { heading: string };
  /** The client's home page text, word for word (December 2026). */
  story: HomeStory;
}

export interface HomeStory {
  heading: string;
  paragraphs: string[];
  tagline: string;
  sections: { heading: string; to?: string; body: string[] }[];
  closing: string;
}

export const homeBlocks: HomeBlocks = {
  planner: {
    heading: 'Where do we start?',
    note: 'Free itinerary and quote. No commitment.',
  },
  intro: {
    heading: 'Experience Tanzania, Authentically',
    body: 'We are a Tanzanian team with offices in Arusha, Dar es Salaam and Zanzibar. For more than 15 years we have planned and guided safaris, Kilimanjaro climbs and island escapes for travellers from all over the world.',
  },
  pillars: [
    { id: 'safari', title: 'Tanzania safari', tagline: 'Serengeti, Ngorongoro and all 22 national parks', to: '/safaris', image: '/images/pages/safaris.svg' },
    { id: 'kilimanjaro', title: 'Climb Kilimanjaro', tagline: 'Five routes to Uhuru Peak, 5,895m', to: '/kilimanjaro', image: '/images/pages/kilimanjaro.svg' },
  ],
  why: {
    heading: 'Why travel with us',
    items: [
      { icon: 'local', title: '100% local', body: 'Tanzanian-owned and operated, with offices in Arusha, Dar es Salaam and Zanzibar.', image: '/images/pages/about.svg' },
      { icon: 'years', title: '15+ years', body: 'More than fifteen years of planning and guiding trips across Tanzania.', image: '/images/pages/why-us.svg' },
      { icon: 'safaris', title: '2,400+ safaris', body: 'Over 2,400 safaris planned and guided by our team.', image: '/images/parks/serengeti.svg' },
      { icon: 'rating', title: '4.9 rating', body: 'An average 4.9 rating from the travellers we have guided.', image: '/images/pages/reviews.svg' },
      { icon: 'vehicle', title: 'A window seat for everyone', body: 'Toyota Land Cruisers with six window seats in the cabin, a pop-up roof, charging points and a safari fridge.', image: '/images/tours/serengeti-6-day-safari-2.svg' },
      { icon: 'guide', title: 'Naturalist guides', body: 'Full-time Tanzanian guides with 8 to 15+ years in the field, trained in wilderness first aid.', image: '/images/parks/tarangire.svg' },
      // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
      { icon: 'fees', title: 'Itemised quotes', body: 'Every quote lists park and concession fees line by line, so you know what is included.', image: '/images/pages/rate-guide.svg' },
      { icon: 'medical', title: '24/7 support on safari', body: 'Our operations team stays in contact with you throughout your trip.', image: '/images/parks/ngorongoro.svg' },
    ],
  },
  adventures: {
    heading: 'Our popular adventures',
    intro: 'Every trip can be tailored to your dates, pace and budget.',
  },
  expert: {
    heading: 'Talk to a Tanzania expert',
    body: 'Not sure where to start? Tell us your dates and ideas, and one of our Arusha team will suggest the parks, route or island stay that suits you best.',
  },
  match: {
    heading: 'Hakuna Matata is the right match if:',
    items: [
      { icon: 'local', title: 'you want a Tanzanian team', body: 'You would rather plan with people who live here than with a booking agent overseas.' },
      { icon: 'guide', title: 'you want to understand what you see', body: 'Our naturalist guides have 8 to 15+ years in the field and love to share it.' },
      { icon: 'vehicle', title: 'you want a window seat', body: 'Everyone gets one in our extended Land Cruisers with pop-up roofs.' },
      // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
      { icon: 'fees', title: 'you want a clear quote', body: 'Your tailored quote itemises park and concession fees, so you can see what is included.' },
      { icon: 'medical', title: 'safety matters to you', body: 'First-aid-trained guides and 24/7 operations support on every trip.' },
      { icon: 'planet', title: 'you care about your impact', body: 'We are a TANAPA partner and TATO member, working in a B Corp aligned way.' },
    ],
  },
  credentials: {
    heading: 'Credentials and memberships',
    note: 'Official logos will be added once supplied.',
  },
  stories: {
    heading: 'Stories from Tanzania',
    intro: 'Guides and ideas from our team to help you plan.',
  },
  social: {
    heading: 'Follow our trips',
    intro: 'Photos and films from the field.',
  },
  closing: {
    heading: 'Ready to plan your next adventure?',
  },
  story: {
    "heading": "Discover Tanzania Beyond the Ordinary",
    "paragraphs": [
      "At HAKUNA MATATA TANZANIA, we believe that discovering a country should be about far more than visiting its most celebrated destinations. It is about understanding its character, connecting with its people, appreciating its natural heritage and experiencing the remarkable diversity that makes Tanzania so extraordinary.",
      "Proudly Tanzanian-owned and deeply rooted in the country we call home, we bring together first-hand local knowledge, a genuine passion for travel and a wealth of guiding experience to create journeys that go beyond the ordinary. From the vast, wildlife-rich plains of the Serengeti and the magnificent Ngorongoro Conservation Area to the secluded corners of the country where traditional cultures and everyday life remain closely connected to the land, we invite you to discover Tanzania from a more personal perspective.",
      "Our approach is centred on you. Every journey is individually planned, taking into consideration your interests, expectations, preferred pace and the experiences that matter most to you. Whether your dream is to witness Africa’s extraordinary wildlife, explore remote and unspoilt landscapes, encounter fascinating cultures or simply embrace the freedom of travelling at your own pace, we bring together the right experiences to make your time in Tanzania truly meaningful.",
      "We pay attention to the details that make a difference. From the choice of destinations and accommodation to the people who accompany you along the way, every element is thoughtfully considered to ensure a smooth, rewarding and memorable experience. Our aim is not simply to take you places, but to help you connect with them."
    ],
    "tagline": "Local Knowledge. Personal Journeys. Exceptional Experiences.",
    "sections": [
      {
        "heading": "Our Guides – The People Behind Your Journey",
        "to": "/our-guides",
        "body": [
          "We believe that the quality of a safari is defined not only by the places you visit, but also by the people who bring those places to life.",
          "Our professional Tanzanian guides are at the heart of everything we do. With extensive experience in the field and an intimate understanding of Tanzania’s geography, wildlife, ecosystems and cultural heritage, they offer much more than a guided tour. They provide valuable insight into the natural world, interpret the behaviour of wildlife, share knowledge of conservation and introduce you to the traditions, histories and everyday lives of the communities that make Tanzania unique.",
          "Their experience, enthusiasm and commitment to responsible guiding create an atmosphere in which curiosity, discovery and appreciation come naturally. Equally important are their professionalism, attentiveness and dedication to your comfort and safety throughout the journey.",
          "With a genuine connection to the land and a passion for sharing their country, our guides ensure that every safari is informative, engaging and enriched by authentic local perspectives."
        ]
      },
      {
        "heading": "Our Safari Vehicles – Comfort, Safety and Reliability",
        "to": "/our-safari-vehicles",
        "body": [
          "The journey itself is an essential part of the safari experience. That is why we place great importance on providing reliable, well-maintained and purpose-equipped 4x4 safari vehicles, designed to handle Tanzania’s diverse terrain and the demands of extended journeys in the wilderness.",
          "Our safari vehicles offer comfortable seating, excellent visibility for wildlife observation and pop-up roofs that allow guests to enjoy unobstructed views of the surrounding landscapes and remarkable wildlife. Carefully prepared for the conditions of Tanzania’s national parks and conservation areas, they provide the practicality, reliability and flexibility required for an enjoyable safari.",
          "Together with our experienced driver-guides, our vehicles allow us to explore at a comfortable pace, follow wildlife encounters and reach destinations that make each journey distinctive."
        ]
      },
      {
        "heading": "More Than a Safari – A Deeper Connection with Tanzania",
        "body": [
          "At HAKUNA MATATA TANZANIA, we want every guest to leave with more than photographs and memories of extraordinary wildlife. We hope you take home a deeper appreciation of Tanzania – its landscapes, its people, its cultures and the natural heritage that makes this country so special.",
          "Every journey is an opportunity to discover, learn, connect and experience something genuinely different."
        ]
      }
    ],
    "closing": "Your journey. Our Tanzania. An experience beyond the ordinary."
  },
};
