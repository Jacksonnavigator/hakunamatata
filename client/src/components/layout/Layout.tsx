import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { LanguagePicker } from '@/components/LanguagePicker';
import { HeaderOverlayProvider } from './headerOverlay';
import { JsonLd } from '@/components/Seo';
import { useSiteInfo } from '@/hooks/queries';
import { travelAgencyJsonLd } from '@/lib/jsonLd';
import { PageSkeleton } from '@/components/QueryState';
import { AfterHydration } from '@/lib/revalidateAfterHydration';
import { publicStatic } from '@/config/site';

export function Layout() {
  const siteInfo = useSiteInfo();
  return (
    <HeaderOverlayProvider>
    <JsonLd data={travelAgencyJsonLd(siteInfo.data?.data)} />
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-sunset-400 px-4 py-2 text-ink-900 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Header />
      {/* Top padding = fixed header height; full-bleed heroes slide back under it (headerOverlay.tsx). */}
      <main id="main" className="min-h-svh flex-1 pt-16 md:pt-20" tabIndex={-1}>
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
          <AfterHydration />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <LanguagePicker />
      {/* The static site loads every page as a new document (main.tsx), where React Router gives every
          page the same history key and would restore the previous page's scroll position. The browser's
          own restoration is right there: new pages open at the top, Back returns to where you were. */}
      {!publicStatic && <ScrollRestoration />}
    </div>
    </HeaderOverlayProvider>
  );
}
