// Rates, testimonials and blog seed data.
// TODO: confirm with client — ALL values in this file are placeholders (see CONTENT_TODO.md).

type Category = 'SAFARI' | 'KILIMANJARO' | 'ZANZIBAR' | 'COMBO';
type Style = 'BUDGET' | 'MIDRANGE' | 'LUXURY';
type Level = 'LOW' | 'HIGH' | 'PEAK';

export interface RateSeed {
  category: Category;
  style: Style;
  level: Level;
  label: string;
  months: number[];
  pricePerPersonDayUsd: number;
}

const SEASONS: { level: Level; label: string; months: number[]; factor: number }[] = [
  { level: 'LOW', label: 'Green season', months: [4, 5], factor: 0.8 },
  { level: 'HIGH', label: 'High season', months: [1, 2, 3, 6, 11], factor: 1 },
  { level: 'PEAK', label: 'Peak season', months: [7, 8, 9, 10, 12], factor: 1.2 },
];

// Base per-person-per-day USD at high season, 2 sharing. TODO: confirm with client
const BASE: Record<Category, Record<Style, number>> = {
  SAFARI: { BUDGET: 300, MIDRANGE: 450, LUXURY: 850 },
  KILIMANJARO: { BUDGET: 230, MIDRANGE: 290, LUXURY: 420 },
  ZANZIBAR: { BUDGET: 180, MIDRANGE: 320, LUXURY: 650 },
  COMBO: { BUDGET: 260, MIDRANGE: 420, LUXURY: 780 },
};

export const rates: RateSeed[] = (Object.keys(BASE) as Category[]).flatMap((category) =>
  (Object.keys(BASE[category]) as Style[]).flatMap((style) =>
    SEASONS.map((s) => ({
      category,
      style,
      level: s.level,
      label: s.label,
      months: s.months,
      pricePerPersonDayUsd: Math.round((BASE[category][style] * s.factor) / 10) * 10,
    })),
  ),
);

// Clearly labelled sample reviews. They are stored with isPlaceholder=true and must
// be replaced with genuine, attributable reviews before launch.
export const testimonials = [
  { name: 'Sample Reviewer A', country: 'United Kingdom', rating: 5, tripName: '6-Day Serengeti Safari',
    quote: '[Placeholder review] Replace with a genuine guest review supplied by the client.' },
  { name: 'Sample Reviewer B', country: 'United States', rating: 5, tripName: 'Kilimanjaro Lemosho Route',
    quote: '[Placeholder review] Replace with a genuine guest review supplied by the client.' },
  { name: 'Sample Reviewer C', country: 'Germany', rating: 5, tripName: '6-Day Zanzibar Escape',
    quote: '[Placeholder review] Replace with a genuine guest review supplied by the client.' },
];

export const blogPosts = [
  { slug: 'best-time-to-see-the-great-migration', title: 'When to See the Great Migration', category: 'Safari Tips',
    excerpt: 'A month-by-month look at where the herds are in the Serengeti ecosystem.',
    body: '[Placeholder article] Content to be written or approved by the client.\n\n## Outline\n\nCalving season, river crossings, and the green season.' },
  { slug: 'choosing-your-kilimanjaro-route', title: 'Choosing Your Kilimanjaro Route', category: 'Kilimanjaro',
    excerpt: 'Lemosho, Machame, Northern Circuit, Rongai or Marangu: how to pick.',
    body: '[Placeholder article] Content to be written or approved by the client.\n\n## Outline\n\nAcclimatisation, scenery, crowds and budget.' },
  { slug: 'stone-town-first-timers-guide', title: "A First-Timer's Guide to Stone Town", category: 'Zanzibar',
    excerpt: 'Alleys, carved doors and the best places to watch the sun set over the harbour.',
    body: '[Placeholder article] Content to be written or approved by the client.\n\n## Outline\n\nWalking route, food, etiquette.' },
];
