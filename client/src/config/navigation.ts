// Site structure (information architecture). Page content itself comes from the API.
import { isLive } from './livePaths';
import { publicStatic } from './site';

export interface NavLink {
  label: string;
  to: string;
  description?: string;
  /** Shown only while prices are public (SHOW_PRICES=true), e.g. the rate guide. */
  pricesOnly?: boolean;
  /** Day Trips: shown only while at least one 1-day tour is published (see useMainNav). */
  dynamic?: 'day-trips';
}

export interface NavGroup {
  heading: string;
  links: NavLink[];
}

/** Photo card in a mega-menu panel. `image` is a database-style image path (SVG fallback). */
export interface NavCard {
  title: string;
  description: string;
  to: string;
  image: string;
}

export interface MegaPanel {
  links: NavLink[];
  cards: NavCard[];
}

export interface NavItem {
  label: string;
  to: string;
  mega?: MegaPanel;
  /** Filled from the API at runtime (see useMainNav); hidden when there is nothing to show. */
  dynamic?: 'day-trips';
}

/** Safari list filtered to 1-day tours. */
export const DAY_TRIPS_PATH = '/safaris?duration=day-trip';

// Client feedback pass (Part 2): a simple top bar with short dropdown lists. See docs/nav-notes.md.
const kiliRoutes: NavLink[] = [
  { label: 'Lemosho route', to: '/kilimanjaro/routes/lemosho' },
  { label: 'Machame route', to: '/kilimanjaro/routes/machame' },
  { label: 'Northern Circuit route', to: '/kilimanjaro/routes/northern-circuit' },
  { label: 'Rongai route', to: '/kilimanjaro/routes/rongai' },
  { label: 'Marangu route', to: '/kilimanjaro/routes/marangu' },
];

const safariLinks: NavLink[] = [
  { label: 'All safaris', to: '/safaris' },
  { label: 'Northern Circuit', to: '/northern-circuit' },
  { label: 'Southern Circuit', to: '/southern-circuit' },
  { label: 'Day Trips', to: DAY_TRIPS_PATH, dynamic: 'day-trips' },
  { label: 'Private Safaris', to: '/private-safaris' },
  { label: 'Luxury Safaris', to: '/luxury-safaris' },
  { label: 'Camping Safaris', to: '/camping-safaris' },
  { label: 'Cultural Experiences', to: '/cultural-experiences' },
  { label: 'Peoples of Tanzania', to: '/peoples-of-tanzania' },
];

const aboutLinks: NavLink[] = [
  { label: 'About us', to: '/about' },
  { label: 'Our Story', to: '/our-story' },
  { label: 'Why Us', to: '/why-us' },
  { label: 'Our Guides', to: '/our-guides' },
  { label: 'Our Safari Vehicles', to: '/our-safari-vehicles' },
  { label: 'Responsible Tourism', to: '/responsible-tourism' },
];

export const mainNav: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Safaris', to: '/safaris', mega: { links: safariLinks, cards: [] } },
  { label: 'Kilimanjaro', to: '/kilimanjaro', mega: { links: [{ label: 'Climbing Kilimanjaro', to: '/kilimanjaro' }, ...kiliRoutes], cards: [] } },
  { label: 'Zanzibar', to: '/zanzibar' },
  { label: 'Parks', to: '/parks', mega: { links: [{ label: 'All national parks', to: '/parks' }, { label: 'Explore Tanzania by town', to: '/explore-tanzania' }], cards: [] } },
  { label: 'About Us', to: '/about', mega: { links: aboutLinks, cards: [] } },
  { label: 'Tailor-made', to: '/tailor-made' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/contact' },
];

/**
 * Footer: a full sitemap in five columns. The client asked for every important page to be reachable
 * at a glance (as on the reference safari sites), so the footer repeats the menus in full.
 */
export const footerNav: NavGroup[] = [
  {
    heading: 'Safaris',
    links: [
      { label: 'All safaris', to: '/safaris' },
      ...safariLinks.filter((l) => l.to !== '/safaris'),
      { label: 'Tailor-made', to: '/tailor-made' },
      { label: 'Plan My Safari', to: '/plan-my-safari' },
      { label: 'Rate guide', to: '/rate-guide', pricesOnly: true },
    ],
  },
  {
    heading: 'Kilimanjaro',
    links: [{ label: 'Climbing Kilimanjaro', to: '/kilimanjaro' }, ...kiliRoutes],
  },
  {
    heading: 'Destinations',
    links: [
      { label: 'Zanzibar', to: '/zanzibar' },
      { label: 'All national parks', to: '/parks' },
      { label: 'Explore Tanzania', to: '/explore-tanzania' },
      { label: 'Serengeti', to: '/parks/serengeti' },
      { label: 'Ngorongoro Crater', to: '/parks/ngorongoro' },
      { label: 'Tarangire', to: '/parks/tarangire' },
      { label: 'Nyerere (Selous)', to: '/parks/nyerere' },
      { label: 'Ruaha', to: '/parks/ruaha' },
    ],
  },
  {
    heading: 'About us',
    links: [...aboutLinks, { label: 'Reviews', to: '/reviews' }, { label: 'Blog', to: '/blog' }],
  },
  {
    heading: 'Help',
    links: [
      { label: 'Contact us', to: '/contact' },
      { label: 'Travel info', to: '/travel-info' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Search', to: '/search' },
      { label: 'Photo credits', to: '/photo-credits' },
    ],
  },
];

/** Policy links in the footer's bottom bar. */
export const policyNav: NavLink[] = [
  { label: 'Privacy', to: '/privacy' },
  { label: 'Terms', to: '/terms' },
  { label: 'Cancellation policy', to: '/cancellation-policy' },
];

const live = (to: string) => isLive(to);
const available = (link: NavLink) => !publicStatic || (link.to !== '/search' && link.to !== DAY_TRIPS_PATH);

/** Navigation with links to unbuilt pages removed (see livePaths.ts). */
function liveGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((g) => ({ ...g, links: g.links.filter((l) => live(l.to)) }))
    .filter((g) => g.links.length > 0);
}

export const liveMainNav: NavItem[] = mainNav
  .filter((item) => live(item.to))
  .map((item) =>
    item.mega
      ? {
          ...item,
          mega: {
            links: item.mega.links.filter((link) => live(link.to) && available(link)),
            cards: item.mega.cards.filter((card) => live(card.to)),
          },
        }
      : item,
  );

export const liveFooterNav: NavGroup[] = liveGroups(footerNav).map((group) => ({
  ...group,
  links: group.links.filter(available),
}));
export const livePolicyNav: NavLink[] = policyNav.filter((l) => live(l.to));

/** Header call to action. */
export const primaryCta: NavLink = isLive('/plan-my-safari')
  ? { label: 'Plan my trip', to: '/plan-my-safari' }
  : { label: 'Browse safaris', to: '/safaris' };

/** Drops price-only links (the rate guide) unless prices are public. */
export const withPriceLinks = <T extends NavLink>(links: T[], showPrices: boolean): T[] => (showPrices ? links : links.filter((l) => !l.pricesOnly));
