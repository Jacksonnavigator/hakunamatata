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

// Legal pages: DRAFT, pending legal review. TODO: confirm with client (see CONTENT_TODO.md).
// Figures and periods in [brackets] must be supplied by the client; none are invented here.
export const legalPages = [
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    metaDescription: 'How Hakuna Matata Tanzania collects, uses and protects your personal information.',
    body: `This policy explains how Hakuna Matata Tanzania ("we", "us") handles personal information collected through this website.

## What we collect
- Details you send us in enquiry, booking, contact and newsletter forms: your name, email address, phone number, country, travel dates, number of travellers and your message.
- Basic technical information needed to run the website securely, such as your IP address, which is used to limit abuse of our forms.

## How we use it
- To answer your enquiry, prepare quotes and manage your booking.
- To send the newsletter, only if you ticked the consent box. Every newsletter email includes an unsubscribe link.

## Sharing
We share booking details only with the partners needed to deliver your trip, such as lodges, parks authorities and airlines. We do not sell your personal information.

## How long we keep it
[Retention periods to be confirmed.]

## Your rights
You can ask us for a copy of your information, or ask us to correct or delete it, by contacting us through the contact page.

## Cookies
This website does not use advertising or analytics cookies. The admin area uses a strictly necessary session cookie for signed-in staff only.

## Contact
[Data controller name, address and contact email to be confirmed.]`,
  },
  {
    slug: 'terms',
    title: 'Terms & Conditions',
    metaDescription: 'Booking terms and conditions for trips with Hakuna Matata Tanzania.',
    body: `These terms apply to trips booked with Hakuna Matata Tanzania.

## Quotes and prices
- Prices are in US dollars (USD), per person, unless stated otherwise.
- Prices shown on the website and estimates from Plan My Safari are indicative. Your final price is confirmed by our team in writing.
- Park and concession fees are itemised in your quote and locked when your deposit is received.

## Booking and payment
- Your booking is confirmed when we receive your deposit. The deposit amount is shown on your booking confirmation.
- The balance is due [period to be confirmed] before your trip starts.

## Changes and cancellations
See our Cancellation Policy.

## Travel documents and insurance
- You are responsible for valid passports, visas and any required health certificates.
- Comprehensive travel insurance is required. AMREF Flying Doctors cover is included in our trips.

## Liability
[Liability terms to be confirmed after legal review.]

## Governing law
[To be confirmed after legal review.]`,
  },
  {
    slug: 'cancellation-policy',
    title: 'Cancellation Policy',
    metaDescription: 'What happens if you need to cancel or change a trip booked with Hakuna Matata Tanzania.',
    body: `This policy explains what happens if you need to cancel or change your trip.

## Cancelling your trip
Cancellations must be made in writing. Charges depend on how long before departure we receive your cancellation:
- [More than X days before departure: charge to be confirmed]
- [Between X and Y days: charge to be confirmed]
- [Less than Y days: charge to be confirmed]

## Changes to your booking
We will try to accommodate changes to dates or itinerary. Changes may be subject to availability and to any charges from lodges, parks or airlines.

## If we have to make changes
In the rare case that we must change or cancel your trip, we will offer a comparable alternative or a refund of the money you have paid us. [Details to be confirmed after legal review.]

## Park fees and third-party costs
Some park, concession and permit fees may be non-refundable once paid. [To be confirmed.]`,
  },
];