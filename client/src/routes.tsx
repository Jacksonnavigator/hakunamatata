import { lazy, Suspense, type ReactNode } from 'react';
import type { RouteObject } from 'react-router-dom';
import { Layout } from '@/components/layout/Layout';
import NotFoundPage from '@/pages/NotFoundPage';
import { publicStatic } from '@/config/site';
import { StaticUnavailablePage } from '@/pages/StaticUnavailablePage';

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
const RateGuideRoute = lazy(() => import('@/pages/RateGuideRoute'));
const PlanSafariPage = lazy(() => import('@/pages/PlanSafariPage'));
const BookPage = lazy(() => import('@/pages/BookPage'));
const BookingConfirmationPage = lazy(() => import('@/pages/BookingConfirmationPage'));
const BlogPage = lazy(() => import('@/pages/BlogPage'));
const BlogPostPage = lazy(() => import('@/pages/BlogPostPage'));
const AboutPage = lazy(() => import('@/pages/InfoPages').then((m) => ({ default: m.AboutPage })));
const WhyUsPage = lazy(() => import('@/pages/InfoPages').then((m) => ({ default: m.WhyUsPage })));
const FaqPage = lazy(() => import('@/pages/InfoPages').then((m) => ({ default: m.FaqPage })));
const TravelInfoPage = lazy(() => import('@/pages/InfoPages').then((m) => ({ default: m.TravelInfoPage })));
const ContentPage = lazy(() => import('@/pages/InfoPages').then((m) => ({ default: m.ContentPage })));
const CircuitPage = lazy(() => import('@/pages/InfoPages').then((m) => ({ default: m.CircuitPage })));
const ReviewsPage = lazy(() => import('@/pages/ReviewsPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const LegalPage = lazy(() => import('@/pages/LegalPage'));
const SearchPage = lazy(() => import('@/pages/SearchPage'));
const UnsubscribePage = lazy(() => import('@/pages/UnsubscribePage'));
const PhotoCreditsPage = lazy(() => import('@/pages/PhotoCreditsPage'));

const AdminLayout = lazy(() => import('@/admin/AdminLayout'));
const AdminLoginPage = lazy(() => import('@/admin/pages/LoginPage'));
const AdminDashboardPage = lazy(() => import('@/admin/pages/DashboardPage'));
const AdminInboxPage = lazy(() => import('@/admin/pages/InboxPage'));
const AdminLeadDetailPage = lazy(() => import('@/admin/pages/LeadDetailPage'));
const AdminPasswordPage = lazy(() => import('@/admin/pages/PasswordPage'));
const AdminResourceListPage = lazy(() => import('@/admin/pages/ResourcePages').then((m) => ({ default: m.ResourceListPage })));
const AdminResourceEditPage = lazy(() => import('@/admin/pages/ResourcePages').then((m) => ({ default: m.ResourceEditPage })));
const AdminSuspense = ({ children }: { children: ReactNode }) => <Suspense fallback={null}>{children}</Suspense>;
const staticClientOnlyRoutes: RouteObject[] = publicStatic
  ? [
      { path: '/search', element: <StaticUnavailablePage title="Search unavailable" message="Search is not available on this read-only site." /> },
      {
        path: '/newsletter/unsubscribe',
        element: <StaticUnavailablePage title="Newsletter preferences" message="Newsletter changes cannot be processed on this read-only site." />,
      },
      {
        path: '/book/confirmation/:reference',
        element: <StaticUnavailablePage title="Booking request" message="Booking confirmations are not available on this read-only site." />,
      },
    ]
  : [];

// Admin screens are not published in the read-only static build.
const adminRoutes: RouteObject[] = publicStatic
  ? []
  : [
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
    ];



export const routes: RouteObject[] = [
  ...adminRoutes,
  ...staticClientOnlyRoutes,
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
      // Redirects to /plan-my-safari while prices are hidden (SHOW_PRICES off).
      { path: 'rate-guide', element: <RateGuideRoute /> },
      { path: 'plan-my-safari', element: <PlanSafariPage /> },
      { path: 'book', element: <BookPage /> },
      ...(!publicStatic ? [{ path: 'book/confirmation/:reference', element: <BookingConfirmationPage /> }] : []),
      { path: 'blog', element: <BlogPage /> },
      { path: 'blog/:slug', element: <BlogPostPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'why-us', element: <WhyUsPage /> },
      { path: 'reviews', element: <ReviewsPage /> },
      { path: 'faq', element: <FaqPage /> },
      { path: 'travel-info', element: <TravelInfoPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'privacy', element: <LegalPage key="privacy" slug="privacy" /> },
      { path: 'terms', element: <LegalPage key="terms" slug="terms" /> },
      { path: 'cancellation-policy', element: <LegalPage key="cancellation-policy" slug="cancellation-policy" /> },
      ...(!publicStatic
        ? [
            { path: 'search', element: <SearchPage /> },
            { path: 'newsletter/unsubscribe', element: <UnsubscribePage /> },
          ]
        : []),
      { path: 'photo-credits', element: <PhotoCreditsPage /> },
      // Client feedback pass, Part 2 (see docs/nav-notes.md).
      { path: 'northern-circuit', element: <CircuitPage key="northern" slug="northern-circuit" circuit="NORTHERN" /> },
      { path: 'southern-circuit', element: <CircuitPage key="southern" slug="southern-circuit" circuit="SOUTHERN" /> },
      { path: 'our-guides', element: <ContentPage key="our-guides" slug="our-guides" /> },
      { path: 'our-safari-vehicles', element: <ContentPage key="our-safari-vehicles" slug="our-safari-vehicles" /> },
      { path: 'tailor-made', element: <ContentPage key="tailor-made" slug="tailor-made" cta /> },
      // Placeholders until the client's own text is loaded (Part 3).
      { path: 'our-story', element: <ContentPage key="our-story" slug="our-story" /> },
      { path: 'responsible-tourism', element: <ContentPage key="responsible-tourism" slug="responsible-tourism" /> },
      { path: 'camping-safaris', element: <ContentPage key="camping-safaris" slug="camping-safaris" cta /> },
      { path: 'cultural-experiences', element: <ContentPage key="cultural-experiences" slug="cultural-experiences" cta /> },
      { path: 'private-safaris', element: <ContentPage key="private-safaris" slug="private-safaris" cta /> },
      { path: 'luxury-safaris', element: <ContentPage key="luxury-safaris" slug="luxury-safaris" cta /> },
      { path: 'explore-tanzania', element: <ContentPage key="explore-tanzania" slug="explore-tanzania" cta /> },
      { path: 'peoples-of-tanzania', element: <ContentPage key="peoples-of-tanzania" slug="peoples-of-tanzania" cta /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];
