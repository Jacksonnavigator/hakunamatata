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
      { icon: 'vehicle', title: 'A window seat for everyone', body: 'Extended 7-seater Land Cruisers with pop-up roofs, charging, Wi-Fi and a chilled fridge.', image: '/images/tours/serengeti-6-day-safari-2.svg' },
      { icon: 'guide', title: 'Naturalist guides', body: 'Full-time Tanzanian guides with 8 to 15+ years in the field, trained in wilderness first aid.', image: '/images/parks/tarangire.svg' },
      // DRAFT wording (client feedback pass, see CONTENT_TODO.md).
      { icon: 'fees', title: 'Itemised quotes', body: 'Every quote lists park and concession fees line by line, so you know what is included.', image: '/images/pages/rate-guide.svg' },
      { icon: 'medical', title: 'AMREF Flying Doctors', body: 'Emergency air evacuation cover is included on every trip.', image: '/images/parks/ngorongoro.svg' },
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
      { icon: 'medical', title: 'safety matters to you', body: 'AMREF Flying Doctors cover and first-aid-trained guides on every trip.' },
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
};
