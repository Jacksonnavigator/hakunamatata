// One-off content update for existing databases (client feedback pass): rewords fee claims in tour
// inclusions/FAQs and the terms page to match the seed. Only replaces the exact old sentences, so
// any wording already edited in the admin is left alone. Run: node --env-file=.env scripts/reword-fee-claims.ts
import { prisma } from '../src/lib/prisma.ts';

const TOUR_REPLACEMENTS: [string, string][] = [
  ['All TANAPA, Ngorongoro and concession fees, itemised and locked at deposit', 'All TANAPA, Ngorongoro and concession fees, itemised in your quote'],
  [
    'are itemised in your quote and locked at deposit. There are no hidden fees.',
    'are itemised in your quote, so you can see exactly what is included.',
  ],
];

const TERMS_OLD = `## Quotes and prices
- Prices are in US dollars (USD), per person, unless stated otherwise.
- Prices shown on the website and estimates from Plan My Safari are indicative. Your final price is confirmed by our team in writing.
- Park and concession fees are itemised in your quote and locked when your deposit is received.

## Booking and payment
- Your booking is confirmed when we receive your deposit. The deposit amount is shown on your booking confirmation.`;
const TERMS_NEW = `## Quotes
- Every trip is quoted individually. Your quote is confirmed by our team in writing.
- Park and concession fees are itemised in your quote.

## Booking and payment
- Your booking is confirmed when you accept your quote and we receive the deposit stated in it.`;

const replaceAll = (s: string, pairs: [string, string][]) => pairs.reduce((acc, [a, b]) => acc.split(a).join(b), s);

let tours = 0;
for (const t of await prisma.tour.findMany({ select: { id: true, inclusions: true, faqs: true } })) {
  const inc = JSON.stringify(t.inclusions);
  const faq = JSON.stringify(t.faqs);
  const inc2 = replaceAll(inc, TOUR_REPLACEMENTS);
  const faq2 = replaceAll(faq, TOUR_REPLACEMENTS);
  if (inc2 !== inc || faq2 !== faq) {
    await prisma.tour.update({ where: { id: t.id }, data: { inclusions: JSON.parse(inc2), faqs: JSON.parse(faq2) } });
    tours++;
  }
}
let terms = 0;
const page = await prisma.page.findUnique({ where: { slug: 'terms' } });
if (page) {
  const body = page.body.replace(/\r\n/g, '\n');
  if (body.includes(TERMS_OLD)) {
    await prisma.page.update({ where: { slug: 'terms' }, data: { body: body.replace(TERMS_OLD, TERMS_NEW) } });
    terms = 1;
  }
}
console.log(`[reword] tours updated: ${tours}, terms updated: ${terms}`);
await prisma.$disconnect();
