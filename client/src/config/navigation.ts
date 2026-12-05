// Site structure (information architecture). Page content itself comes from the API.
import { isLive } from './livePaths';

export interface NavLink {
  label: string;
  to: string;
  description?: string;
}

export interface NavGroup {
  heading: string;
  links: NavLink[];
}

export interface NavItem {
  label: string;
  to: string;
  mega?: NavGroup[];
}

export const mainNav: NavItem[] = [
  {
    label: 'Safaris',
    to: '/safaris',
    mega: [
      {
        heading: 'Safaris',
        links: [
          { label: 'All safaris', to: '/safaris', description: 'Filter by park, length, style and budget' },
          { label: 'Plan My Safari', to: '/plan-my-safari', description: 'A tailor-made trip with an instant estimate' },
          { label: 'Safari & beach combo', to: '/safaris/safari-and-zanzibar-combo' },
        ],
      },
      {
        heading: 'Northern Circuit',
        links: [
          { label: 'Serengeti', to: '/parks/serengeti' },
          { label: 'Ngorongoro', to: '/parks/ngorongoro' },
          { label: 'Tarangire', to: '/parks/tarangire' },
          { label: 'Lake Manyara', to: '/parks/lake-manyara' },
        ],
      },
      {
        heading: 'Southern & Western',
        links: [
          { label: 'Nyerere (Selous)', to: '/parks/nyerere' },
          { label: 'Ruaha', to: '/parks/ruaha' },
          { label: 'Mahale', to: '/parks/mahale' },
          { label: 'Katavi', to: '/parks/katavi' },
        ],
      },
    ],
  },
  {
    label: 'Kilimanjaro',
    to: '/kilimanjaro',
    mega: [
      {
        heading: 'Climb Kilimanjaro',
        links: [
          { label: 'Overview', to: '/kilimanjaro', description: 'Uhuru Peak, 5,895m' },
          { label: 'Fitness & altitude guide', to: '/kilimanjaro/fitness-and-altitude' },
        ],
      },
      {
        heading: 'Routes',
        links: [
          { label: 'Lemosho', to: '/kilimanjaro/routes/lemosho' },
          { label: 'Machame', to: '/kilimanjaro/routes/machame' },
          { label: 'Northern Circuit', to: '/kilimanjaro/routes/northern-circuit' },
          { label: 'Rongai', to: '/kilimanjaro/routes/rongai' },
          { label: 'Marangu', to: '/kilimanjaro/routes/marangu' },
        ],
      },
    ],
  },
  {
    label: 'Zanzibar',
    to: '/zanzibar',
    mega: [
      {
        heading: 'Zanzibar',
        links: [
          { label: 'Overview', to: '/zanzibar' },
          { label: 'Stone Town', to: '/zanzibar#stone-town' },
          { label: 'Beaches', to: '/zanzibar#beaches' },
          { label: 'Mnemba Atoll', to: '/zanzibar#mnemba' },
          { label: 'Jozani Forest', to: '/zanzibar#jozani' },
        ],
      },
    ],
  },
  { label: 'Parks', to: '/parks' },
  { label: 'Rates', to: '/rate-guide' },
  { label: 'About', to: '/about' },
];

export const footerNav: NavGroup[] = [
  {
    heading: 'Travel',
    links: [
      { label: 'Safaris', to: '/safaris' },
      { label: 'Kilimanjaro', to: '/kilimanjaro' },
      { label: 'Zanzibar', to: '/zanzibar' },
      { label: 'Parks & Reserves', to: '/parks' },
      { label: 'Rate Guide', to: '/rate-guide' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About & Team', to: '/about' },
      { label: 'Why Us', to: '/why-us' },
      { label: 'Reviews', to: '/reviews' },
      { label: 'Blog', to: '/blog' },
      { label: 'Contact', to: '/contact' },
    ],
  },
  {
    heading: 'Help',
    links: [
      { label: 'Travel Info', to: '/travel-info' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Privacy', to: '/privacy' },
      { label: 'Terms', to: '/terms' },
      { label: 'Cancellation Policy', to: '/cancellation-policy' },
      { label: 'Photo credits', to: '/photo-credits' },
    ],
  },
];

/** Navigation with links to unbuilt pages removed (see livePaths.ts). */
function liveGroups(groups: NavGroup[]): NavGroup[] {
  return groups
    .map((g) => ({ ...g, links: g.links.filter((l) => isLive(l.to)) }))
    .filter((g) => g.links.length > 0);
}

export const liveMainNav: NavItem[] = mainNav
  .filter((item) => isLive(item.to))
  .map((item) => (item.mega ? { ...item, mega: liveGroups(item.mega) } : item));

export const liveFooterNav: NavGroup[] = liveGroups(footerNav);
/** Header call to action. Falls back to the safari list until Plan My Safari ships. */
export const primaryCta: NavLink = isLive('/plan-my-safari')
  ? { label: 'Plan My Safari', to: '/plan-my-safari' }
  : { label: 'Browse safaris', to: '/safaris' };