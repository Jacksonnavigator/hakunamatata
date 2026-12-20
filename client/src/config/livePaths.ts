import { matchPath } from 'react-router-dom';

// Route patterns that are built. Navigation links to anything else are hidden until the page
// ships, so the site never links to a 404. Add the pattern here when adding a route in routes.tsx.
export const livePatterns = [
  '/',
  '/safaris',
  '/safaris/:slug',
  '/parks',
  '/parks/:slug',
  '/kilimanjaro',
  '/kilimanjaro/routes/:slug',
  '/zanzibar',
  '/rate-guide',
  '/plan-my-safari',
  '/book',
  '/book/confirmation/:reference',
  '/blog',
  '/blog/:slug',
  '/about',
  '/why-us',
  '/reviews',
  '/faq',
  '/travel-info',
  '/contact',
  '/privacy',
  '/terms',
  '/cancellation-policy',
  '/search',
  '/newsletter/unsubscribe',
  '/photo-credits',
  '/northern-circuit',
  '/southern-circuit',
  '/our-guides',
  '/our-safari-vehicles',
  '/tailor-made',
  '/our-story',
  '/responsible-tourism',
  '/camping-safaris',
  '/cultural-experiences',
  '/peoples-of-tanzania',
  '/explore-tanzania',
  '/private-safaris',
  '/luxury-safaris',
] as const;

export function isLive(to: string): boolean {
  const path = to.split(/[?#]/)[0] || '/';
  return livePatterns.some((pattern) => matchPath({ path: pattern, end: true }, path) !== null);
}
