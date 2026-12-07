import { Helmet } from 'react-helmet-async';
import { Seo } from '@/components/Seo';
import { ButtonLink } from '@/components/ui/Button';
import { PageHero } from '@/components/PageHero';
import { CardGridSkeleton, QueryState } from '@/components/QueryState';
import { Testimonials } from '@/components/Testimonials';
import { usePage, useTestimonials } from '@/hooks/queries';
import { site } from '@/config/site';
import { organizationId, safeJson } from '@/lib/jsonLd';
import type { Testimonial } from '@/lib/types';

/**
 * Review structured data, built ONLY from reviews marked verified in the database. Placeholder
 * (sample) reviews never produce structured data, even if they were somehow marked verified.
 */
export function reviewJsonLd(items: Testimonial[]) {
  const verified = items.filter((t) => t.verified && !t.isPlaceholder);
  if (verified.length === 0) return null;
  const avg = verified.reduce((s, t) => s + t.rating, 0) / verified.length;
  return {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    '@id': organizationId(),
    name: site.name,
    url: site.url,
    aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: verified.length, bestRating: 5, worstRating: 1 },
    review: verified.map((t) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: t.name },
      reviewBody: t.quote,
      reviewRating: { '@type': 'Rating', ratingValue: t.rating, bestRating: 5, worstRating: 1 },
      ...(t.travelDate ? { datePublished: t.travelDate.slice(0, 10) } : {}),
    })),
  };
}

export default function ReviewsPage() {
  const page = usePage('reviews');
  const reviews = useTestimonials(50);

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => {
        const items = reviews.data?.data ?? [];
        const jsonLd = reviewJsonLd(items);
        const samples = items.some((t) => t.isPlaceholder);
        return (
          <>
            <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
            {jsonLd && (
              <Helmet>
                <script type="application/ld+json">{safeJson(jsonLd)}</script>
              </Helmet>
            )}
            <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
            <div className="container-page space-y-8 py-12 md:py-16">
              {samples && (
                <p role="note" className="rounded-xl border border-sunset-400/60 bg-sunset-300/20 p-4 font-semibold text-ink-900" data-sample-reviews>
                  Sample reviews, to be replaced with real guest reviews before launch.
                </p>
              )}
              {reviews.isPending && <CardGridSkeleton count={3} />}
              {reviews.isError && <p role="alert">We could not load reviews. Please try again.</p>}
              {reviews.data && items.length === 0 && (
                // No reviews yet: no reviews section, just a way on.
                <ButtonLink to="/plan-my-safari">Plan my trip</ButtonLink>
              )}
              {items.length > 0 && <Testimonials items={items} />}
            </div>
          </>
        );
      }}
    </QueryState>
  );
}
