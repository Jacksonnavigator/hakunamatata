// Phase 1 placeholder home: exercises the design system (type scale, palette, buttons).
// Full API-driven home page arrives in Phase 2.
import { Helmet } from 'react-helmet-async';
import { ButtonLink } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { site } from '@/config/site';

const swatches = [
  ['bg-sand-100', 'Sand'],
  ['bg-sand-300', 'Dune'],
  ['bg-earth-600', 'Earth'],
  ['bg-acacia-800', 'Acacia'],
  ['bg-sunset-400', 'Sunset'],
  ['bg-ink-900', 'Ink'],
] as const;

export default function HomePage() {
  return (
    <>
      <Helmet>
        <title>{`${site.name} | Safaris, Kilimanjaro & Zanzibar`}</title>
        <meta name="description" content={site.tagline} />
      </Helmet>

      <section className="relative overflow-hidden bg-acacia-900 text-sand-50">
        <div className="container-page grid min-h-[70vh] items-end py-20 md:py-28">
          <div className="max-w-3xl">
            <p className="eyebrow mb-5 !text-sunset-300">100% local · Arusha, Dar es Salaam, Zanzibar</p>
            <h1 className="text-5xl !text-sand-50 md:text-7xl">Tanzania, guided by the people who call it home.</h1>
            <p className="mt-6 max-w-xl text-lg text-sand-200">{site.tagline}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <ButtonLink to="/plan-my-safari" size="lg">
                Plan My Safari
              </ButtonLink>
              <ButtonLink to="/safaris" size="lg" variant="light">
                Browse safaris
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-20 md:py-28">
        <SectionHeading
          eyebrow="Design system"
          title="Warm savanna palette"
          intro="Earth tones, deep acacia green and sunset gold, with an editorial serif for headings and a clean sans for reading."
        />
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {swatches.map(([cls, name]) => (
            <li key={name}>
              <div className={`${cls} aspect-square rounded-2xl border border-sand-200`} />
              <p className="mt-2 text-sm text-ink-700">{name}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
