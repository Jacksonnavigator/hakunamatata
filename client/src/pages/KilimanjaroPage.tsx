import { Link } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton, ErrorMessage } from '@/components/QueryState';
import { CardGrid, RouteCard } from '@/components/cards';
import { TourList } from '@/components/TourList';
import { usePage, useRoutes, useTours } from '@/hooks/queries';
import { formatDays } from '@/lib/format';
import type { RouteSummary } from '@/lib/types';

export default function KilimanjaroPage() {
  const page = usePage('kilimanjaro');
  const routes = useRoutes();
  const tours = useTours({ category: 'KILIMANJARO' });

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => {
        const scenery = new Map(content.sections.map((s) => [s.id, s.body]));
        return (
          <>
            <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
            <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} tall />

            <div className="container-page space-y-16 py-14 md:space-y-24 md:py-20">
              {content.features.length > 0 && (
                <ul className="grid gap-6 md:grid-cols-2">
                  {content.features.map((f) => (
                    <li key={f.title} className="rounded-3xl bg-sand-100 p-7 md:p-8">
                      <h2 className="text-2xl md:text-3xl">{f.title}</h2>
                      <p className="mt-3 text-lg text-ink-700">{f.body}</p>
                    </li>
                  ))}
                </ul>
              )}

              <section aria-labelledby="routes-heading">
                <div className="max-w-2xl">
                  <p className="eyebrow">Routes</p>
                  <h2 id="routes-heading" className="mt-2 text-3xl md:text-5xl">Choose your route</h2>
                </div>
                <div className="mt-10">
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

              {routes.data && <CompareRoutes routes={routes.data.data} scenery={scenery} />}

              {tours.data && <TourList id="kili-tours" title="Kilimanjaro climbs" tours={tours.data.data} />}
            </div>
          </>
        );
      }}
    </QueryState>
  );
}

/** Route comparison. On small screens the table scrolls sideways inside its own container. */
function CompareRoutes({ routes, scenery }: { routes: RouteSummary[]; scenery: Map<string, string> }) {
  // Unconfirmed rates arrive as null in production (sample content off): the column is then hidden entirely.
  const showRates = routes.some((r) => r.successRate !== null);
  const unconfirmed = routes.some((r) => r.successRate !== null && !r.successRateConfirmed);
  return (
    <section aria-labelledby="compare-heading">
      <h2 id="compare-heading" className="text-3xl md:text-4xl">
        Compare routes
      </h2>
      {unconfirmed && <p className="mt-3 text-ink-700">Success rates marked as samples are placeholders until our own figures are confirmed.</p>}
      <div className="mt-8 overflow-x-auto rounded-2xl border border-sand-200 bg-white" tabIndex={0} role="region" aria-labelledby="compare-heading" data-compare-routes>
        <table className={`w-full ${showRates ? 'min-w-[44rem]' : 'min-w-[36rem]'} text-left text-sm`}>
          <thead className="bg-sand-100 text-xs tracking-wide text-ink-700 uppercase">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">Route</th>
              <th scope="col" className="px-5 py-4 font-semibold">Days</th>
              <th scope="col" className="px-5 py-4 font-semibold">Difficulty</th>
              {showRates && <th scope="col" className="px-5 py-4 font-semibold">Success rate</th>}
              <th scope="col" className="px-5 py-4 font-semibold">Scenery</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-sand-200">
            {routes.map((r) => (
              <tr key={r.slug}>
                <th scope="row" className="px-5 py-4 font-semibold">
                  <Link to={`/kilimanjaro/routes/${r.slug}`} className="text-acacia-900 underline-offset-2 hover:underline">
                    {r.name}
                  </Link>
                </th>
                <td className="px-5 py-4 whitespace-nowrap">{r.minDays === r.maxDays ? formatDays(r.minDays) : `${r.minDays} to ${r.maxDays} days`}</td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className="sr-only">{r.difficulty} out of 5</span>
                  <span aria-hidden="true" className="inline-flex gap-1">
                    {Array.from({ length: 5 }, (_, i) => (
                      <span key={i} className={`h-2 w-4 rounded-full ${i < r.difficulty ? 'bg-earth-600' : 'bg-sand-200'}`} />
                    ))}
                  </span>
                </td>
                {showRates && (
                  <td className="px-5 py-4 whitespace-nowrap">
                    {r.successRate === null ? (
                      '—'
                    ) : (
                      <>
                        {r.successRate}%
                        {!r.successRateConfirmed && (
                          <span className="ml-2 rounded bg-sunset-300/40 px-1.5 py-0.5 text-xs font-semibold text-ink-900" data-placeholder>
                            Sample: TODO confirm
                          </span>
                        )}
                      </>
                    )}
                  </td>
                )}
                <td className="px-5 py-4 text-ink-700">{scenery.get(r.slug) ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
