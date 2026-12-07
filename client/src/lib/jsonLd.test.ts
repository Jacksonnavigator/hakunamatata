import { describe, expect, it } from 'vitest';
import { breadcrumbJsonLd, crumbsFor, faqPageJsonLd, safeJson, touristTripJsonLd, travelAgencyJsonLd, validateJsonLd } from './jsonLd';
import { reviewJsonLd } from '@/pages/ReviewsPage';
import { canHydrate } from './prerender';
import type { SiteInfo, Testimonial, TourDetail } from './types';

const tour: TourDetail = {
  slug: 'serengeti-6-day-safari',
  title: '6-Day Serengeti Safari',
  category: 'SAFARI',
  style: 'MIDRANGE',
  durationDays: 6,
  summary: 'Six days in the Serengeti </script><script>alert(1)</script>',
  fromPriceUsd: 2400,
  priceConfirmed: true,
  highlights: [],
  heroImage: '/images/tours/serengeti-6-day-safari.svg',
  featured: true,
  isPlaceholder: false,
  route: null,
  description: 'x',
  itinerary: [
    { day: 1, title: 'Arusha', description: 'Arrive' },
    { day: 2, title: 'Serengeti', description: 'Game drive' },
  ],
  inclusions: [],
  exclusions: [],
  faqs: [{ question: 'Is it safe?', answer: 'Yes.' }],
  gallery: [],
  parks: [],
};

const emptyInfo: SiteInfo = {
  email: null,
  phone: null,
  whatsapp: null,
  emergencyPhone: null,
  instagram: null,
  youtube: null,
  facebook: null,
  responseTime: null,
  showDraftLabels: false,
  reviewCount: 0,
  offices: [{ city: 'Arusha', role: 'Headquarters', address: null, mapUrl: null }],
  showPrices: false,
  company: { tradingName: 'HAKUNA MATATA TANZANIA', registrationNumber: null, tin: null, licence: null, registeredAddress: null },
};

const review = (over: Partial<Testimonial>): Testimonial => ({
  id: '1', name: 'A', country: null, rating: 5, quote: 'Great', tripName: null, travelDate: null, isPlaceholder: false, verified: true, ...over,
});

/** Round trip through the exact text written into the page. */
const asScript = (data: unknown) => safeJson(data);

describe('JSON-LD', () => {
  it('every builder produces well-formed JSON-LD', () => {
    const docs = [
      travelAgencyJsonLd(emptyInfo),
      travelAgencyJsonLd({ ...emptyInfo, email: 'hello@example.test', phone: '+255 700 000 000', instagram: 'hmt' }),
      touristTripJsonLd(tour, '/safaris/serengeti-6-day-safari'),
      faqPageJsonLd(tour.faqs),
      breadcrumbJsonLd(crumbsFor('/safaris/serengeti-6-day-safari', tour.title)),
      reviewJsonLd([review({})]),
    ];
    for (const d of docs) {
      expect(d).not.toBeNull();
      expect(validateJsonLd(asScript(d))).toEqual([]);
    }
  });

  it('escapes "<" so data can never close the script element', () => {
    const text = asScript(touristTripJsonLd(tour, '/safaris/x'));
    expect(text).not.toContain('</script>');
    expect(JSON.parse(text).description).toContain('</script>');
  });

  it('leaves unset contact details out instead of inventing them', () => {
    const d = travelAgencyJsonLd(emptyInfo);
    expect(d).not.toHaveProperty('email');
    expect(d).not.toHaveProperty('telephone');
    expect(d).not.toHaveProperty('address');
  });

  it('offers a price only when it is confirmed', () => {
    expect(touristTripJsonLd(tour, '/x')).toHaveProperty('offers');
    expect(touristTripJsonLd({ ...tour, priceConfirmed: false }, '/x')).not.toHaveProperty('offers');
  });

  it('has no Offer or price while prices are hidden (the API omits price fields)', () => {
    const hidden: TourDetail = { ...tour };
    delete hidden.fromPriceUsd;
    delete hidden.priceConfirmed;
    const trip = touristTripJsonLd(hidden, '/safaris/serengeti-6-day-safari');
    expect(trip).not.toHaveProperty('offers');
    expect(validateJsonLd(asScript(trip), { pricesHidden: true })).toEqual([]);
    for (const d of [travelAgencyJsonLd(emptyInfo), faqPageJsonLd(tour.faqs), breadcrumbJsonLd(crumbsFor('/safaris/x', 'X'))]) {
      expect(validateJsonLd(asScript(d), { pricesHidden: true })).toEqual([]);
    }
  });

  it('flags any Offer, price field or money amount when prices are hidden', () => {
    const priced = asScript(touristTripJsonLd(tour, '/x'));
    expect(validateJsonLd(priced)).toEqual([]);
    expect(validateJsonLd(priced, { pricesHidden: true }).join(' ')).toMatch(/Offer while prices are hidden|price field/);
    const text = JSON.stringify({ '@context': 'https://schema.org', '@type': 'TouristTrip', name: 'x', description: 'From US$ 2,400', url: 'u', provider: { '@id': 'o' } });
    expect(validateJsonLd(text, { pricesHidden: true }).join(' ')).toMatch(/money amount/);
  });

  it('builds breadcrumbs from the path', () => {
    expect(crumbsFor('/', 'Home')).toEqual([]);
    expect(crumbsFor('/kilimanjaro/routes/lemosho', 'Lemosho').map((c) => c.name)).toEqual(['Home', 'Kilimanjaro', 'Lemosho']);
    expect(crumbsFor('/about', 'About us').map((c) => c.path)).toEqual(['/', '/about']);
  });

  it('never produces review markup for sample or unverified reviews', () => {
    expect(reviewJsonLd([review({ isPlaceholder: true })])).toBeNull();
    expect(reviewJsonLd([review({ verified: false })])).toBeNull();
    expect(reviewJsonLd([review({ isPlaceholder: true, verified: true })])).toBeNull();
  });

  it('reports malformed markup', () => {
    expect(validateJsonLd('{')).not.toEqual([]);
    expect(validateJsonLd(JSON.stringify({ '@type': 'FAQPage', mainEntity: [] }))).toContain('@context must be https://schema.org');
    expect(validateJsonLd(JSON.stringify({ '@context': 'https://schema.org', '@type': 'TouristTrip', name: '' }))).not.toEqual([]);
  });
});

describe('canHydrate', () => {
  it('hydrates only the exact prerendered path without page-changing query parameters', () => {
    expect(canHydrate('/safaris', { pathname: '/safaris', search: '' })).toBe(true);
    expect(canHydrate('/safaris', { pathname: '/safaris/', search: '?utm_source=x&gclid=1' })).toBe(true);
    expect(canHydrate('/safaris', { pathname: '/safaris', search: '?style=LUXURY' })).toBe(false);
    expect(canHydrate('/404', { pathname: '/nope', search: '' })).toBe(false);
    expect(canHydrate('/', { pathname: '/admin', search: '' })).toBe(false);
  });
});
