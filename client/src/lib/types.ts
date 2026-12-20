// Response shapes of the public API (server/src/routes). Keep in sync with the server selects.

export type TourCategory = 'SAFARI' | 'KILIMANJARO' | 'ZANZIBAR' | 'COMBO';
export type TourStyle = 'BUDGET' | 'MIDRANGE' | 'LUXURY';
export type Circuit = 'NORTHERN' | 'SOUTHERN' | 'WESTERN' | 'COASTAL';
export type ParkType = 'NATIONAL_PARK' | 'CONSERVATION_AREA' | 'GAME_RESERVE' | 'MARINE_RESERVE';

export interface ListResponse<T> {
  data: T[];
  meta: { count: number };
}

export interface ItemResponse<T> {
  data: T;
}

export interface Ref {
  slug: string;
  name: string;
}

export interface TourSummary {
  slug: string;
  title: string;
  category: TourCategory;
  style: TourStyle;
  durationDays: number;
  summary: string;
  /** Absent while prices are hidden (SHOW_PRICES off). */
  fromPriceUsd?: number;
  priceConfirmed?: boolean;
  highlights: string[];
  heroImage: string;
  featured: boolean;
  isPlaceholder: boolean;
  parks: Ref[];
  route: Ref | null;
}

export interface ItineraryDay {
  day: number;
  title: string;
  description: string;
  accommodation?: string;
  meals?: string;
  elevationM?: number;
  hikingHours?: string;
}

export interface Faq {
  question: string;
  answer: string;
}

export interface GalleryImage {
  src: string;
  alt: string;
}

export interface TourDetail extends Omit<TourSummary, 'parks'> {
  description: string;
  itinerary: ItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  faqs: Faq[];
  gallery: GalleryImage[];
  parks: (Ref & { summary: string; heroImage: string })[];
}

export interface ParkSummary {
  slug: string;
  name: string;
  circuit: Circuit;
  type: ParkType;
  summary: string;
  bestMonths: number[];
  heroImage: string;
  isPlaceholder: boolean;
  unescoSite: boolean;
}

export interface ParkDetail extends ParkSummary {
  description: string;
  wildlife: string[];
  activities: string[];
  tours: TourSummary[];
}

export interface RouteSummary {
  slug: string;
  name: string;
  minDays: number;
  maxDays: number;
  /** null when the figure is unconfirmed and sample content is switched off (production). */
  successRate: number | null;
  successRateConfirmed: boolean;
  difficulty: number;
  summary: string;
  heroImage: string;
  isPlaceholder: boolean;
}

export interface PackingGroup {
  category: string;
  items: string[];
}

export interface RouteDetail extends RouteSummary {
  description: string;
  itinerary: ItineraryDay[];
  packingList: PackingGroup[];
  tours: TourSummary[];
}

export interface Testimonial {
  id: string;
  name: string;
  country: string | null;
  rating: number;
  quote: string;
  tripName: string | null;
  travelDate: string | null;
  isPlaceholder: boolean;
  /** Real, consented review checked by the team: the only kind that gets Review structured data */
  verified: boolean;
}

export interface PageSection {
  id: string;
  heading: string;
  body: string;
  image?: string;
}

export interface PageContent {
  slug: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  title: string;
  intro: string;
  heroImage: string;
  features: { title: string; body: string }[];
  sections: PageSection[];
  isPlaceholder: boolean;
  team?: { name: string; role: string; bio: string; isPlaceholder: boolean }[];
  faqGroups?: { id: string; topic: string; items: { question: string; answer: string }[] }[];
  links?: { label: string; url: string; note?: string }[];
  /** The client's own text (structured text format), for pages loaded from content/client/. */
  body?: string;
  /** Labelled "needs client photo" placeholders (only the client's own, consented photos go here). */
  photoSlots?: string[];
  home?: HomeBlocks;
}

export interface HomeCard {
  icon: string;
  title: string;
  body: string;
  image?: string;
}

/** Home page sections (server/src/content/home.ts). */
export interface HomeBlocks {
  planner: { heading: string; note: string };
  intro: { heading: string; body: string };
  pillars: { id: string; title: string; tagline: string; to: string; image: string }[];
  why: { heading: string; items: HomeCard[] };
  adventures: { heading: string; intro: string };
  expert: { heading: string; body: string };
  match: { heading: string; items: HomeCard[] };
  credentials: { heading: string; note: string };
  stories: { heading: string; intro: string };
  social: { heading: string; intro: string };
  closing: { heading: string };
  /** The client's home page text, word for word. */
  story?: HomeStory;
}

export interface HomeStory {
  heading: string;
  paragraphs: string[];
  tagline: string;
  sections: { heading: string; to?: string; body: string[] }[];
  closing: string;
}

export interface BlogPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  coverImage: string;
  author: string;
  publishedAt: string;
  isPlaceholder: boolean;
  readingMinutes: number;
}

export interface BlogPostDetail extends BlogPostSummary {
  body: string;
  updatedAt: string;
  related: BlogPostSummary[];
}

export interface BlogListResponse {
  data: BlogPostSummary[];
  meta: { count: number; total: number; page: number; pageSize: number; pages: number; categories: { name: string; count: number }[] };
}

export interface LegalPage {
  slug: string;
  title: string;
  metaDescription: string;
  body: string;
  updatedAt: string;
}

export interface Office {
  city: string;
  role: string;
  address: string | null;
  mapUrl: string | null;
}

/** Contact details from server env vars; null = not set yet (show a placeholder). */
export interface SiteInfo {
  email: string | null;
  /** Operations address for confirmed trips and on-trip support; null = not set. */
  operationsEmail?: string | null;
  phone: string | null;
  whatsapp: string | null;
  emergencyPhone: string | null;
  /** Every number when several are set; the first equals `phone` / `emergencyPhone`. */
  phones?: string[];
  emergencyPhones?: string[];
  /** Social handles without @ */
  instagram: string | null;
  youtube: string | null;
  /** Full Facebook page URL */
  facebook: string | null;
  /** Response-time promise, e.g. "within 24 hours"; null = leave the sentence out. */
  responseTime: string | null;
  /** Show "to be confirmed" labels and placeholders (development only). When false, unset values are left out. */
  showDraftLabels: boolean;
  /** Reviews the public site shows (verified only when draft labels are off). 0 = no reviews section or link. */
  reviewCount: number;
  offices: Office[];
  /** False (the default) while the site is a quote-request site: no prices anywhere public. */
  showPrices: boolean;
  company: CompanyInfo;
}

/** Registration details are null until confirmed (labelled in development, left out otherwise). */
export interface CompanyInfo {
  tradingName: string;
  legalName?: string;
  registrationNumber: string | null;
  tin: string | null;
  licence: string | null;
  registeredAddress: string | null;
}

export type SearchKind = 'tour' | 'park' | 'route' | 'post';
export interface SearchResult {
  kind: SearchKind;
  title: string;
  summary: string;
  url: string;
}
export interface SearchResponse {
  data: SearchResult[];
  meta: { q: string; count: number; tooShort: boolean; minLength: number };
}

export type SeasonLevel = 'LOW' | 'HIGH' | 'PEAK';

export interface RateSeason {
  category: TourCategory;
  style: TourStyle;
  level: SeasonLevel;
  label: string;
  months: number[];
  pricePerPersonDayUsd: number;
  notes: string | null;
  confirmed: boolean;
}

export interface RatesResponse {
  data: RateSeason[];
  meta: { count: number; allConfirmed: boolean };
}

export interface BookingPublic {
  reference: string;
  tourTitle: string;
  startDate: string;
  adults: number;
  children: number;
  status: string;
  tour: { slug: string } | null;
  /** True for quote requests (prices hidden): no amounts or payment details below. */
  quoteRequest: boolean;
  totalEstimateUsd?: number;
  depositUsd?: number;
  depositPercent?: number;
  bankTransfer?: { kind: 'bank_transfer'; configured: boolean; details: { label: string; value: string }[] };
  cardPayments?: boolean;
}

/** Without estimate and label while prices are hidden. */
export interface PlanSafariResult {
  estimate?: { lowUsd: number; highUsd: number; days: number } | null;
  label?: string;
}
