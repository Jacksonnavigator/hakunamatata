import { Link, useParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState } from '@/components/QueryState';
import { Prose } from '@/components/Prose';
import { TourList } from '@/components/TourList';
import { usePark } from '@/hooks/queries';
import { MONTHS, circuitLabel, parkTypeLabel } from '@/lib/format';
import type { ParkDetail } from '@/lib/types';

export default function ParkPage() {
  const { slug = '' } = useParams();
  const park = usePark(slug);
  return (
    <QueryState {...park} data={park.data?.data}>
      {(p) => <ParkView park={p} />}
    </QueryState>
  );
}

function ParkView({ park }: { park: ParkDetail }) {
  return (
    <>
      <Seo title={park.name} description={park.summary} image={park.heroImage} />
      <PageHero eyebrow={`${parkTypeLabel[park.type]} · ${circuitLabel[park.circuit]}${park.unescoSite ? ' · UNESCO World Heritage' : ''}`} title={park.name} intro={park.summary} image={park.heroImage} imageAlt={park.name} tall />

      <div className="container-page space-y-14 py-12 md:py-16">
        <nav aria-label="Breadcrumb" className="text-sm text-ink-500">
          <ol className="flex flex-wrap gap-2">
            <li>
              <Link to="/" className="hover:text-earth-700">Home</Link> /
            </li>
            <li>
              <Link to="/parks" className="hover:text-earth-700">Parks</Link> /
            </li>
            <li aria-current="page" className="text-ink-700">{park.name}</li>
          </ol>
        </nav>

        {park.type === 'CONSERVATION_AREA' && (
          <p className="rounded-xl border border-sunset-300 bg-sunset-300/15 p-4 text-ink-700">
            {park.name} is a conservation area, not a national park. It is managed separately, and people and
            livestock share the land with wildlife.
          </p>
        )}

        <div className="grid gap-12 lg:grid-cols-[1fr_22rem]">
          <section aria-labelledby="about" className="min-w-0">
            <h2 id="about" className="text-3xl">About the park</h2>
            <Prose text={park.description} className="mt-4" />
          </section>

          <aside className="space-y-8">
            <div>
              <h2 className="text-xl">Best time to visit</h2>
              <BestMonths months={park.bestMonths} />
            </div>
            <ListBlock title="Wildlife" items={park.wildlife} />
            <ListBlock title="Activities" items={park.activities} />
          </aside>
        </div>

        <TourList id="park-tours" title={`Trips that visit ${park.name}`} tours={park.tours} />
      </div>
    </>
  );
}

function BestMonths({ months }: { months: number[] }) {
  const best = new Set(months);
  return (
    <>
      <p className="sr-only">Best months: {MONTHS.filter((_, i) => best.has(i + 1)).join(', ')}</p>
      <ol aria-hidden="true" className="mt-3 grid grid-cols-6 gap-1 text-center text-xs sm:grid-cols-12 lg:grid-cols-6">
        {MONTHS.map((m, i) => (
          <li
            key={m}
            className={`rounded-md py-1.5 ${best.has(i + 1) ? 'bg-sunset-400 font-semibold text-ink-900' : 'bg-sand-100 text-ink-500'}`}
          >
            {m}
          </li>
        ))}
      </ol>
    </>
  );
}

function ListBlock({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h2 className="text-xl">{title}</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {items.map((i) => (
          <li key={i} className="rounded-full bg-sand-100 px-3 py-1 text-sm text-ink-700">
            {i}
          </li>
        ))}
      </ul>
    </div>
  );
}
