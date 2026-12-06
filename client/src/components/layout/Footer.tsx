import { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ChevronDown, Mail, Phone, PlayCircle, Siren } from 'lucide-react';
import { DAY_TRIPS_PATH, liveFooterNav, livePolicyNav, withPriceLinks } from '@/config/navigation';
import { site } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { useSiteInfo } from '@/hooks/queries';
import { CompanyDetails } from '@/components/CompanyDetails';
import { useMounted } from '@/hooks/useMounted';
import { lazyTracked } from '@/lib/revalidateAfterHydration';
import { useMainNav } from './useMainNav';

// Lazy: keeps zod and the form schemas out of the bundle every page loads. Tracked, so the
// background data refresh waits until this boundary has hydrated (lib/revalidateAfterHydration.ts).
const NewsletterSignup = lazyTracked(() => import('@/components/NewsletterSignup').then((m) => ({ default: m.NewsletterSignup })));

const TBC = ({ children }: { children: string }) => <span className="italic text-sand-300">{children}</span>;

export function Footer() {
  // Build year in the prerendered HTML and the hydration render; the visitor's current year after mount.
  const year = useMounted() ? new Date().getFullYear() : new Date(__BUILD_TIME__).getFullYear();
  const info = useSiteInfo().data?.data;
  const { hasDayTrips } = useMainNav();
  const showPrices = info?.showPrices === true;
  const columns = liveFooterNav.map((g) => ({
    ...g,
    links: withPriceLinks(g.links, showPrices).filter((l) => hasDayTrips || l.to !== DAY_TRIPS_PATH),
  }));

  return (
    <footer className="no-print bg-acacia-900 text-sand-100">
      {/* Newsletter band */}
      <div className="border-b border-sand-50/10">
        <div className="container-page grid gap-6 py-8 md:grid-cols-2 md:items-center md:gap-8 md:py-12">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-md text-sand-200">{site.tagline}</p>
          </div>
          <section aria-labelledby="footer-newsletter">
            <p id="footer-newsletter" className="mb-3 text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase">
              Newsletter
            </p>
            <Suspense fallback={<div className="h-40" />}>
              <NewsletterSignup tone="dark" />
            </Suspense>
          </section>
        </div>
      </div>

      {/* Three link columns; accordions below md (links stay in the DOM, so they remain crawlable) */}
      <div className="container-page py-4 md:grid md:grid-cols-3 md:gap-10 md:py-12">
        {columns.map((group, i) => (
          <FooterColumn key={group.heading} heading={group.heading} id={`footer-col-${i}`}>
            <ul className="space-y-2.5">
              {group.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sand-100 hover:text-sunset-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </FooterColumn>
        ))}
      </div>

      {/* Contact, emergency line and social links (all from server env vars) */}
      <div className="container-page flex flex-col gap-4 border-t border-sand-50/10 py-6 text-sm md:flex-row md:items-start md:justify-between md:py-8">
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          <li className="flex items-start gap-2.5">
            <Mail aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-sunset-300" />
            {info?.email ? (
              <a href={`mailto:${info.email}`} className="break-all text-sand-50 underline">
                {info.email}
              </a>
            ) : (
              <TBC>Email address to be confirmed</TBC>
            )}
          </li>
          <li className="flex items-start gap-2.5">
            <Phone aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-sunset-300" />
            {info?.phone ? (
              <a href={`tel:${info.phone.replace(/[^\d+]/g, '')}`} className="text-sand-50 underline">
                {info.phone}
              </a>
            ) : (
              <TBC>Phone number to be confirmed</TBC>
            )}
          </li>
          <li className="flex items-start gap-2.5">
            <Siren aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-sunset-300" />
            <span>
              <span className="text-sand-200">Emergency (travellers on a trip): </span>
              {info?.emergencyPhone ? (
                <a href={`tel:${info.emergencyPhone.replace(/[^\d+]/g, '')}`} className="text-sand-50 underline">
                  {info.emergencyPhone}
                </a>
              ) : (
                <TBC>Emergency number to be confirmed</TBC>
              )}
            </span>
          </li>
          {info && info.offices.length > 0 && (
            <li className="text-sand-200">
              <span className="font-medium text-sand-50">Offices:</span> {info.offices.map((o) => o.city).join(' · ')}
            </li>
          )}
        </ul>
        {/* Social icons appear once the handles are set (no "to be confirmed" pills in the footer). */}
        {(info?.instagram || info?.youtube) && (
          <ul className="flex gap-2" aria-label="Follow us">
            {[
              { name: 'Instagram', handle: info?.instagram, href: (h: string) => `https://www.instagram.com/${h}/`, Icon: Camera },
              { name: 'YouTube', handle: info?.youtube, href: (h: string) => `https://www.youtube.com/@${h}`, Icon: PlayCircle },
            ]
              .filter((s) => s.handle)
              .map(({ name, handle, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href(handle!)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name} (opens in a new tab)`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand-50/20 text-sand-50 hover:bg-sand-50/10"
                  >
                    <Icon aria-hidden="true" size={20} />
                  </a>
                </li>
              ))}
          </ul>
        )}
      </div>

      <div className="border-t border-sand-50/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-sand-200 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {info?.company.tradingName ?? site.name}
          </p>
          <nav aria-label="Policies">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {livePolicyNav.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-sunset-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {showPrices && <p>{site.pricingNote}</p>}
        </div>
        <div className="container-page pb-6 text-xs text-sand-200">
          <CompanyDetails company={info?.company} tone="dark" />
        </div>
      </div>
    </footer>
  );
}

/** A footer link column: a plain heading from md up, a disclosure button on mobile. */
function FooterColumn({ heading, id, children }: { heading: string; id: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const label = 'text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase';
  return (
    <nav aria-label={heading} className="border-b border-sand-50/10 md:border-0">
      <p className={`${label} mb-4 max-md:hidden`}>{heading}</p>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={`${label} flex min-h-12 w-full items-center justify-between md:hidden`}
      >
        {heading}
        <ChevronDown aria-hidden="true" size={18} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div id={id} className={`${open ? 'pb-5' : 'max-md:hidden'}`}>
        {children}
      </div>
    </nav>
  );
}
