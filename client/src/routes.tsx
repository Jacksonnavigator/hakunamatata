import { lazy, Suspense, type ReactNode } from 'react';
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

// Admin (noindex, not in the nav or sitemap; the server guards every /api/admin route).
const AdminLayout = lazy(() => import('@/admin/AdminLayout'));
const AdminLoginPage = lazy(() => import('@/admin/pages/LoginPage'));
const AdminDashboardPage = lazy(() => import('@/admin/pages/DashboardPage'));
const AdminInboxPage = lazy(() => import('@/admin/pages/InboxPage'));
const AdminLeadDetailPage = lazy(() => import('@/admin/pages/LeadDetailPage'));
const AdminPasswordPage = lazy(() => import('@/admin/pages/PasswordPage'));
const AdminResourceListPage = lazy(() => import('@/admin/pages/ResourcePages').then((m) => ({ default: m.ResourceListPage })));
const AdminResourceEditPage = lazy(() => import('@/admin/pages/ResourcePages').then((m) => ({ default: m.ResourceEditPage })));

const AdminSuspense = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;

export const routes: RouteObject[] = [
  { path: '/admin/login', element: <AdminSuspense><AdminLoginPage /></AdminSuspense> },
  {
    path: '/admin',
    element: <AdminSuspense><AdminLayout /></AdminSuspense>,
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'inbox/:kind', element: <AdminInboxPage /> },
      { path: 'inbox/:kind/:id', element: <AdminLeadDetailPage /> },
      { path: 'password', element: <AdminPasswordPage /> },
      { path: ':resource', element: <AdminResourceListPage /> },
      { path: ':resource/:id', element: <AdminResourceEditPage /> },
    ],
  },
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
