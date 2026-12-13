import { useId, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Seo } from '@/components/Seo';
import { PageHero } from '@/components/PageHero';
import { QueryState, CardGridSkeleton, ErrorMessage } from '@/components/QueryState';
import { CardGrid, TourCard } from '@/components/cards';
import { Button } from '@/components/ui/Button';
import { publicStatic, site } from '@/config/site';
import { useParks, usePage, useShowPrices, useTours } from '@/hooks/queries';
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
  // Prices hidden (SHOW_PRICES off): no budget filter, and a budget in the URL is ignored.
  const showPrices = useShowPrices();
  const { budget, ...rest } = readFilters(publicStatic ? new URLSearchParams() : params);
  const filters: ReturnType<typeof readFilters> = showPrices ? { ...rest, budget } : rest;
  const tours = useTours(toApiQuery(filters));
  const parks = useParks();
  const resultsId = useId();

  const set = (key: FilterKey, value: string) => setParams(withFilter(params, key, value), { replace: true, preventScrollReset: true });
  const parkOptions: FilterOption[] = (parks.data?.data ?? []).map((p) => ({ value: p.slug, label: p.name }));
  const count = tours.data?.meta.count;
  const active = activeFilterCount(filters);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const clear = () => setParams(new URLSearchParams(), { replace: true, preventScrollReset: true });
  const countLabel = count === undefined ? 'Loading safaris…' : `${count} ${count === 1 ? 'trip' : 'trips'} found`;

  return (
    <section aria-labelledby="results-heading" className="pb-14 md:pb-20">
      {/* Sticky filter bar (below the fixed header). Filters live in the URL. */}
      {!publicStatic && <div className="sticky top-16 z-30 border-b border-sand-200 bg-sand-50/95 backdrop-blur md:top-20" data-filter-bar>
        <form
          role="search"
          aria-label="Filter safaris"
          aria-controls={resultsId}
          className="container-page py-3 lg:py-4"
          onSubmit={(e) => e.preventDefault()}
        >
          <div className="flex items-center justify-between gap-3 lg:hidden">
            <button
              type="button"
              aria-expanded={filtersOpen}
              aria-controls="filter-fields"
              onClick={() => setFiltersOpen((o) => !o)}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-acacia-800/30 px-4 font-semibold text-acacia-900"
            >
              <SlidersHorizontal aria-hidden="true" size={18} /> Filters{active > 0 ? ` (${active})` : ''}
            </button>
            <span className="text-sm text-ink-700">{countLabel}</span>
          </div>
          <div id="filter-fields" className={`${filtersOpen ? 'grid' : 'hidden'} gap-3 pt-3 sm:grid-cols-2 lg:grid ${showPrices ? 'lg:grid-cols-[repeat(5,minmax(0,1fr))_auto]' : 'lg:grid-cols-[repeat(4,minmax(0,1fr))_auto]'} lg:items-end lg:pt-0`}>
            <FilterSelect name="category" label="Trip type" value={filters.category} options={categoryOptions} onChange={set} />
            <FilterSelect name="duration" label="Duration" value={filters.duration} options={[...durationOptions]} onChange={set} />
            <FilterSelect name="park" label="Park" value={filters.park} options={parkOptions} onChange={set} />
            {showPrices && <FilterSelect name="budget" label="Budget (per person)" value={filters.budget} options={[...budgetOptions]} onChange={set} />}
            <FilterSelect name="style" label="Style" value={filters.style} options={styleOptions} onChange={set} />
            <Button variant="ghost" onClick={clear} disabled={active === 0} className="h-11">
              Clear filters
            </Button>
          </div>
        </form>
      </div>}

      <div className="container-page">
        <div className="mt-8 flex flex-wrap items-end justify-between gap-2">
          <h2 id="results-heading" className="text-2xl md:text-3xl">
            <span aria-live="polite">{countLabel}</span>
          </h2>
          {showPrices && <p className="text-sm text-ink-500">{site.pricingNote}</p>}
        </div>
      <div id={resultsId} className={`mt-8 transition-opacity ${tours.isPlaceholderData ? 'opacity-60' : ''}`}>
        {tours.error ? (
          <ErrorMessage />
        ) : !tours.data ? (
          <CardGridSkeleton count={6} />
        ) : tours.data.data.length === 0 ? (
          <p className="rounded-2xl bg-sand-100 p-8 text-center text-ink-700">
            No trips match these filters yet. Try widening the duration{showPrices ? ' or budget' : ''}, or clear the filters.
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
      <label htmlFor={id} className="mb-1 block text-xs font-semibold tracking-wide text-ink-700 uppercase">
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
