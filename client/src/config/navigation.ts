// Site structure (information architecture). Page content itself comes from the API.
import { isLive } from './livePaths';

export interface NavLink {
  label: string;
  to: string;
  description?: string;
  /** Shown only while prices are public (SHOW_PRICES=true), e.g. the rate guide. */
  pricesOnly?: boolean;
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

export const mainNav: NavItem[] = [
  {
    label: 'Safari',
    to: '/safaris',
    mega: {
      links: [
        { label: 'All safaris', to: '/safaris', description: 'Filter by park, length and travel style' },
        { label: 'Plan My Safari', to: '/plan-my-safari', description: 'Tell us your plans for a tailored quote' },
        { label: 'Safari & beach combo', to: '/safaris/safari-and-zanzibar-combo' },
        { label: 'National parks', to: '/parks', description: 'All 22 parks and Ngorongoro' },
        { label: 'Rate guide', to: '/rate-guide', pricesOnly: true },
      ],
      cards: [
        { title: 'Serengeti', description: 'Endless plains and the Great Migration', to: '/parks/serengeti', image: '/images/parks/serengeti.svg' },
        { title: 'Ngorongoro Crater', description: 'A wildlife haven inside a volcanic caldera', to: '/parks/ngorongoro', image: '/images/parks/ngorongoro.svg' },
        { title: 'Tarangire', description: 'Elephant herds beneath ancient baobabs', to: '/parks/tarangire', image: '/images/parks/tarangire.svg' },
      ],
    },
  },
  {
    label: 'Kilimanjaro',
    to: '/kilimanjaro',
    mega: {
      links: [
        { label: 'Climbing Kilimanjaro', to: '/kilimanjaro', description: 'Uhuru Peak, 5,895m' },
        { label: 'Lemosho route', to: '/kilimanjaro/routes/lemosho' },
        { label: 'Machame route', to: '/kilimanjaro/routes/machame' },
        { label: 'Northern Circuit', to: '/kilimanjaro/routes/northern-circuit' },
        { label: 'Rongai route', to: '/kilimanjaro/routes/rongai' },
        { label: 'Marangu route', to: '/kilimanjaro/routes/marangu' },
        { label: 'Fitness & altitude guide', to: '/kilimanjaro/fitness-and-altitude' },
      ],
      cards: [
        { title: 'Lemosho route', description: 'Quiet western approach with time to acclimatise', to: '/kilimanjaro/routes/lemosho', image: '/images/kilimanjaro/lemosho.svg' },
        { title: 'Machame route', description: 'Varied scenery on the popular southern trail', to: '/kilimanjaro/routes/machame', image: '/images/kilimanjaro/machame.svg' },
      ],
    },
  },
  {
    label: 'Zanzibar',
    to: '/zanzibar',
    mega: {
      links: [
        { label: 'Zanzibar overview', to: '/zanzibar' },
        { label: 'Stone Town', to: '/zanzibar#stone-town' },
        { label: 'Beaches', to: '/zanzibar#beaches' },
        { label: 'Mnemba Atoll', to: '/zanzibar#mnemba' },
        { label: 'Jozani Forest', to: '/zanzibar#jozani' },
      ],
      cards: [
        { title: 'Stone Town', description: 'Carved doors, spice markets and rooftop sunsets', to: '/zanzibar#stone-town', image: '/images/pages/zanzibar-stone-town.svg' },
        { title: 'Beaches', description: 'White sand and warm Indian Ocean water', to: '/zanzibar#beaches', image: '/images/pages/zanzibar-beaches.svg' },
      ],
    },
  },
  { label: 'Day Trips', to: DAY_TRIPS_PATH, dynamic: 'day-trips' },
  { label: 'Blog', to: '/blog' },
  {
    label: 'About',
    to: '/about',
    mega: {
      links: [
        { label: 'About & team', to: '/about' },
        { label: 'Why travel with us', to: '/why-us' },
        { label: 'Reviews', to: '/reviews' },
        { label: 'Travel info', to: '/travel-info' },
        { label: 'FAQ', to: '/faq' },
      ],
      cards: [
        { title: 'Why travel with us', description: '100% local, with offices in Arusha, Dar es Salaam and Zanzibar', to: '/why-us', image: '/images/pages/why-us.svg' },
        { title: 'Reviews', description: 'What our travellers say', to: '/reviews', image: '/images/pages/reviews.svg' },
      ],
    },
  },
  { label: 'Contact', to: '/contact' },
];

export const footerNav: NavGroup[] = [
  {
    heading: 'Safari',
    links: [
      { label: 'All safaris', to: '/safaris' },
      { label: 'Day trips', to: DAY_TRIPS_PATH },
      { label: 'National parks', to: '/parks' },
      { label: 'Plan My Safari', to: '/plan-my-safari' },
      { label: 'Rate guide', to: '/rate-guide', pricesOnly: true },
    ],
  },
  {
    heading: 'Climb & beach',
    links: [
      { label: 'Climbing Kilimanjaro', to: '/kilimanjaro' },
      { label: 'Lemosho route', to: '/kilimanjaro/routes/lemosho' },
      { label: 'Machame route', to: '/kilimanjaro/routes/machame' },
      { label: 'Zanzibar', to: '/zanzibar' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About & team', to: '/about' },
      { label: 'Why us', to: '/why-us' },
      { label: 'Reviews', to: '/reviews' },
      { label: 'Blog', to: '/blog' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    heading: 'Help',
    links: [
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

/** Navigation with links to unbuilt pages removed (see livePaths.ts). */
function liveGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((g) => ({ ...g, links: g.links.filter((l) => live(l.to)) }))
    .filter((g) => g.links.length > 0);
}

export const liveMainNav: NavItem[] = mainNav
  .filter((item) => live(item.to))
  .map((item) =>
    item.mega ? { ...item, mega: { links: item.mega.links.filter((l) => live(l.to)), cards: item.mega.cards.filter((c) => live(c.to)) } } : item,
  );

export const liveFooterNav: NavGroup[] = liveGroups(footerNav);
export const livePolicyNav: NavLink[] = policyNav.filter((l) => live(l.to));

/** Header call to action. */
export const primaryCta: NavLink = isLive('/plan-my-safari')
  ? { label: 'Plan my trip', to: '/plan-my-safari' }
  : { label: 'Browse safaris', to: '/safaris' };

/** Drops price-only links (the rate guide) unless prices are public. */
export const withPriceLinks = <T extends NavLink>(links: T[], showPrices: boolean): T[] => (showPrices ? links : links.filter((l) => !l.pricesOnly));
