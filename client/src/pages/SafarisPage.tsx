import { useId } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton, ErrorMessage } from '@/components/QueryState';
import { CardGrid, TourCard } from '@/components/cards';
import { Button } from '@/components/ui/Button';
import { site } from '@/config/site';
import { useParks, usePage, useTours } from '@/hooks/queries';
import {
  activeFilterCount,
  budgetOptions,
  categoryOptions,
  durationOptions,
  readFilters,
  styleOptions,
  toApiQuery,
  withFilter,
  type FilterKey,
  type FilterOption,
} from '@/lib/tourFilters';

export default function SafarisPage() {
  const page = usePage('safaris');
  return (
    <QueryState {...page} data={page.data?.data}>
      {(content) => (
        <>
          <Seo title={content.metaTitle} description={content.metaDescription} image={content.heroImage} appendSiteName={false} />
          <PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} image={content.heroImage} />
          <TourFinder />
        </>
      )}
    </QueryState>
  );
}

function TourFinder() {
  const [params, setParams] = useSearchParams();
  const filters = readFilters(params);
  const tours = useTours(toApiQuery(filters));
  const parks = useParks();
  const resultsId = useId();

  const set = (key: FilterKey, value: string) => setParams(withFilter(params, key, value), { replace: true, preventScrollReset: true });
  const parkOptions: FilterOption[] = (parks.data?.data ?? []).map((p) => ({ value: p.slug, label: p.name }));
  const count = tours.data?.meta.count;

  return (
    <section aria-labelledby="results-heading" className="container-page py-10 md:py-16">
      <form
        role="search"
        aria-label="Filter safaris"
        aria-controls={resultsId}
        className="grid gap-4 rounded-2xl border border-sand-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-5"
        onSubmit={(e) => e.preventDefault()}
      >
        <FilterSelect name="category" label="Trip type" value={filters.category} options={categoryOptions} onChange={set} />
        <FilterSelect name="park" label="Park" value={filters.park} options={parkOptions} onChange={set} />
        <FilterSelect name="duration" label="Duration" value={filters.duration} options={[...durationOptions]} onChange={set} />
        <FilterSelect name="style" label="Style" value={filters.style} options={styleOptions} onChange={set} />
        <FilterSelect name="budget" label="Budget (per person)" value={filters.budget} options={[...budgetOptions]} onChange={set} />
      </form>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <h2 id="results-heading" className="text-2xl md:text-3xl">
          <span aria-live="polite">
            {count === undefined ? 'Loading safaris…' : `${count} ${count === 1 ? 'trip' : 'trips'} found`}
          </span>
        </h2>
        {activeFilterCount(filters) > 0 && (
          <Button variant="ghost" onClick={() => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true })}>
            Clear filters
          </Button>
        )}
      </div>
      <p className="mt-2 text-sm text-ink-500">{site.pricingNote}</p>

      <div id={resultsId} className={`mt-8 transition-opacity ${tours.isFetching ? 'opacity-60' : ''}`}>
        {tours.error ? (
          <ErrorMessage />
        ) : !tours.data ? (
          <CardGridSkeleton count={6} />
        ) : tours.data.data.length === 0 ? (
          <p className="rounded-2xl bg-sand-100 p-8 text-center text-ink-700">
            No trips match these filters yet. Try widening the duration or budget, or clear the filters.
          </p>
        ) : (
          <CardGrid>
            {tours.data.data.map((t) => (
              <li key={t.slug}>
                <TourCard tour={t} />
              </li>
            ))}
          </CardGrid>
        )}
      </div>
    </section>
  );
}

interface FilterSelectProps {
  name: FilterKey;
  label: string;
  value: string | undefined;
  options: FilterOption[];
  onChange: (key: FilterKey, value: string) => void;
}

function FilterSelect({ name, label, value, options, onChange }: FilterSelectProps) {
  const id = `filter-${name}`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
        {label}
      </label>
      <select
        id={id}
        name={name}
        value={value ?? ''}
        onChange={(e) => onChange(name, e.target.value)}
        className="h-11 w-full rounded-lg border border-sand-300 bg-sand-50 px-3 text-ink-900"
      >
        <option value="">Any</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}
