// Structured data (schema.org JSON-LD). Builders return plain objects; <JsonLd> renders them.
// Only facts the site already shows are used: contact details come from env vars (GET /api/site)
// and are left out while unset. Review markup lives in ReviewsPage and is built only from reviews
// marked verified, never from sample reviews.
import { site } from '@/config/site';
import { photoFor } from '@/components/ui/Img';
import type { Faq, SiteInfo, TourDetail } from './types';

export type JsonLdObject = Record<string, unknown>;

const CONTEXT = 'https://schema.org';

/** Absolute URL on the public site. */
export const absoluteUrl = (path: string) => new URL(path, `${site.url.replace(/\/$/, '')}/`).toString();

/** Photo used on social cards when a page has no processed photo of its own (SVG placeholders are not shown by social networks). */
const FALLBACK_SHARE_PHOTO = '/images/pages/home.svg';

/** Largest processed JPEG for an image path (social cards need JPEG/PNG); the home photo when there is none. */
export function shareImage(src: string | undefined): string | undefined {
  const photo = (src ? photoFor(src) : undefined) ?? photoFor(FALLBACK_SHARE_PHOTO);
  if (!photo) return src ? absoluteUrl(src) : undefined;
  return absoluteUrl(`${photo.base}-${photo.widths[photo.widths.length - 1]}.jpg`);
}

/** Stable identifier of the business, referenced by trips and reviews. */
export const organizationId = () => `${site.url.replace(/\/$/, '')}/#organization`;

/** JSON for a <script> tag: "<" escaped so text can never close the script element. */
export const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

export function travelAgencyJsonLd(info: SiteInfo | undefined): JsonLdObject {
  const addresses = (info?.offices ?? [])
    .filter((o) => o.address)
    .map((o) => ({ '@type': 'PostalAddress', streetAddress: o.address, addressLocality: o.city, addressCountry: 'TZ' }));
  const sameAs = [
    info?.instagram ? `https://www.instagram.com/${info.instagram}` : null,
    info?.youtube ? `https://www.youtube.com/@${info.youtube}` : null,
  ].filter(Boolean);
  return {
    '@context': CONTEXT,
    '@type': 'TravelAgency',
    '@id': organizationId(),
    name: site.name,
    url: absoluteUrl('/'),
    logo: absoluteUrl('/brand/logo.png'),
    description: site.tagline,
    areaServed: { '@type': 'Country', name: 'Tanzania' },
    ...(info?.email ? { email: info.email } : {}),
    ...(info?.phone ? { telephone: info.phone } : {}),
    ...(addresses.length ? { address: addresses.length === 1 ? addresses[0] : addresses } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function touristTripJsonLd(tour: TourDetail, path: string): JsonLdObject {
  const image = shareImage(tour.heroImage);
  return {
    '@context': CONTEXT,
    '@type': 'TouristTrip',
    name: tour.title,
    description: tour.summary,
    url: absoluteUrl(path),
    ...(image ? { image } : {}),
    provider: { '@id': organizationId() },
    ...(tour.itinerary.length
      ? {
          itinerary: {
            '@type': 'ItemList',
            numberOfItems: tour.itinerary.length,
            itemListElement: tour.itinerary.map((d, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              name: `Day ${d.day}: ${d.title}`,
              ...(d.description.trim() ? { description: d.description } : {}),
            })),
          },
        }
      : {}),
    // Price only while prices are public (the API omits price fields when SHOW_PRICES is off) and the
    // business has confirmed it; indicative prices are not offered as offers.
    ...(tour.priceConfirmed && tour.fromPriceUsd !== undefined && tour.fromPriceUsd > 0
      ? { offers: { '@type': 'Offer', price: tour.fromPriceUsd, priceCurrency: 'USD', url: absoluteUrl(path), offeredBy: { '@id': organizationId() } } }
      : {}),
  };
}

export function faqPageJsonLd(items: Faq[]): JsonLdObject | null {
  const valid = items.filter((f) => f.question.trim() && f.answer.trim());
  if (valid.length === 0) return null;
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: valid.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(crumbs: Crumb[]): JsonLdObject | null {
  if (crumbs.length < 2) return null;
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: absoluteUrl(c.path) })),
  };
}

/** Section landing pages, used to build breadcrumbs from a path. */
const SECTIONS: Record<string, string> = {
  safaris: 'Safaris',
  parks: 'National parks',
  kilimanjaro: 'Kilimanjaro',
  blog: 'Blog',
};

/** Home › Section › Page from a pathname and the page's own name. Empty for the home page. */
export function crumbsFor(pathname: string, pageName: string): Crumb[] {
  const parts = pathname.split('/').filter(Boolean);
  if (parts.length === 0) return [];
  const crumbs: Crumb[] = [{ name: 'Home', path: '/' }];
  const section = parts.length > 1 ? SECTIONS[parts[0] ?? ''] : undefined;
  if (section) crumbs.push({ name: section, path: `/${parts[0]}` });
  crumbs.push({ name: pageName, path: pathname });
  return crumbs;
}

// ---------------------------------------------------------------- validation

const REQUIRED: Record<string, string[]> = {
  TravelAgency: ['@id', 'name', 'url'],
  TouristTrip: ['name', 'description', 'url', 'provider'],
  FAQPage: ['mainEntity'],
  BreadcrumbList: ['itemListElement'],
  Question: ['name', 'acceptedAnswer'],
  Answer: ['text'],
  ListItem: ['position'],
  Offer: ['price', 'priceCurrency'],
  Review: ['author', 'reviewRating', 'reviewBody'],
  AggregateRating: ['ratingValue', 'reviewCount'],
};

/**
 * Problems with a JSON-LD script's text: must parse, be an object with @context schema.org and an
 * @type, have the required properties for known types, and contain no empty strings or undefined.
 * Returns an empty array when the markup is well formed.
 */
/** Keys that carry a price; none may appear while prices are hidden (SHOW_PRICES off). */
const PRICE_KEYS = new Set(['offers', 'price', 'priceCurrency', 'lowPrice', 'highPrice', 'priceRange', 'priceSpecification']);
/** Currency amounts in any text value. */
const MONEY = /[$€£]\s?\d|\bUSD\b|US\$/;

export function validateJsonLd(text: string, opts: { pricesHidden?: boolean } = {}): string[] {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (err) {
    return [`not valid JSON: ${(err as Error).message}`];
  }
  const problems: string[] = [];
  if (!data || typeof data !== 'object' || Array.isArray(data)) return ['top level must be an object'];
  const top = data as JsonLdObject;
  if (top['@context'] !== CONTEXT) problems.push(`@context must be ${CONTEXT}`);
  const walk = (node: unknown, at: string) => {
    if (Array.isArray(node)) return node.forEach((n, i) => walk(n, `${at}[${i}]`));
    if (node === null || typeof node !== 'object') {
      if (node === '') problems.push(`${at}: empty string`);
      if (opts.pricesHidden && typeof node === 'string' && MONEY.test(node)) problems.push(`${at}: money amount while prices are hidden`);
      return;
    }
    const obj = node as JsonLdObject;
    const type = obj['@type'];
    if (type !== undefined && typeof type !== 'string') problems.push(`${at}: @type must be a string`);
    if (opts.pricesHidden) {
      if (type === 'Offer' || type === 'AggregateOffer') problems.push(`${at}: ${type} while prices are hidden`);
      for (const k of Object.keys(obj)) if (PRICE_KEYS.has(k)) problems.push(`${at}.${k}: price field while prices are hidden`);
    }
    if (typeof type === 'string') {
      for (const key of REQUIRED[type] ?? []) if (obj[key] === undefined || obj[key] === null) problems.push(`${at} (${type}): missing ${key}`);
    }
    for (const [k, v] of Object.entries(obj)) walk(v, `${at}.${k}`);
  };
  if (typeof top['@type'] !== 'string') problems.push('missing @type');
  walk(top, '$');
  return problems;
}
