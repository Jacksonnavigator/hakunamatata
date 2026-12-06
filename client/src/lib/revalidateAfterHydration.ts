// Prerendered pages embed the data from build time. The browser's first render must use exactly that
// data (or hydration fails), but visitors should still see changes made in the admin since the build
// (a newly published tour on /safaris, new contact details). So:
//   1. before hydrating, queries are told not to refetch on mount (no request changes the data while
//      React is still hydrating: an update reaching a boundary that has not hydrated yet is React
//      error #421, a hydration failure);
//   2. once the page has hydrated (<AfterHydration /> sits in the same Suspense boundary as the page,
//      so its effect runs only after the page itself has hydrated), every query is revalidated once
//      in the background and the normal refetch behaviour is restored.
// Pages that do not exist at build time (a new tour's own URL) still need a rebuild: see
// docs/prerendering.md.
import { useEffect } from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';

let held = false;

/** Call before hydrateRoot(): no refetch on mount until <AfterHydration /> has run. */
export function holdRefetchUntilHydrated(queryClient: QueryClient): void {
  held = true;
  const defaults = queryClient.getDefaultOptions();
  queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, refetchOnMount: false } });
}

/** Rendered after the page in the same Suspense boundary; revalidates once the page has hydrated. */
export function AfterHydration(): null {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!held) return;
    held = false;
    const defaults = queryClient.getDefaultOptions();
    const queries = { ...defaults.queries };
    delete queries.refetchOnMount;
    queryClient.setDefaultOptions({ ...defaults, queries });
    // Background revalidation of everything on the page (including the site info, which is otherwise
    // never refetched). Unchanged data causes no re-render (structural sharing).
    void queryClient.invalidateQueries();
  }, [queryClient]);
  return null;
}
