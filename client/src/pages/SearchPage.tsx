import { useEffect, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { SEARCH_LIMITS } from '@shared/forms';
import { Seo } from '@/components/Seo';
import { Button } from '@/components/ui/Button';
import { inputClass } from '@/components/form/Field';
import { useSearch } from '@/hooks/queries';
import { ApiError } from '@/lib/api';
import type { SearchKind, SearchResult } from '@/lib/types';

const KIND_LABEL: Record<SearchKind, string> = { tour: 'Safaris & trips', park: 'Parks & reserves', route: 'Kilimanjaro routes', post: 'Articles' };
const ORDER: SearchKind[] = ['tour', 'park', 'route', 'post'];

export default function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') ?? '').slice(0, SEARCH_LIMITS.max);
  const [input, setInput] = useState(q);
  useEffect(() => setInput(q), [q]);
  const results = useSearch(q);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = input.trim();
    setParams(next ? { q: next } : {});
  }

  const grouped = ORDER.map((kind) => ({ kind, items: (results.data?.data ?? []).filter((r) => r.kind === kind) })).filter((g) => g.items.length > 0);
  const meta = results.data?.meta;

  return (
    <div className="container-page max-w-4xl py-12 md:py-16">
      <Seo title={q ? `Search: ${q}` : 'Search'} description="Search safaris, parks, Kilimanjaro routes and articles." noindex />
      <h1 className="text-4xl md:text-5xl">Search</h1>
      <form role="search" onSubmit={onSubmit} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="site-search" className="sr-only">
          Search the site
        </label>
        <input
          id="site-search"
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={SEARCH_LIMITS.max}
          placeholder="Try Serengeti, Machame or migration"
          className={`${inputClass} h-12 text-lg`}
          enterKeyHint="search"
        />
        <Button type="submit" size="lg">
          <Search aria-hidden="true" size={18} /> Search
        </Button>
      </form>

      <div aria-live="polite" className="mt-8">
        {!q && <p className="text-ink-700">Enter at least {SEARCH_LIMITS.min} characters to search safaris, parks, Kilimanjaro routes and articles.</p>}
        {q && results.isError && (
          <p role="alert">{results.error instanceof ApiError && results.error.status === 400 ? `Search terms can be up to ${SEARCH_LIMITS.max} characters.` : 'Search is not available right now. Please try again.'}</p>
        )}
        {q && meta?.tooShort && <p className="text-ink-700">Please enter at least {meta.minLength} characters.</p>}
        {q && meta && !meta.tooShort && (
          <p className="text-ink-700" data-result-count={meta.count}>
            {meta.count === 0 ? `No results for “${q}”.` : `${meta.count} result${meta.count === 1 ? '' : 's'} for “${q}”.`}
          </p>
        )}
      </div>

      <div className="mt-8 space-y-10">
        {grouped.map((g) => (
          <section key={g.kind} aria-labelledby={`r-${g.kind}`}>
            <h2 id={`r-${g.kind}`} className="text-2xl">
              {KIND_LABEL[g.kind]}
            </h2>
            <ul className="mt-4 divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white">
              {g.items.map((r: SearchResult) => (
                <li key={r.url} className="p-4">
                  <Link to={r.url} className="text-lg font-semibold text-earth-700 underline" data-search-result>
                    {r.title}
                  </Link>
                  <p className="mt-1 text-ink-700">{r.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
