import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import NotFoundPage from '@/pages/NotFoundPage';

// Route-level code splitting. Route objects are kept prerender-friendly for Phase 6.
// When adding a route, also add its pattern to config/livePaths.ts so navigation links to it.
const HomePage = lazy(() => import('@/pages/HomePage'));
const SafarisPage = lazy(() => import('@/pages/SafarisPage'));
const TourPage = lazy(() => import('@/pages/TourPage'));
const ParksPage = lazy(() => import('@/pages/ParksPage'));
const ParkPage = lazy(() => import('@/pages/ParkPage'));
const KilimanjaroPage = lazy(() => import('@/pages/KilimanjaroPage'));
const RoutePage = lazy(() => import('@/pages/RoutePage'));
const ZanzibarPage = lazy(() => import('@/pages/ZanzibarPage'));
const RateGuidePage = lazy(() => import('@/pages/RateGuidePage'));
const PlanSafariPage = lazy(() => import('@/pages/PlanSafariPage'));
const BookPage = lazy(() => import('@/pages/BookPage'));
const BookingConfirmationPage = lazy(() => import('@/pages/BookingConfirmationPage'));

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'safaris', element: <SafarisPage /> },
      { path: 'safaris/:slug', element: <TourPage /> },
      { path: 'parks', element: <ParksPage /> },
      { path: 'parks/:slug', element: <ParkPage /> },
      { path: 'kilimanjaro', element: <KilimanjaroPage /> },
      { path: 'kilimanjaro/routes/:slug', element: <RoutePage /> },
      { path: 'zanzibar', element: <ZanzibarPage /> },
      { path: 'rate-guide', element: <RateGuidePage /> },
      { path: 'plan-my-safari', element: <PlanSafariPage /> },
      { path: 'book', element: <BookPage /> },
      { path: 'book/confirmation/:reference', element: <BookingConfirmationPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
