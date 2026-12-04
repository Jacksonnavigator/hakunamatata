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
] as const;

export function isLive(to: string): boolean {
  const path = to.split(/[?#]/)[0] || '/';
  return livePatterns.some((pattern) => matchPath({ path: pattern, end: true }, path) !== null);
}
