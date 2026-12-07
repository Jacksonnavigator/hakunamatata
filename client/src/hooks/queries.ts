import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import type { TourApiQuery } from '@/lib/tourFilters';
import type {
  BlogListResponse,
  BlogPostDetail,
  BookingPublic,
  LegalPage,
  SearchResponse,
  SiteInfo,
  ItemResponse,
  ListResponse,
  PageContent,
  RatesResponse,
  ParkDetail,
  ParkSummary,
  RouteDetail,
  RouteSummary,
  Testimonial,
  TourDetail,
  TourSummary,
} from '@/lib/types';

type Query = Record<string, string | number | undefined>;

export const useTours = (query: TourApiQuery & { featured?: 'true'; limit?: number } = {}) =>
  useQuery({
    queryKey: ['tours', query],
    queryFn: ({ signal }) => apiGet<ListResponse<TourSummary>>('/tours', query as Query, signal),
    placeholderData: keepPreviousData,
  });

export const useTour = (slug: string) =>
  useQuery({
    queryKey: ['tour', slug],
    queryFn: ({ signal }) => apiGet<ItemResponse<TourDetail>>(`/tours/${encodeURIComponent(slug)}`, undefined, signal),
  });

export const useParks = () =>
  useQuery({
    queryKey: ['parks'],
    queryFn: ({ signal }) => apiGet<ListResponse<ParkSummary>>('/parks', undefined, signal),
  });

export const usePark = (slug: string) =>
  useQuery({
    queryKey: ['park', slug],
    queryFn: ({ signal }) => apiGet<ItemResponse<ParkDetail>>(`/parks/${encodeURIComponent(slug)}`, undefined, signal),
  });

export const useRoutes = () =>
  useQuery({
    queryKey: ['kili-routes'],
    queryFn: ({ signal }) => apiGet<ListResponse<RouteSummary>>('/kilimanjaro/routes', undefined, signal),
  });

export const useRoute = (slug: string) =>
  useQuery({
    queryKey: ['kili-route', slug],
    queryFn: ({ signal }) =>
      apiGet<ItemResponse<RouteDetail>>(`/kilimanjaro/routes/${encodeURIComponent(slug)}`, undefined, signal),
  });

export const useTestimonials = (limit?: number) =>
  useQuery({
    queryKey: ['testimonials', limit],
    queryFn: ({ signal }) => apiGet<ListResponse<Testimonial>>('/testimonials', { limit }, signal),
  });

export const usePage = (slug: string) =>
  useQuery({
    queryKey: ['page', slug],
    queryFn: ({ signal }) => apiGet<ItemResponse<PageContent>>(`/pages/${encodeURIComponent(slug)}`, undefined, signal),
  });

/** The rates endpoint only exists while prices are shown; pass enabled=false otherwise. */
export const useRates = (enabled = true) =>
  useQuery({
    queryKey: ['rates'],
    queryFn: ({ signal }) => apiGet<RatesResponse>('/rates', undefined, signal),
    enabled,
  });

export const useBooking = (reference: string) =>
  useQuery({
    queryKey: ['booking', reference],
    queryFn: ({ signal }) => apiGet<ItemResponse<BookingPublic>>(`/bookings/${encodeURIComponent(reference)}`, undefined, signal),
    staleTime: 0,
  });

export const useBlogList = (query: { category?: string; page?: number }) =>
  useQuery({
    queryKey: ['blog', query],
    queryFn: ({ signal }) => apiGet<BlogListResponse>('/blog', query, signal),
    placeholderData: keepPreviousData,
  });

export const useBlogPost = (slug: string) =>
  useQuery({
    queryKey: ['blog-post', slug],
    queryFn: ({ signal }) => apiGet<ItemResponse<BlogPostDetail>>(`/blog/${encodeURIComponent(slug)}`, undefined, signal),
  });

export const useLegalPage = (slug: string) =>
  useQuery({
    queryKey: ['legal', slug],
    queryFn: ({ signal }) => apiGet<ItemResponse<LegalPage>>(`/legal/${encodeURIComponent(slug)}`, undefined, signal),
  });

/** Contact details (from server env vars). Rarely changes, so cached for the session. */
export const useSiteInfo = () =>
  useQuery({
    queryKey: ['site'],
    queryFn: ({ signal }) => apiGet<ItemResponse<SiteInfo>>('/site', undefined, signal),
    staleTime: Infinity,
  });

/** Prices show only when the server says so; false while loading so no price ever flashes. */
export const useShowPrices = () => useSiteInfo().data?.data.showPrices === true;

/** "To be confirmed" labels and placeholders are shown only when the server says so (development). */
export const useDraftLabels = () => useSiteInfo().data?.data.showDraftLabels === true;

export const useSearch = (q: string) =>
  useQuery({
    queryKey: ['search', q],
    queryFn: ({ signal }) => apiGet<SearchResponse>('/search', { q }, signal),
    enabled: q.trim().length > 0,
    placeholderData: keepPreviousData,
  });