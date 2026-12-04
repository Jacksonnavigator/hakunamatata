// Tour and Kilimanjaro route seed data.
// CONFIRMED by client brief: the six featured "from" prices (priceConfirmed: true).
// TODO: confirm with client — every itinerary, inclusion/exclusion list, FAQ, route success rate,
// difficulty, packing list and the combo tour price below (see CONTENT_TODO.md).

type Category = 'SAFARI' | 'KILIMANJARO' | 'ZANZIBAR' | 'COMBO';
type Style = 'BUDGET' | 'MIDRANGE' | 'LUXURY';

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  accommodation?: string;
  meals?: string;
}

export interface TourSeed {
  slug: string;
  title: string;
  category: Category;
  style: Style;
  durationDays: number;
  summary: string;
  fromPriceUsd: number;
  priceConfirmed: boolean;
  featured: boolean;
  parkSlugs: string[];
  routeSlug?: string;
  highlights: string[];
  itinerary: ItineraryDay[];
}

const PLACEHOLDER_NOTE = 'Placeholder itinerary — awaiting confirmation from Hakuna Matata Tanzania.';

/** Builds a clearly labelled placeholder day-by-day plan from a list of day titles. */
function draftItinerary(titles: string[]): ItineraryDay[] {
  return titles.map((title, i) => ({
    day: i + 1,
    title,
    description: PLACEHOLDER_NOTE, // TODO: confirm with client
    accommodation: 'To be confirmed', // TODO: confirm with client
    meals: 'To be confirmed', // TODO: confirm with client
  }));
}

export const defaultInclusions = [
  'All TANAPA, Ngorongoro and concession fees, itemised and locked at deposit',
  'Extended 7-seater Land Cruiser with guaranteed window seat and pop-up roof',
  'Full-time Tanzanian naturalist guide',
  'AMREF Flying Doctors evacuation cover',
  'Onboard Wi-Fi, 220V/USB charging and chilled fridge',
  'Airport transfers', // TODO: confirm with client
  'Accommodation and meals as listed', // TODO: confirm with client
];

export const defaultExclusions = [
  'International flights', // TODO: confirm with client
  'Tanzania visa', // TODO: confirm with client
  'Travel insurance', // TODO: confirm with client
  'Gratuities for guides and staff', // TODO: confirm with client
];

export const defaultFaqs = [
  { question: 'Are park fees included in the price?',
    answer: 'Yes. All TANAPA, Ngorongoro and concession fees, plus any bush flights, are itemised in your quote and locked at deposit. There are no hidden fees.' },
  { question: 'What vehicle will we travel in?',
    answer: 'An extended 7-seater Land Cruiser with a guaranteed window seat for every traveller, pop-up roof, 220V/USB charging, onboard Wi-Fi and a chilled fridge.' },
  { question: 'Who will guide us?',
    answer: 'A full-time Tanzanian naturalist guide with 8 to 15+ years of experience, trained in wilderness first aid. English as standard; French, Spanish, German or Italian on request.' },
];

export const tours: TourSeed[] = [
  { slug: 'serengeti-6-day-safari', title: '6-Day Serengeti Safari', category: 'SAFARI', style: 'MIDRANGE',
    durationDays: 6, fromPriceUsd: 3850, priceConfirmed: true, featured: true,
    summary: 'Six days following the herds across the Serengeti, with Ngorongoro Crater and Tarangire on the way.',
    parkSlugs: ['serengeti', 'ngorongoro', 'tarangire'],
    highlights: ['Great Migration (seasonal)', 'Big cats of the central Serengeti', 'Ngorongoro Crater floor'], // TODO: confirm with client
    itinerary: draftItinerary(['Arusha to Tarangire', 'Tarangire to Central Serengeti', 'Full day Serengeti', 'Full day Serengeti', 'Serengeti to Ngorongoro', 'Ngorongoro Crater to Arusha']) },
  { slug: 'kilimanjaro-lemosho-8-day', title: 'Kilimanjaro Lemosho Route, 8 Days', category: 'KILIMANJARO', style: 'MIDRANGE',
    durationDays: 8, fromPriceUsd: 2290, priceConfirmed: true, featured: true, routeSlug: 'lemosho',
    summary: 'Our favourite route to Uhuru Peak: quiet western approach, Shira Plateau and excellent acclimatisation.',
    parkSlugs: ['kilimanjaro'],
    highlights: ['Uhuru Peak, 5,895m', 'Shira Plateau', 'Barranco Wall'],
    itinerary: draftItinerary(['Londorossi Gate to Mti Mkubwa', 'Mti Mkubwa to Shira 1', 'Shira 1 to Shira 2', 'Shira 2 to Lava Tower to Barranco', 'Barranco to Karanga', 'Karanga to Barafu', 'Summit day: Uhuru Peak, descend to Mweka', 'Mweka Camp to Mweka Gate']) },
  { slug: 'zanzibar-6-day-escape', title: '6-Day Zanzibar Escape', category: 'ZANZIBAR', style: 'MIDRANGE',
    durationDays: 6, fromPriceUsd: 1950, priceConfirmed: true, featured: true,
    summary: 'Stone Town history, snorkelling at Mnemba Atoll, red colobus in Jozani Forest and slow beach days.',
    parkSlugs: [],
    highlights: ['Stone Town walking tour', 'Mnemba Atoll snorkelling', 'Jozani Forest'],
    itinerary: draftItinerary(['Arrive Zanzibar, Stone Town', 'Stone Town and spice farm', 'Transfer to the beach', 'Mnemba Atoll snorkelling', 'Jozani Forest', 'Departure']) },
  { slug: 'ngorongoro-crater-day-safari', title: 'Ngorongoro Crater Safari', category: 'SAFARI', style: 'MIDRANGE',
    durationDays: 1, fromPriceUsd: 890, priceConfirmed: true, featured: true,
    summary: 'Descend into the caldera for a full day among rhino, lion and flamingo.',
    parkSlugs: ['ngorongoro'],
    highlights: ['Black rhino', 'Crater floor game drive'],
    itinerary: draftItinerary(['Ngorongoro Crater full day']) }, // TODO: confirm with client — duration of the $890 package
  { slug: 'tarangire-safari', title: 'Tarangire Safari, 2-3 Days', category: 'SAFARI', style: 'MIDRANGE',
    durationDays: 2, fromPriceUsd: 1290, priceConfirmed: true, featured: true,
    summary: 'A short, rewarding safari among baobabs and Tarangire\'s great elephant herds.',
    parkSlugs: ['tarangire', 'lake-manyara'],
    highlights: ['Elephant herds', 'Baobab landscapes'],
    itinerary: draftItinerary(['Arusha to Tarangire', 'Tarangire morning drive and return']) },
  { slug: 'nyerere-selous-safari', title: 'Nyerere (Selous) Safari, 3-4 Days', category: 'SAFARI', style: 'MIDRANGE',
    durationDays: 3, fromPriceUsd: 2650, priceConfirmed: true, featured: true,
    summary: 'Boat safaris on the Rufiji, walking with an armed ranger and some of Africa\'s best wild-dog country.',
    parkSlugs: ['nyerere'],
    highlights: ['Rufiji River boat safari', 'Walking safari', 'African wild dog'],
    itinerary: draftItinerary(['Fly to Nyerere, afternoon game drive', 'Boat safari and walking safari', 'Morning drive, fly out']) },
  // Placeholder combo tour — price is NOT supplied by the client.
  { slug: 'safari-and-zanzibar-combo', title: 'Safari & Zanzibar Beach Combo', category: 'COMBO', style: 'MIDRANGE',
    durationDays: 10, fromPriceUsd: 5400, priceConfirmed: false, featured: false, // TODO: confirm with client — placeholder price
    summary: 'Northern circuit game drives followed by white sand and the Indian Ocean.',
    parkSlugs: ['tarangire', 'serengeti', 'ngorongoro'],
    highlights: ['Serengeti', 'Ngorongoro Crater', 'Zanzibar beaches'],
    itinerary: draftItinerary(['Arrive Arusha', 'Tarangire', 'Serengeti', 'Serengeti', 'Ngorongoro', 'Fly to Zanzibar', 'Beach', 'Mnemba Atoll', 'Beach', 'Departure']) },
];

export interface RouteSeed {
  slug: string;
  name: string;
  minDays: number;
  maxDays: number;
  successRate: number;
  difficulty: number;
  summary: string;
}

// TODO: confirm with client — success rates and difficulty ratings are placeholders.
export const routes: RouteSeed[] = [
  { slug: 'lemosho', name: 'Lemosho Route', minDays: 7, maxDays: 8, successRate: 90, difficulty: 3,
    summary: 'Scenic, quieter western route with strong acclimatisation profile.' },
  { slug: 'machame', name: 'Machame Route', minDays: 6, maxDays: 7, successRate: 85, difficulty: 4,
    summary: "The popular 'Whiskey' route: varied scenery and a climb-high, sleep-low profile." },
  { slug: 'northern-circuit', name: 'Northern Circuit', minDays: 9, maxDays: 9, successRate: 95, difficulty: 3,
    summary: 'The longest route, circling the quiet northern slopes for the best acclimatisation.' },
  { slug: 'rongai', name: 'Rongai Route', minDays: 6, maxDays: 7, successRate: 80, difficulty: 3,
    summary: 'Approaches from the north near Kenya; drier and less crowded.' },
  { slug: 'marangu', name: 'Marangu Route', minDays: 5, maxDays: 6, successRate: 65, difficulty: 3,
    summary: "The 'Coca-Cola' route with hut accommodation and a shorter schedule." },
];

export const defaultPackingList = [
  { category: 'Clothing', items: ['Insulated down jacket', 'Waterproof shell', 'Thermal base layers', 'Fleece mid-layer', 'Warm hat and gloves'] },
  { category: 'Footwear', items: ['Broken-in waterproof hiking boots', 'Camp shoes', 'Wool hiking socks'] },
  { category: 'Gear', items: ['Sleeping bag rated -10°C', 'Trekking poles', 'Headlamp with spare batteries', '3L hydration'] },
  { category: 'Health', items: ['Personal medication', 'Sunscreen SPF 50', 'Lip balm', 'Blister kit'] },
]; // TODO: confirm with client
