// About, Why Us, FAQ and Travel Info: copy from GET /api/pages/:slug.
import { ExternalLink } from 'lucide-react';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { Prose } from '@/components/Prose';
import { Accordion } from '@/components/Accordion';
import { usePage } from '@/hooks/queries';
import { useHashScroll } from '@/hooks/useHashScroll';
import type { PageContent } from '@/lib/types';
import { faqPageJsonLd, type JsonLdObject } from '@/lib/jsonLd';

function Shell({ slug, children, jsonLd }: { slug: string; children: (c: PageContent) => React.ReactNode; jsonLd?: (c: PageContent) => JsonLdObject | null }) {
  const page = usePage(slug);
  useHashScroll(Boolean(page.data));
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} breadcrumb={content.title} jsonLd={[jsonLd?.(content) ?? null]} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          <div className="container-page space-y-16 py-14 md:space-y-20 md:py-20">{children(content)}</div>
        </>
      )}
    </QueryState>
  );
}

function Features({ items }: { items: PageContent['features'] }) {
  if (items.length === 0) return null;
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((f) => (
        <li key={f.title} className="rounded-3xl border border-sand-200 bg-white p-7">
          <h2 className="text-2xl">{f.title}</h2>
          <p className="mt-2 text-ink-700">{f.body}</p>
        </li>
      ))}
    </ul>
  );
}

function Sections({ sections }: { sections: PageContent['sections'] }) {
  return (
    <div className="max-w-3xl space-y-12">
      {sections.map((s) => (
        <section key={s.id} id={s.id} aria-labelledby={`h-${s.id}`} className="scroll-mt-24">
          <h2 id={`h-${s.id}`} className="text-3xl md:text-4xl">
            {s.heading}
          </h2>
          <Prose text={s.body} className="mt-4" />
        </section>
      ))}
    </div>
  );
}

export function AboutPage() {
  return (
    <Shell slug="about">
      {(c) => (
        <>
          <Sections sections={c.sections} />
          <section aria-labelledby="why-heading">
            <h2 id="why-heading" className="mb-8 text-3xl md:text-4xl">
              What makes us different
            </h2>
            <Features items={c.features} />
          </section>
          {c.team && c.team.length > 0 && (
            <section id="team" aria-labelledby="team-heading" className="scroll-mt-24">
              <h2 id="team-heading" className="text-3xl md:text-4xl">
                Our team
              </h2>
              {c.team.some((m) => m.isPlaceholder) && (
                <p className="mt-3 inline-block rounded-full bg-sand-100 px-3 py-1 text-sm font-semibold text-earth-700" data-placeholder>
                  Placeholder profiles: team details to be supplied
                </p>
              )}
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {c.team.map((m, i) => (
                  <li key={i} className="rounded-3xl border border-dashed border-sand-300 bg-white p-7">
                    <div aria-hidden="true" className="mb-4 aspect-square w-24 rounded-full bg-sand-200" />
                    <h3 className="text-xl">{m.name}</h3>
                    <p className="text-sm font-medium text-earth-700">{m.role}</p>
                    <p className="mt-3 text-ink-700">{m.bio}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </Shell>
  );
}

export function WhyUsPage() {
  return (
    <Shell slug="why-us">
      {(c) => (
        <>
          <Features items={c.features} />
          <Sections sections={c.sections} />
        </>
      )}
    </Shell>
  );
}

export function FaqPage() {
  return (
    <Shell slug="faq" jsonLd={(c) => faqPageJsonLd((c.faqGroups ?? []).flatMap((g) => g.items))}>
      {(c) => (
        <div className="grid gap-10 lg:grid-cols-[14rem_1fr]">
          <nav aria-label="FAQ topics" className="lg:sticky lg:top-28 lg:self-start">
            <p className="mb-3 text-xs font-semibold tracking-[0.18em] text-earth-700 uppercase">Topics</p>
            <ul className="flex flex-wrap gap-2 lg:flex-col">
              {c.faqGroups?.map((g) => (
                <li key={g.id}>
                  <a href={`#${g.id}`} className="text-earth-700 underline">
                    {g.topic}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="space-y-12">
            {c.faqGroups?.map((g) => (
              <section key={g.id} id={g.id} aria-labelledby={`h-${g.id}`} className="scroll-mt-24">
                <h2 id={`h-${g.id}`} className="mb-5 text-3xl md:text-4xl">
                  {g.topic}
                </h2>
                <Accordion id={`faq-${g.id}`} items={g.items} />
              </section>
            ))}
          </div>
        </div>
      )}
    </Shell>
  );
}

export function TravelInfoPage() {
  return (
    <Shell slug="travel-info">
      {(c) => (
        <div className="grid gap-12 lg:grid-cols-[1fr_20rem]">
          <div>
            <p role="note" className="mb-10 rounded-xl border border-sunset-400/60 bg-sunset-300/20 p-4 text-ink-900">
              <strong>Visa and health rules change.</strong> The information here is general guidance only. Always check the official sources before you
              travel.
            </p>
            <Sections sections={c.sections} />
          </div>
          {c.links && c.links.length > 0 && (
            <aside aria-labelledby="sources-heading" className="lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-2xl border border-sand-200 bg-white p-6">
                <h2 id="sources-heading" className="text-xl">
                  Official sources
                </h2>
                <ul className="mt-4 space-y-4">
                  {c.links.map((l) => (
                    <li key={l.url}>
                      <a href={l.url} target="_blank" rel="noopener noreferrer" className="inline-flex gap-1 font-medium text-earth-700 underline">
                        {l.label}
                        <ExternalLink aria-hidden="true" size={14} className="mt-1 shrink-0" />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                      {l.note && <p className="text-sm text-ink-500">{l.note}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      )}
    </Shell>
  );
}
