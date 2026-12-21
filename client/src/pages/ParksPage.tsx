import { Link, useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton, ErrorMessage } from '@/components/QueryState';
import { CardGrid, ParkCard } from '@/components/cards';
import { useParks, usePage } from '@/hooks/queries';
import { publicStatic } from '@/config/site';

/**
 * Parks hub: circuit tabs (from the page sections, which are keyed by circuit, so new seeded circuits
 * appear automatically). The active circuit is kept in ?circuit= so it can be shared.
 */
export default function ParksPage() {
  const page = usePage('parks');
  const parks = useParks();
  const [params] = useSearchParams();
  const [staticCircuit, setStaticCircuit] = useState<string | null>(null);

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => {
        const circuits = content.sections
          .map((s) => ({ ...s, parks: parks.data?.data.filter((p) => p.circuit === s.id) ?? [] }))
          .filter((s) => !parks.data || s.parks.length > 0);
        const wanted = (publicStatic ? staticCircuit : params.get('circuit'))?.toUpperCase();
        const active = circuits.find((c) => c.id === wanted) ?? circuits[0];
        // Real links (crawlable, shareable); the first circuit is the default with no parameter.
        const hrefFor = (id: string) => (id === circuits[0]?.id ? '/parks' : `/parks?circuit=${id.toLowerCase()}`);

        return (
          <>
            <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
            <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
            <div className="container-page py-14 md:py-20">
              <nav aria-label="Circuits" className="flex flex-wrap gap-2" data-circuit-tabs>
                {circuits.map((c) => (
                  publicStatic ? (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setStaticCircuit(c.id)}
                      aria-pressed={active?.id === c.id}
                      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                        active?.id === c.id ? 'bg-sunset-400 text-ink-900' : 'bg-white text-acacia-900 ring-1 ring-sand-300 hover:bg-sand-100'
                      }`}
                    >
                      {c.heading}
                      {parks.data && <span className="ml-1.5 opacity-70">{c.parks.length}</span>}
                    </button>
                  ) : (
                    <Link
                      key={c.id}
                      to={hrefFor(c.id)}
                      replace
                      preventScrollReset
                      aria-current={active?.id === c.id ? 'page' : undefined}
                      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                        active?.id === c.id ? 'bg-sunset-400 text-ink-900' : 'bg-white text-acacia-900 ring-1 ring-sand-300 hover:bg-sand-100'
                      }`}
                    >
                      {c.heading}
                      {parks.data && <span className="ml-1.5 opacity-70">{c.parks.length}</span>}
                    </Link>
                  )
                ))}
              </nav>

              {parks.error ? (
                <div className="mt-10">
                  <ErrorMessage />
                </div>
              ) : !parks.data || !active ? (
                <div className="mt-10">
                  <CardGridSkeleton count={6} />
                </div>
              ) : (
                <section aria-labelledby="circuit-heading" className="mt-10" aria-live="polite">
                  <h2 id="circuit-heading" className="text-3xl md:text-4xl">
                    {active.heading} <span className="text-ink-500">({active.parks.length})</span>
                  </h2>
                  <p className="mt-3 max-w-2xl text-lg text-ink-700">{active.body}</p>
                  <div className="mt-8">
                    <CardGrid>
                      {active.parks.map((p) => (
                        <li key={p.slug}>
                          <ParkCard park={p} />
                        </li>
                      ))}
                    </CardGrid>
                  </div>
                </section>
              )}
            </div>
          </>
        );
      }}
    </QueryState>
  );
}
