import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton, ErrorMessage } from '@/components/QueryState';
import { CardGrid, ParkCard } from '@/components/cards';
import { useHashScroll } from '@/hooks/useHashScroll';
import { useParks, usePage } from '@/hooks/queries';

export default function ParksPage() {
  const page = usePage('parks');
  const parks = useParks();
  useHashScroll(Boolean(page.data && parks.data));

  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          <div className="container-page space-y-16 py-12 md:py-16">
            {parks.error ? (
              <ErrorMessage />
            ) : !parks.data ? (
              <CardGridSkeleton count={6} />
            ) : (
              // Page sections are keyed by circuit; empty circuits are skipped.
              content.sections.map((section) => {
                const inCircuit = parks.data.data.filter((p) => p.circuit === section.id);
                if (inCircuit.length === 0) return null;
                return (
                  <section key={section.id} id={section.id.toLowerCase()} aria-labelledby={`h-${section.id}`} className="scroll-mt-24">
                    <h2 id={`h-${section.id}`} className="text-3xl md:text-4xl">
                      {section.heading} <span className="text-ink-500">({inCircuit.length})</span>
                    </h2>
                    <p className="mt-3 max-w-2xl text-ink-700">{section.body}</p>
                    <div className="mt-8">
                      <CardGrid>
                        {inCircuit.map((p) => (
                          <li key={p.slug}>
                            <ParkCard park={p} />
                          </li>
                        ))}
                      </CardGrid>
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </>
      )}
    </QueryState>
  );
}
