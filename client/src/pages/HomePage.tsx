import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton } from '@/components/QueryState';
import { CardGrid, ParkCard, TourCard } from '@/components/cards';
import { Testimonials } from '@/components/Testimonials';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { primaryCta } from '@/config/navigation';
import { isLive } from '@/config/livePaths';
import { useParks, usePage, useTestimonials, useTours } from '@/hooks/queries';

export default function HomePage() {
  const page = usePage('home');
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage}>
            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
              <ButtonLink to={primaryCta.to} size="lg">
                {primaryCta.label}
              </ButtonLink>
              <ButtonLink to="/kilimanjaro" size="lg" variant="light">
                Climb Kilimanjaro
              </ButtonLink>
            </div>
          </PageHero>

          <section aria-labelledby="why-heading" className="border-b border-sand-200 bg-sand-100">
            <div className="container-page py-14 md:py-20">
              <h2 id="why-heading" className="sr-only">
                Why travel with us
              </h2>
              <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {content.features.map((f) => (
                  <li key={f.title}>
                    <h3 className="text-xl">{f.title}</h3>
                    <p className="mt-2 text-ink-700">{f.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <FeaturedTours />

          <section aria-labelledby="destinations-heading" className="bg-acacia-900 text-sand-50">
            <div className="container-page py-16 md:py-24">
              <h2 id="destinations-heading" className="text-3xl !text-sand-50 md:text-5xl">
                Where would you like to go?
              </h2>
              <ul className="mt-10 grid gap-6 md:grid-cols-3">
                {content.sections
                  .filter((s) => isLive(`/${s.id}`))
                  .map((s) => (
                    <li key={s.id}>
                      <Link
                        to={`/${s.id}`}
                        className="group block h-full rounded-2xl border border-sand-50/15 p-6 transition-colors hover:bg-sand-50/5"
                      >
                        <h3 className="flex items-center justify-between text-2xl !text-sand-50">
                          {s.heading}
                          <ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                        </h3>
                        <p className="mt-3 text-sand-200">{s.body}</p>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </section>

          <ParksTeaser />
          <Reviews />
        </>
      )}
    </QueryState>
  );
}

function FeaturedTours() {
  const tours = useTours({ featured: 'true', limit: 6 });
  return (
    <section aria-labelledby="featured-heading" className="container-page py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading id="featured-heading" eyebrow="Featured trips" title="Popular safaris & climbs" />
        <Link to="/safaris" className="inline-flex items-center gap-1 font-medium text-earth-700 hover:underline">
          All safaris <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <div className="mt-10">
        {tours.data ? (
          <CardGrid>
            {tours.data.data.map((t) => (
              <li key={t.slug}>
                <TourCard tour={t} />
              </li>
            ))}
          </CardGrid>
        ) : (
          <CardGridSkeleton count={6} />
        )}
      </div>
    </section>
  );
}

function ParksTeaser() {
  const parks = useParks();
  const northern = parks.data?.data.filter((p) => p.circuit === 'NORTHERN').slice(0, 3);
  return (
    <section aria-labelledby="parks-heading" className="container-page py-16 md:py-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          id="parks-heading"
          eyebrow="Parks & reserves"
          title={`${parks.data ? parks.data.meta.count : 'All'} parks to explore`}
        />
        <Link to="/parks" className="inline-flex items-center gap-1 font-medium text-earth-700 hover:underline">
          All parks <ArrowRight aria-hidden="true" size={18} />
        </Link>
      </div>
      <div className="mt-10">
        {northern ? (
          <CardGrid>
            {northern.map((p) => (
              <li key={p.slug}>
                <ParkCard park={p} />
              </li>
            ))}
          </CardGrid>
        ) : (
          <CardGridSkeleton />
        )}
      </div>
    </section>
  );
}

function Reviews() {
  const reviews = useTestimonials(3);
  if (!reviews.data || reviews.data.data.length === 0) return null;
  return (
    <section aria-labelledby="reviews-heading" className="bg-sand-100">
      <div className="container-page py-16 md:py-24">
        <SectionHeading id="reviews-heading" eyebrow="Reviews" title="What travellers say" />
        <div className="mt-10">
          <Testimonials items={reviews.data.data} />
        </div>
      </div>
    </section>
  );
}
