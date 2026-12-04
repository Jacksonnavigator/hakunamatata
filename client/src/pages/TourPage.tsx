import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { Prose } from '@/components/Prose';
import { Faqs, Itinerary } from '@/components/Itinerary';
import { Img } from '@/components/ui/Img';
import { ButtonLink } from '@/components/ui/Button';
import { useTour } from '@/hooks/queries';
import { categoryLabel, formatDays, formatUsd, styleLabel } from '@/lib/format';
import type { TourDetail } from '@/lib/types';

export default function TourPage() {
  const { slug = '' } = useParams();
  const tour = useTour(slug);
  return (
    <QueryState {...tour} data={tour.data?.data}>
      {(t) => <TourView tour={t} />}
    </QueryState>
  );
}

function TourView({ tour }: { tour: TourDetail }) {
  return (
    <>
      <Seo title={tour.title} description={tour.summary} image={tour.heroImage} />
      <PageHero eyebrow={`${categoryLabel[tour.category]} · ${styleLabel[tour.style]}`} title={tour.title} intro={tour.summary} image={tour.heroImage} />

      <div className="container-page grid gap-12 py-12 md:py-16 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-14">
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
            <h2 id="overview" className="text-3xl">Overview</h2>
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
          </section>

          {tour.itinerary.length > 0 && (
            <section aria-labelledby="itinerary">
              <h2 id="itinerary" className="text-3xl">Day by day</h2>
              <div className="mt-6">
                <Itinerary days={tour.itinerary} />
              </div>
            </section>
          )}

          <section aria-labelledby="included" className="grid gap-8 md:grid-cols-2">
            <div>
              <h2 id="included" className="text-2xl">What's included</h2>
              <ul className="mt-4 space-y-2">
                {tour.inclusions.map((i) => (
                  <li key={i} className="flex gap-2">
                    <Check aria-hidden="true" className="mt-1 shrink-0 text-acacia-600" size={18} />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="text-2xl">Not included</h2>
              <ul className="mt-4 space-y-2">
                {tour.exclusions.map((i) => (
                  <li key={i} className="flex gap-2">
                    <X aria-hidden="true" className="mt-1 shrink-0 text-earth-600" size={18} />
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {tour.gallery.length > 0 && (
            <section aria-labelledby="gallery">
              <h2 id="gallery" className="text-3xl">Gallery</h2>
              <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
                {tour.gallery.map((g) => (
                  <li key={g.src}>
                    <Img src={g.src} alt={g.alt} className="aspect-[4/3] w-full rounded-xl" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {tour.faqs.length > 0 && (
            <section aria-labelledby="faqs">
              <h2 id="faqs" className="text-3xl">Questions</h2>
              <div className="mt-6">
                <Faqs items={tour.faqs} />
              </div>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-sand-200 bg-white p-6">
            <p className="text-sm text-ink-500">{tour.priceConfirmed ? 'From' : 'Indicative price from'}</p>
            <p className="font-serif text-4xl text-acacia-900">{formatUsd(tour.fromPriceUsd)}</p>
            <p className="text-sm text-ink-500">per person, in US dollars (USD)</p>
            <div className="mt-6 grid gap-3">
              <ButtonLink to={`/book?tour=${encodeURIComponent(tour.slug)}`} className="w-full">
                Request to book
              </ButtonLink>
              <ButtonLink to="/plan-my-safari" variant="ghost" className="w-full">
                Plan a custom trip
              </ButtonLink>
            </div>
            <dl className="mt-6 space-y-3 border-t border-sand-200 pt-6 text-sm">
              <Fact label="Duration" value={formatDays(tour.durationDays)} />
              <Fact label="Style" value={styleLabel[tour.style]} />
              {tour.route && (
                <Fact label="Route" value={<Link to={`/kilimanjaro/routes/${tour.route.slug}`} className="text-earth-700 underline">{tour.route.name}</Link>} />
              )}
            </dl>
            {tour.parks.length > 0 && (
              <div className="mt-6 border-t border-sand-200 pt-6">
                <h2 className="text-lg">Parks visited</h2>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {tour.parks.map((p) => (
                    <li key={p.slug}>
                      <Link to={`/parks/${p.slug}`} className="text-earth-700 underline-offset-2 hover:underline">
                        {p.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>
    </>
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
