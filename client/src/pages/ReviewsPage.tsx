import { Helmet } from 'react-helmet-async';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { Testimonials } from '@/components/Testimonials';
import { usePage, useTestimonials } from '@/hooks/queries';
import { site } from '@/config/site';
import type { Testimonial } from '@/lib/types';

/** JSON for a <script> tag: "<" escaped so text can never close the script element. */
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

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
              {reviews.isPending && <p className="text-ink-500">Loading reviews…</p>}
              {reviews.isError && <p role="alert">We could not load reviews. Please try again.</p>}
              {reviews.data && items.length === 0 && <p className="text-ink-700">Reviews from our guests will appear here soon.</p>}
              {items.length > 0 && <Testimonials items={items} />}
            </div>
          </>
        );
      }}
    </QueryState>
  );
}
