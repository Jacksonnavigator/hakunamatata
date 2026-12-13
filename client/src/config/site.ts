// Site-wide configuration and fixed brand facts from the client brief.
// Editable content (tours, parks, rates, reviews, posts) comes from the API, not from here.
// Contact details (email, phone, WhatsApp, office addresses) come from GET /api/site (server env vars).

export const site = {
  name: 'Hakuna Matata Tanzania',
  shortName: 'Hakuna Matata',
  tagline:
    'Tanzania safaris, hiking, vacation, and local activities. All 22 national parks and iconic reserves.',
  url: import.meta.env.VITE_SITE_URL || 'https://hakunamatata-tanzania.com',
  pricingNote: 'All prices are in US dollars (USD), per person, unless stated otherwise.',
} as const;

export const publicStatic = import.meta.env.VITE_PUBLIC_STATIC === 'true';
