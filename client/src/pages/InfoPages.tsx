// About, Why Us, FAQ and Travel Info: copy from GET /api/pages/:slug.
import { ChevronDown, ExternalLink } from 'lucide-react';
import { parseRichText } from '@shared/richText';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { CardGridSkeleton, QueryState } from '@/components/QueryState';
import { Prose } from '@/components/Prose';
import { Accordion } from '@/components/Accordion';
import { RichText } from '@/components/RichText';
import { CardGrid, ParkCard, TourCard } from '@/components/cards';
import { ButtonLink } from '@/components/ui/Button';
import { usePage, useParks, useTours } from '@/hooks/queries';
import { useHashScroll } from '@/hooks/useHashScroll';
import type { Circuit, PageContent } from '@/lib/types';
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
          {c.body ? (
            <ClientText body={c.body} />
          ) : (
            <>
              <Sections sections={c.sections} />
              <section aria-labelledby="why-heading">
                <h2 id="why-heading" className="mb-8 text-3xl md:text-4xl">
                  What makes us different
                </h2>
                <Features items={c.features} />
              </section>
            </>
          )}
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

/**
 * The client's own text, word for word. Long texts read as a short page: the intro stays open, each
 * "## " section is a collapsible block (closed by default, text still in the HTML), and an "On this
 * page" box beside it jumps to a section and opens it. Texts without sections render as before.
 */
function ClientText({ body }: { body: string }) {
  const blocks = parseRichText(body);
  const first = blocks.findIndex((b) => b.type === 'h2');
  if (first === -1) return <RichText body={body} className="max-w-3xl" />;
  const intro = blocks.slice(0, first);
  const sections: { id: string; title: string; blocks: RichBlock[] }[] = [];
  for (const b of blocks.slice(first)) {
    if (b.type === 'h2') sections.push({ id: b.id ?? '', title: b.text, blocks: [] });
    else sections[sections.length - 1]!.blocks.push(b);
  }
  const openSection = (id: string) => {
    const el = document.getElementById(`section-${id}`);
    if (el instanceof HTMLDetailsElement) el.open = true;
  };
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
      <div className="min-w-0 space-y-6">
        {intro.length > 0 && <Blocks blocks={intro} />}
        <div className="divide-y divide-sand-200 rounded-3xl border border-sand-200 bg-white">
          {sections.map((s) => (
            <details key={s.id} id={`section-${s.id}`} className="group px-5 md:px-7">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 [&::-webkit-details-marker]:hidden">
                <h2 id={s.id} className="scroll-mt-28 text-xl text-ink-900 md:text-2xl">
                  {s.title}
                </h2>
                <ChevronDown aria-hidden="true" size={22} className="shrink-0 text-earth-700 transition-transform group-open:rotate-180" />
              </summary>
              <div className="pb-6">
                <Blocks blocks={s.blocks} />
              </div>
            </details>
          ))}
        </div>
      </div>
      <aside aria-labelledby="on-this-page" className="rounded-3xl bg-sand-100 p-6 lg:sticky lg:top-28">
        <p id="on-this-page" className="text-xs font-semibold tracking-[0.16em] text-earth-700 uppercase">
          On this page
        </p>
        <ul className="mt-3 space-y-2 text-sm">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#section-${s.id}`} onClick={() => openSection(s.id)} className="text-ink-800 hover:text-earth-700 hover:underline">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-6">
          <ButtonLink to="/plan-my-safari">Plan my trip</ButtonLink>
        </div>
      </aside>
    </div>
  );
}

type RichBlock = ReturnType<typeof parseRichText>[number];

/** Paragraphs, lists and sub-headings of the client's text (same styles as RichText). */
function Blocks({ blocks }: { blocks: RichBlock[] }) {
  return (
    <div className="space-y-4 text-lg text-ink-700">
      {blocks.map((b, i) =>
        b.type === 'h3' ? (
          <h3 key={i} id={b.id} className="pt-2 text-xl text-ink-900">
            {b.text}
          </h3>
        ) : b.type === 'ul' ? (
          <ul key={i} className="list-disc space-y-2 pl-6">
            {b.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        ) : b.type === 'h2' ? null : (
          <p key={i}>{b.text}</p>
        ),
      )}
    </div>
  );
}

/**
 * Labelled photo placeholders where only the client's own (consented) photos may go, e.g. the
 * Hadzabe and Datoga communities. Never filled with stock or other people's photos.
 */
function PhotoSlots({ slots }: { slots: string[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2" data-photo-slots>
      {slots.map((s) => (
        <li key={s}>
          <figure className="overflow-hidden rounded-3xl border border-dashed border-sand-300 bg-white">
            <img src="/images/pages/needs-client-photo.svg" alt="" width={1600} height={900} className="aspect-[16/9] w-full" />
            <figcaption className="p-4 text-sm text-ink-700" data-placeholder>
              <strong>Needs client photo:</strong> {s}
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}

/** Closing call to action for planning pages (no prices: it asks for a quote). */
function QuoteCta() {
  return (
    <section aria-labelledby="quote-cta" className="rounded-3xl bg-acacia-900 p-8 text-sand-50 md:p-12">
      <h2 id="quote-cta" className="text-3xl text-sand-50 md:text-4xl">
        Plan your trip with us
      </h2>
      <p className="mt-3 max-w-2xl text-sand-200">Tell us your dates and interests and our team will send a tailored quote.</p>
      <div className="mt-6">
        <ButtonLink to="/plan-my-safari">Plan my trip</ButtonLink>
      </div>
    </section>
  );
}

/**
 * Pages from the client feedback pass: Our Guides, Our Safari Vehicles, Tailor-made, and the
 * placeholder pages whose text arrives from the client (Our Story, Responsible Tourism, Camping
 * Safaris, Cultural Experiences).
 */
export function ContentPage({ slug, cta = false }: { slug: string; cta?: boolean }) {
  return (
    <Shell slug={slug}>
      {(c) => (
        <>
          <Features items={c.features} />
          {c.body ? <ClientText body={c.body} /> : <Sections sections={c.sections} />}
          {c.photoSlots && c.photoSlots.length > 0 && <PhotoSlots slots={c.photoSlots} />}
          {cta && <QuoteCta />}
        </>
      )}
    </Shell>
  );
}

/** Northern and Southern Circuit hubs: intro, the circuit's parks, and tours that visit them. */
export function CircuitPage({ slug, circuit }: { slug: string; circuit: Circuit }) {
  const parks = useParks();
  const tours = useTours({});
  const inCircuit = parks.data?.data.filter((p) => p.circuit === circuit) ?? [];
  const slugs = new Set(inCircuit.map((p) => p.slug));
  const circuitTours = tours.data?.data.filter((t) => t.parks.some((p) => slugs.has(p.slug))) ?? [];
  return (
    <Shell slug={slug}>
      {(c) => (
        <>
          <Sections sections={c.sections} />
          <section aria-labelledby="circuit-parks">
            <h2 id="circuit-parks" className="mb-8 text-3xl md:text-4xl">
              Parks on this circuit
            </h2>
            {parks.data ? (
              <CardGrid>
                {inCircuit.map((p) => (
                  <li key={p.slug}>
                    <ParkCard park={p} />
                  </li>
                ))}
              </CardGrid>
            ) : (
              <CardGridSkeleton count={3} />
            )}
          </section>
          {circuitTours.length > 0 && (
            <section aria-labelledby="circuit-tours">
              <h2 id="circuit-tours" className="mb-8 text-3xl md:text-4xl">
                Safaris on this circuit
              </h2>
              <CardGrid>
                {circuitTours.map((t) => (
                  <li key={t.slug}>
                    <TourCard tour={t} />
                  </li>
                ))}
              </CardGrid>
            </section>
          )}
          <QuoteCta />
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
