import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ChevronDown, Mail, Phone, PlayCircle, ShieldCheck, Siren } from 'lucide-react';
import { DAY_TRIPS_PATH, liveFooterNav, livePolicyNav, withPriceLinks } from '@/config/navigation';
import { credentials } from '@/config/brand';
import { site } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { useSiteInfo } from '@/hooks/queries';
import { CompanyDetails } from '@/components/CompanyDetails';
import { useMounted } from '@/hooks/useMounted';
import { useMainNav } from './useMainNav';

// Lazy: keeps zod and the form schemas out of the bundle every page loads.
const NewsletterSignup = lazy(() => import('@/components/NewsletterSignup').then((m) => ({ default: m.NewsletterSignup })));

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

      {/* Four link columns; accordions below md (links stay in the DOM, so they remain crawlable) */}
      <div className="container-page py-4 md:grid md:grid-cols-2 md:gap-10 md:py-14 lg:grid-cols-4">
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
      <div className="container-page grid gap-8 border-t border-sand-50/10 py-8 text-sm md:py-10 md:grid-cols-[1fr_auto]">
        <ul className="grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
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
              <span className="block text-sand-200">Emergency line for travellers on a trip (not for bookings)</span>
              {info?.emergencyPhone ? (
                <a href={`tel:${info.emergencyPhone.replace(/[^\d+]/g, '')}`} className="text-sand-50 underline">
                  {info.emergencyPhone}
                </a>
              ) : (
                <TBC>Emergency number to be confirmed</TBC>
              )}
            </span>
          </li>
          {info?.offices.map((o) => (
            <li key={o.city} className="text-sand-200">
              <span className="font-medium text-sand-50">{o.city}</span> · {o.role}
            </li>
          ))}
        </ul>
        <div>
          <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase">Follow us</p>
          <ul className="flex gap-2">
            {[
              { name: 'Instagram', handle: info?.instagram, href: (h: string) => `https://www.instagram.com/${h}/`, Icon: Camera },
              { name: 'YouTube', handle: info?.youtube, href: (h: string) => `https://www.youtube.com/@${h}`, Icon: PlayCircle },
            ].map(({ name, handle, href, Icon }) => (
              <li key={name}>
                {handle ? (
                  <a
                    href={href(handle)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${name} (opens in a new tab)`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-sand-50/20 text-sand-50 hover:bg-sand-50/10"
                  >
                    <Icon aria-hidden="true" size={20} />
                  </a>
                ) : (
                  <span
                    title={`${name} handle to be confirmed`}
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-dashed border-sand-50/25 px-3 text-xs text-sand-300 italic"
                  >
                    <Icon aria-hidden="true" size={16} />
                    {name} to be confirmed
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Credentials: text badges (real logos to be supplied by the client) */}
      <div className="border-t border-sand-50/10">
        <ul className="container-page flex flex-wrap gap-2 py-6 md:gap-3 md:py-8" aria-label="Credentials">
          {credentials.map((c) => (
            <li
              key={c.id}
              className="inline-flex items-center gap-2 rounded-full border border-sand-50/20 px-4 py-2 text-xs text-sand-100"
              data-credential={c.id}
            >
              <ShieldCheck aria-hidden="true" size={15} className="text-sunset-300" />
              <span className="font-semibold text-sand-50">{c.name}</span>
              <span className="hidden text-sand-200 sm:inline">· {c.detail}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-sand-50/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-sand-200 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {info?.company.tradingName ?? site.name}. 100% locally owned and operated.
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
