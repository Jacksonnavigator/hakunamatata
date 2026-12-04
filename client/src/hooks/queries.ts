import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '@/lib/api';
import type { TourApiQuery } from '@/lib/tourFilters';
import type {
  BookingPublic,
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

export const useRates = () =>
  useQuery({
    queryKey: ['rates'],
    queryFn: ({ signal }) => apiGet<RatesResponse>('/rates', undefined, signal),
  });

export const useBooking = (reference: string) =>
  useQuery({
    queryKey: ['booking', reference],
    queryFn: ({ signal }) => apiGet<ItemResponse<BookingPublic>>(`/bookings/${encodeURIComponent(reference)}`, undefined, signal),
    staleTime: 0,
  });
