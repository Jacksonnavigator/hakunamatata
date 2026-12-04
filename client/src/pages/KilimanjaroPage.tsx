import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton, ErrorMessage } from '@/components/QueryState';
import { CardGrid, RouteCard } from '@/components/cards';
import { TourList } from '@/components/TourList';
import { usePage, useRoutes, useTours } from '@/hooks/queries';

export default function KilimanjaroPage() {
  const page = usePage('kilimanjaro');
  const routes = useRoutes();
  const tours = useTours({ category: 'KILIMANJARO' });

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />

          <div className="container-page space-y-16 py-12 md:py-16">
            {content.features.length > 0 && (
              <ul className="grid gap-8 md:grid-cols-2">
                {content.features.map((f) => (
                  <li key={f.title} className="rounded-2xl bg-sand-100 p-6">
                    <h2 className="text-2xl">{f.title}</h2>
                    <p className="mt-2 text-ink-700">{f.body}</p>
                  </li>
                ))}
              </ul>
            )}

            <section aria-labelledby="routes-heading">
              <h2 id="routes-heading" className="text-3xl md:text-4xl">Choose your route</h2>
              <div className="mt-8">
                {routes.error ? (
                  <ErrorMessage />
                ) : !routes.data ? (
                  <CardGridSkeleton count={5} />
                ) : (
                  <CardGrid>
                    {routes.data.data.map((r) => (
                      <li key={r.slug}>
                        <RouteCard route={r} />
                      </li>
                    ))}
                  </CardGrid>
                )}
              </div>
            </section>

            {tours.data && <TourList id="kili-tours" title="Kilimanjaro climbs" tours={tours.data.data} />}
          </div>
        </>
      )}
    </QueryState>
  );
}
