import { Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, ChevronDown, Facebook, Mail, Phone, PlayCircle, Siren } from 'lucide-react';
import { DAY_TRIPS_PATH, liveFooterNav, livePolicyNav, withPriceLinks } from '@/config/navigation';
import { publicStatic, site } from '@/config/site';
import { Logo } from '@/components/ui/Logo';
import { useSiteInfo } from '@/hooks/queries';
import type { ReactNode } from 'react';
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
  const labels = info?.showDraftLabels === true;
  const tel = (n: string) => `tel:${n.replace(/[^\d+]/g, '')}`;
  const phoneLinks = (numbers: string[]) =>
    numbers.map((n, i) => (
      <span key={n}>
        {i > 0 && <span className="px-1.5 text-sand-300">|</span>}
        <a href={tel(n)} className="whitespace-nowrap text-sand-50 underline">{n}</a>
      </span>
    ));
  const icon = (I: typeof Mail) => <I aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-sunset-300" />;
  const addressed = (info?.offices ?? []).filter((o) => o.address);
  const contactLines: { key: string; content: ReactNode }[] = [];
  if (info?.email || labels)
    contactLines.push({ key: 'email', content: <>{icon(Mail)}{info?.email ? <a href={`mailto:${info.email}`} className="break-all text-sand-50 underline">{info.email}</a> : <TBC>Email address to be confirmed</TBC>}</> });
  if (info?.operationsEmail)
    contactLines.push({ key: 'ops-email', content: <>{icon(Mail)}<span><a href={`mailto:${info.operationsEmail}`} className="break-all text-sand-50 underline">{info.operationsEmail}</a> <span className="text-sand-200">(operations)</span></span></> });
  if (info?.phone || labels)
    contactLines.push({ key: 'phone', content: <>{icon(Phone)}{info?.phone ? <span>{phoneLinks(info.phones?.length ? info.phones : [info.phone])}</span> : <TBC>Phone number to be confirmed</TBC>}</> });
  const samePhones = (info?.emergencyPhones ?? []).join() === (info?.phones ?? []).join();
  if ((info?.emergencyPhone && !samePhones) || (labels && !info?.emergencyPhone))
    contactLines.push({
      key: 'emergency',
      content: (
        <>
          {icon(Siren)}
          <span>
            <span className="text-sand-200">Emergency (travellers on a trip): </span>
            {info?.emergencyPhone ? phoneLinks(info.emergencyPhones?.length ? info.emergencyPhones : [info.emergencyPhone]) : <TBC>Emergency number to be confirmed</TBC>}
          </span>
        </>
      ),
    });
  if (addressed.length > 1 || (labels && info))
    contactLines.push({
      key: 'offices',
      content: (
        <span className="text-sand-200">
          <span className="font-medium text-sand-50">Offices:</span> {(addressed.length > 0 ? addressed : info!.offices).map((o) => o.city).join(' · ')}
        </span>
      ),
    });
  const socials = [
    { name: 'Instagram', href: info?.instagram ? `https://www.instagram.com/${info.instagram}/` : null, Icon: Camera },
    { name: 'Facebook', href: info?.facebook ?? null, Icon: Facebook },
    { name: 'YouTube', href: info?.youtube ? `https://www.youtube.com/@${info.youtube}` : null, Icon: PlayCircle },
  ].filter((s): s is { name: string; href: string; Icon: typeof Mail } => !!s.href);
  const columns = liveFooterNav.map((g) => ({
    ...g,
    // No Reviews link until the site has a review to show (counted by /api/site).
    links: withPriceLinks(g.links, showPrices).filter((l) => (hasDayTrips || l.to !== DAY_TRIPS_PATH) && (l.to !== '/reviews' || (info?.reviewCount ?? 0) > 0)),
  }));

  return (
    <footer className="no-print bg-acacia-900 text-sand-100">
      {/* Logo band; the newsletter needs the API, so the view-only static site shows the logo alone. */}
      <div className="border-b border-sand-50/10">
        <div className="container-page grid gap-6 py-8 md:grid-cols-2 md:items-center md:gap-8 md:py-12">
          <div>
            <Logo tone="light" size="lg" />
            <p className="mt-4 max-w-md text-sand-200">{site.tagline}</p>
          </div>
          {!publicStatic && (
            <section aria-labelledby="footer-newsletter">
              <p id="footer-newsletter" className="mb-3 text-xs font-semibold tracking-[0.18em] text-sunset-300 uppercase">
                Newsletter
              </p>
              <Suspense fallback={<div className="h-40" />}>
                <NewsletterSignup tone="dark" />
              </Suspense>
            </section>
          )}
        </div>
      </div>

      {/* Sitemap columns; accordions below md (links stay in the DOM, so they remain crawlable) */}
      <div className="container-page py-4 md:grid md:grid-cols-4 md:gap-10 md:py-10">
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

      {/* Contact, emergency line, offices and social links (all from server env vars). A line shows only
          when its value is set; while draft labels are on (development), unset ones say "to be confirmed". */}
      {(contactLines.length > 0 || socials.length > 0) && (
        <div className="container-page flex flex-col gap-4 border-t border-sand-50/10 py-6 text-[0.9375rem] md:flex-row md:items-start md:justify-between md:py-8">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {contactLines.map((line) => (
              <li key={line.key} className="flex items-start gap-2.5">
                {line.content}
              </li>
            ))}
          </ul>
          {socials.length > 0 && (
            <ul className="flex gap-2" aria-label="Follow us">
              {socials.map(({ name, href, Icon }) => (
                <li key={name}>
                  <a
                    href={href}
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
      )}
      <div className="border-t border-sand-50/10">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-sand-200 lg:flex-row lg:items-center lg:justify-between">
          <p>
            © {year} {info?.company.legalName ?? info?.company.tradingName ?? site.name}{info?.company.registeredAddress ? ` · ${info.company.registeredAddress}` : ''}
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
        {labels && (
          <div className="container-page pb-6 text-[0.8125rem] text-sand-200">
            <CompanyDetails company={info?.company} tone="dark" labels={labels} />
          </div>
        )}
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
