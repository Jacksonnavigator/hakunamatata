// Site-wide configuration and fixed brand facts from the client brief.
// Editable content (tours, parks, rates, reviews, posts) comes from the API, not from here.

export const site = {
  name: 'Hakuna Matata Tanzania',
  shortName: 'Hakuna Matata',
  tagline:
    'Tanzania safaris, hiking, vacation, and local activities. All 22 national parks and iconic reserves.',
  url: import.meta.env.VITE_SITE_URL || 'https://hakunamatata-tanzania.com',
  whatsappNumber: import.meta.env.VITE_WHATSAPP_NUMBER || '', // TODO: confirm with client
  email: '', // TODO: confirm with client — public contact email
  phone: '', // TODO: confirm with client — public phone number
  offices: [
    { city: 'Arusha', role: 'Headquarters', address: 'Address to be confirmed' }, // TODO: confirm with client
    { city: 'Dar es Salaam', role: 'Branch office', address: 'Address to be confirmed' }, // TODO: confirm with client
    { city: 'Zanzibar', role: 'Branch office', address: 'Address to be confirmed' }, // TODO: confirm with client
  ],
  pricingNote: 'All prices are in US dollars (USD), per person, unless stated otherwise.',
} as const;
