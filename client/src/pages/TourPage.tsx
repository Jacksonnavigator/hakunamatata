import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, Clock, MessageCircle, X } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { Prose } from '@/components/Prose';
import { Faqs, Itinerary } from '@/components/Itinerary';
import { Gallery } from '@/components/Gallery';
import { Testimonials } from '@/components/Testimonials';
import { TourCard } from '@/components/cards';
import { ButtonLink } from '@/components/ui/Button';
import { photoFor, withStandIns } from '@/components/ui/Img';
import { SNAP_ITEM, SNAP_ROW } from '@/components/ui/snapRow';
import { whatsappHref } from '@/components/WhatsAppButton';
import { site } from '@/config/site';
import { useSiteInfo, useTestimonials, useTour, useTours } from '@/hooks/queries';
import { categoryLabel, formatDays, formatUsd, styleLabel } from '@/lib/format';
import type { TourDetail } from '@/lib/types';
import { faqPageJsonLd, touristTripJsonLd } from '@/lib/jsonLd';

export default function TourPage() {
  const { slug = '' } = useParams();
  const tour = useTour(slug);
  return (
    <QueryState {...tour} data={tour.data?.data}>
      {(t) => <TourView tour={t} />}
    </QueryState>
  );
}

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'inclusions', label: 'Inclusions' },
  { id: 'price', label: 'Price' },
  { id: 'faqs', label: 'FAQ' },
  { id: 'reviews', label: 'Reviews' },
] as const;

function TourView({ tour }: { tour: TourDetail }) {
  const whatsapp = useSiteInfo().data?.data.whatsapp ?? null;
  const reviews = useTestimonials(12).data?.data ?? [];
  const forTour = reviews.filter((r) => r.tripName === tour.title);
  const shownReviews = (forTour.length > 0 ? forTour : reviews).slice(0, 3);
  // Prices hidden (SHOW_PRICES off): the API sends no price, so there is no Price section or amount.
  const price = tour.fromPriceUsd;
  const present = new Set<string>(['overview', 'inclusions']);
  if (price !== undefined) present.add('price');
  if (tour.itinerary.length > 0) present.add('itinerary');
  if (tour.faqs.length > 0) present.add('faqs');
  if (shownReviews.length > 0) present.add('reviews');
  const bookHref = `/book?tour=${encodeURIComponent(tour.slug)}`;
  const bookLabel = price !== undefined ? 'Request to book' : 'Request a quote';
  const priceLabel = tour.priceConfirmed ? 'Starts from' : 'Indicative price from';
  // No photo of its own: a photo of a park the tour visits (lib/standIns.ts). Gallery slots without a
  // photo take the next park photo not already on the page, with that photo's own alt text.
  const heroImage = withStandIns(tour.heroImage, tour);
  const shown = new Set([heroImage]);
  const gallery = tour.gallery.map((g) => {
    const src = withStandIns(g.src, tour, shown);
    shown.add(src);
    return src === g.src ? g : { src, alt: photoFor(src)?.credit?.alt ?? g.alt };
  });

  return (
    <>
      <Seo
        title={tour.title}
        description={tour.summary}
        image={tour.heroImage}
        jsonLd={[touristTripJsonLd(tour, `/safaris/${tour.slug}`), faqPageJsonLd(tour.faqs)]}
      />
      <PageHero eyebrow={`${categoryLabel[tour.category]} · ${styleLabel[tour.style]}`} title={tour.title} intro={tour.summary} image={heroImage} imageAlt={tour.title} tall>
        <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sand-100">
          <span className="inline-flex items-center gap-2">
            <Clock aria-hidden="true" size={18} className="text-sunset-300" /> {formatDays(tour.durationDays)}
          </span>
          {price !== undefined && (
            <span className="inline-flex items-center gap-2">
              {tour.priceConfirmed ? 'From' : 'Indicative from'} {formatUsd(price)} per person
            </span>
          )}
        </p>
      </PageHero>

      {/* Section anchor navigation (sticky below the fixed header) */}
      <nav aria-label="On this page" className="sticky top-16 z-20 border-b border-sand-200 bg-sand-50/95 backdrop-blur md:top-20" data-anchor-nav>
        <ul className="container-page flex gap-1 overflow-x-auto py-2 [scrollbar-width:none]">
          {SECTIONS.filter((s) => present.has(s.id)).map((s) => (
            <li key={s.id} className="shrink-0">
              <a href={`#${s.id}`} className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-acacia-900 hover:bg-sand-100">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-page grid gap-12 pt-10 pb-28 md:pt-14 lg:grid-cols-[1fr_22rem] lg:pb-20">
        <div className="min-w-0 space-y-16">
          <nav aria-label="Breadcrumb" className="text-sm text-ink-500">
            <ol className="flex flex-wrap gap-2">
              <li>
                <Link to="/" className="hover:text-earth-700">Home</Link> /
              </li>
              <li>
                <Link to="/safaris" className="hover:text-earth-700">Safaris</Link> /
              </li>
              <li aria-current="page" className="text-ink-700">{tour.title}</li>
            </ol>
          </nav>

          <section aria-labelledby="overview">
            <h2 id="overview" className="text-3xl md:text-4xl">Overview</h2>
            <Prose text={tour.description} className="mt-4" />
            {tour.highlights.length > 0 && (
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {tour.highlights.map((h) => (
                  <li key={h} className="flex gap-2">
                    <Check aria-hidden="true" className="mt-1 shrink-0 text-acacia-600" size={18} />
                    {h}
                  </li>
                ))}
              </ul>
            )}
            {tour.gallery.length > 0 && (
              <div className="mt-8">
                <h3 className="sr-only">Gallery</h3>
                <Gallery images={gallery} title={tour.title} />
              </div>
            )}
          </section>

          {tour.itinerary.length > 0 && (
            <section aria-labelledby="itinerary">
              <h2 id="itinerary" className="text-3xl md:text-4xl">Itinerary</h2>
              <div className="mt-6">
                <Itinerary days={tour.itinerary} />
              </div>
            </section>
          )}

          <section aria-labelledby="inclusions">
            <h2 id="inclusions" className="text-3xl md:text-4xl">Inclusions</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-sand-200 bg-white p-6">
                <h3 className="text-xl">What's included</h3>
                <ul className="mt-4 space-y-2">
                  {tour.inclusions.map((i) => (
                    <li key={i} className="flex gap-2">
                      <Check aria-hidden="true" className="mt-1 shrink-0 text-acacia-600" size={18} />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-sand-200 bg-white p-6">
                <h3 className="text-xl">Not included</h3>
                <ul className="mt-4 space-y-2">
                  {tour.exclusions.map((i) => (
                    <li key={i} className="flex gap-2">
                      <X aria-hidden="true" className="mt-1 shrink-0 text-earth-600" size={18} />
                      {i}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {price !== undefined && (
          <section aria-labelledby="price">
            <h2 id="price" className="text-3xl md:text-4xl">Price</h2>
            <div className="mt-6 rounded-2xl bg-sand-100 p-6 md:p-8">
              <p className="text-sm text-ink-700">{priceLabel}</p>
              <p className="font-serif text-4xl text-acacia-900">
                {formatUsd(price)} <span className="font-sans text-base text-ink-700">per person</span>
              </p>
              <p className="mt-3 max-w-2xl text-ink-700">
                {site.pricingNote} Your final price depends on dates, group size and accommodation; park fees are itemised in your quote.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink to={bookHref}>Request to book</ButtonLink>
                <ButtonLink to="/rate-guide" variant="ghost">
                  See the rate guide
                </ButtonLink>
              </div>
            </div>
          </section>
          )}

          {tour.faqs.length > 0 && (
            <section aria-labelledby="faqs">
              <h2 id="faqs" className="text-3xl md:text-4xl">FAQ</h2>
              <div className="mt-6">
                <Faqs items={tour.faqs} />
              </div>
            </section>
          )}

          {shownReviews.length > 0 && (
            <section aria-labelledby="reviews">
              <h2 id="reviews" className="text-3xl md:text-4xl">{forTour.length > 0 ? 'Reviews of this trip' : 'What travellers say'}</h2>
              <div className="mt-6">
                <Testimonials items={shownReviews} mobileRow />
              </div>
            </section>
          )}
        </div>

        <aside className="hidden lg:sticky lg:top-40 lg:block lg:self-start" aria-label="Booking summary">
          <BookingCard tour={tour} priceLabel={priceLabel} bookHref={bookHref} bookLabel={bookLabel} whatsapp={whatsapp} />
        </aside>
      </div>

      <RelatedTours tour={tour} />
      <MobileBookingBar tour={tour} priceLabel={priceLabel} bookHref={bookHref} bookLabel={bookLabel} />
    </>
  );
}

function BookingCard({
  tour,
  priceLabel,
  bookHref,
  bookLabel,
  whatsapp,
}: {
  tour: TourDetail;
  priceLabel: string;
  bookHref: string;
  bookLabel: string;
  whatsapp: string | null;
}) {
  return (
    <div className="rounded-3xl border border-sand-200 bg-white p-6 shadow-[0_24px_60px_-40px_rgb(31_26_20/0.5)]" data-booking-card>
      {tour.fromPriceUsd !== undefined ? (
        <>
          <p className="text-sm text-ink-500">{priceLabel}</p>
          <p className="font-serif text-4xl text-acacia-900">{formatUsd(tour.fromPriceUsd)}</p>
          <p className="text-sm text-ink-500">per person, in US dollars (USD)</p>
        </>
      ) : (
        <>
          <p className="text-sm text-ink-500">Tailor-made</p>
          <p className="font-serif text-2xl text-acacia-900">Request a quote</p>
          <p className="text-sm text-ink-500">Our team replies with a tailored quote for your dates.</p>
        </>
      )}
      <dl className="mt-5 space-y-3 border-t border-sand-200 pt-5 text-sm">
        <Fact label="Duration" value={formatDays(tour.durationDays)} />
        <Fact label="Style" value={styleLabel[tour.style]} />
        {tour.route && (
          <Fact label="Route" value={<Link to={`/kilimanjaro/routes/${tour.route.slug}`} className="text-earth-700 underline">{tour.route.name}</Link>} />
        )}
      </dl>
      <div className="mt-6 grid gap-3">
        <ButtonLink to={bookHref} className="w-full">
          {bookLabel}
        </ButtonLink>
        <ButtonLink to="/plan-my-safari" variant="ghost" className="w-full">
          Plan a custom trip
        </ButtonLink>
        {whatsapp && (
          <a
            href={whatsappHref(whatsapp, `Hello ${site.name}, I have a question about "${tour.title}".`)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full font-semibold text-[#1f7a46] hover:bg-[#1f7a46]/10"
          >
            <MessageCircle aria-hidden="true" size={18} /> Ask on WhatsApp<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
      {tour.parks.length > 0 && (
        <div className="mt-6 border-t border-sand-200 pt-5">
          <h2 className="font-sans text-sm font-semibold text-ink-700">Parks visited</h2>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {tour.parks.map((p) => (
              <li key={p.slug}>
                <Link to={`/parks/${p.slug}`} className="inline-block rounded-full bg-sand-100 px-3 py-1 text-acacia-900 hover:bg-sand-200">
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/**
 * Mobile bottom bar with the price and the main action. It leaves room on the right for the floating
 * WhatsApp button and hides while any form is on screen, so it never covers form fields.
 */
function MobileBookingBar({ tour, priceLabel, bookHref, bookLabel }: { tour: TourDetail; priceLabel: string; bookHref: string; bookLabel: string }) {
  const [formVisible, setFormVisible] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      setFormVisible(visible.size > 0);
    });
    const observe = () => document.querySelectorAll('form').forEach((f) => io.observe(f));
    observe();
    const mo = new MutationObserver(observe);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div
      data-booking-bar
      aria-hidden={formVisible || undefined}
      className={`no-print fixed inset-x-0 bottom-0 z-20 border-t border-sand-200 bg-sand-50/95 pr-24 pl-5 backdrop-blur transition-transform duration-200 lg:hidden ${
        formVisible ? 'pointer-events-none invisible translate-y-full' : ''
      }`}
    >
      <div className="flex h-[5.25rem] items-center justify-between gap-3">
        {tour.fromPriceUsd !== undefined ? (
          <p className="leading-tight">
            <span className="block text-xs text-ink-500">{priceLabel}</span>
            <span className="font-serif text-2xl text-acacia-900">{formatUsd(tour.fromPriceUsd)}</span>
            <span className="text-xs text-ink-500"> pp</span>
          </p>
        ) : (
          <p className="leading-tight">
            <span className="block text-xs text-ink-500">{formatDays(tour.durationDays)}</span>
            <span className="font-serif text-lg text-acacia-900">Tailor-made</span>
          </p>
        )}
        <ButtonLink to={bookHref} tabIndex={formVisible ? -1 : undefined}>
          {bookLabel}
        </ButtonLink>
      </div>
    </div>
  );
}

function RelatedTours({ tour }: { tour: TourDetail }) {
  const related = useTours({ category: tour.category, limit: 4 }).data?.data.filter((t) => t.slug !== tour.slug).slice(0, 3);
  if (!related || related.length === 0) return null;
  return (
    <section aria-labelledby="related-heading" className="bg-sand-100 py-14 md:py-20">
      <div className="container-page">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="related-heading" className="text-3xl md:text-4xl">You may also like</h2>
          <Link to={`/safaris?category=${tour.category}`} className="font-semibold text-earth-700 hover:underline">
            View all {categoryLabel[tour.category].toLowerCase()} trips
          </Link>
        </div>
        <ul aria-label="Related trips" className={`mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${SNAP_ROW}`}>
          {related.map((t) => (
            <li key={t.slug} className={SNAP_ITEM}>
              <TourCard tour={t} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-ink-500">{label}</dt>
      <dd className="text-right font-medium text-acacia-900">{value}</dd>
    </div>
  );
}
