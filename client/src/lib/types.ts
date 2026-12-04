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
  fromPriceUsd: number;
  priceConfirmed: boolean;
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
  successRate: number;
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
  totalEstimateUsd: number;
  depositUsd: number;
  depositPercent: number;
  status: string;
  tour: { slug: string } | null;
  bankTransfer: { kind: 'bank_transfer'; configured: boolean; details: { label: string; value: string }[] };
  cardPayments: boolean;
}

export interface PlanSafariResult {
  estimate: { lowUsd: number; highUsd: number; days: number } | null;
  label: string;
}
