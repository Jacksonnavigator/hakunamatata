import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { liveFooterNav } from '@/config/navigation';
import { site } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { useSiteInfo } from '@/hooks/queries';

// Lazy: keeps zod and the form schemas out of the bundle every page loads.
const NewsletterSignup = lazy(() => import('@/components/NewsletterSignup').then((m) => ({ default: m.NewsletterSignup })));

export function Footer() {
  const info = useSiteInfo().data?.data;
  return (
    <footer className="no-print bg-acacia-900 text-sand-100">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <Logo tone="light" />
          <p className="mt-5 max-w-sm text-sand-200">{site.tagline}</p>
          {info && (
            <ul className="mt-6 space-y-1 text-sm text-sand-200">
              {info.offices.map((o) => (
                <li key={o.city}>
                  <span className="font-medium text-sand-50">{o.city}</span> · {o.role}
                </li>
              ))}
              <li className="pt-2">
                {info.email ? (
                  <a href={`mailto:${info.email}`} className="text-sand-50 underline">
                    {info.email}
                  </a>
                ) : (
                  <span className="italic">Email address to be confirmed</span>
                )}
              </li>
              <li>{info.phone ?? <span className="italic">Phone number to be confirmed</span>}</li>
            </ul>
          )}
        </div>
        {liveFooterNav.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <p className="mb-4 text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase">{group.heading}</p>
            <ul className="space-y-2">
              {group.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sand-100 hover:text-sunset-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <section aria-labelledby="footer-newsletter" className="md:col-span-2 lg:col-span-1">
          <p id="footer-newsletter" className="mb-4 text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase">
            Newsletter
          </p>
          <Suspense fallback={<div className="h-40" />}>
            <NewsletterSignup tone="dark" />
          </Suspense>
        </section>
      </div>
      <div className="border-t border-sand-50/10">
        <div className="container-page flex flex-col gap-2 py-6 text-sm text-sand-200 md:flex-row md:justify-between">
          <p>
            © {new Date().getFullYear()} {site.name}. 100% locally owned and operated.
          </p>
          <p>{site.pricingNote}</p>
        </div>
      </div>
    </footer>
  );
}
