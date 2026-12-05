import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { HeroPreload, Img } from '@/components/ui/Img';
import { QueryState, CardGridSkeleton } from '@/components/QueryState';
import { CardGrid, ParkCard, TourCard } from '@/components/cards';
import { Testimonials } from '@/components/Testimonials';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { primaryCta } from '@/config/navigation';
import { isLive } from '@/config/livePaths';
import { useParks, usePage, useTestimonials, useTours } from '@/hooks/queries';
import type { PageContent } from '@/lib/types';

export default function HomePage() {
  const page = usePage('home');
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <HomeHero content={content} />
          <FeaturedTours />

          <section aria-labelledby="destinations-heading" className="bg-acacia-900 text-sand-50">
            <div className="container-page py-16 md:py-24">
              <h2 id="destinations-heading" className="text-3xl !text-sand-50 md:text-5xl">
                Where would you like to go?
              </h2>
              <ul className="mt-10 grid gap-5 md:grid-cols-3">
                {content.sections
                  .filter((s) => isLive(`/${s.id}`))
                  .map((s) => (
                    <li key={s.id}>
                      <Link
                        to={`/${s.id}`}
                        className="group relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-2xl p-6 ring-sunset-400 focus-visible:ring-4 focus-visible:outline-none md:aspect-[3/4] lg:aspect-[4/5]"
                      >
                        <Img
                          src={`/images/pages/${s.id}.svg`}
                          alt=""
                          sizes="(min-width: 768px) 33vw, 100vw"
                          className="absolute inset-0 -z-10 h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-105"
                        />
                        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-acacia-900/95 via-acacia-900/45 to-acacia-900/5" />
                        <h3 className="flex items-center justify-between text-3xl !text-sand-50">
                          {s.heading}
                          <ArrowRight aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                        </h3>
                        <p className="mt-2 text-sand-100">{s.body}</p>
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

/**
 * Full-bleed photo hero. Two scrims (left-to-right and bottom-up) keep the headline, intro and trust
 * bar at WCAG AA contrast whatever the photo; the photo's subject shows through on the right.
 */
function HomeHero({ content }: { content: PageContent }) {
  return (
    <section aria-labelledby="home-title" className="relative isolate overflow-hidden bg-acacia-900 text-sand-50">
      <HeroPreload src={content.heroImage} />
      <Img src={content.heroImage} alt="" priority className="absolute inset-0 -z-10 h-full w-full object-[70%_50%]" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-acacia-900/90 via-acacia-900/55 to-acacia-900/10" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-acacia-900 via-acacia-900/30 to-transparent" />
      <div className="container-page flex min-h-[38rem] flex-col justify-center pt-16 pb-10 md:min-h-[44rem] lg:min-h-[calc(100svh-5rem)] lg:max-h-[56rem]">
        <div className="max-w-2xl">
          <p className="eyebrow mb-5 !text-sunset-300">{content.eyebrow}</p>
          <h1 id="home-title" className="text-5xl leading-[1.05] !text-sand-50 [text-shadow:0_2px_16px_rgb(0_0_0/0.35)] sm:text-6xl lg:text-7xl">
            {content.title}
          </h1>
          <p className="mt-6 max-w-xl text-lg text-sand-100 md:text-xl">{content.intro}</p>
          <div className="mt-9 flex flex-wrap gap-3 sm:gap-4">
            <ButtonLink to={primaryCta.to} size="lg">
              {primaryCta.label}
            </ButtonLink>
            <ButtonLink to="/safaris" size="lg" variant="light">
              Browse safaris
            </ButtonLink>
          </div>
        </div>
      </div>
      {/* Trust bar: confirmed brand facts, overlaid on the photo. */}
      <div className="border-t border-sand-50/15 bg-acacia-900/80 backdrop-blur-sm">
        <h2 className="sr-only">Why travel with us</h2>
        <ul className="container-page grid grid-cols-2 gap-x-6 gap-y-3 py-5 text-sm md:py-6 lg:grid-cols-4 lg:text-base">
          {content.features.map((f) => (
            <li key={f.title} className="flex items-start gap-2">
              <Check aria-hidden="true" size={18} className="mt-0.5 shrink-0 text-sunset-300" />
              <span>
                <span className="font-semibold text-sand-50">{f.title}</span>
                <span className="hidden text-sand-200 xl:inline"> · {f.body.split('.')[0]}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}