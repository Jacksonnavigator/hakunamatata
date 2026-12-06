import { lazy, startTransition, useEffect, type ComponentType } from 'react';
import { useQueryClient, type QueryClient } from '@tanstack/react-query';

/**
 * Prerendered pages start from the data fetched at build time. Refreshing it straight away is
 * unsafe: if the live data differs (site settings, a new review), components re-render while a lazy
 * Suspense boundary (for example the footer newsletter form, whose chunk may still be downloading)
 * has not finished hydrating. React then discards that boundary's server HTML and renders it again
 * on the client (React error #421). React Query's store updates are synchronous, so wrapping them in
 * startTransition alone does not prevent this.
 *
 * So the refresh waits until hydration is complete:
 *  1. AfterHydration (inside the page's Suspense boundary) mounts once the route has hydrated;
 *  2. it waits until no lazy chunk loaded through lazyTracked() is still pending, then for an idle
 *     moment (React retries the boundaries those chunks unblocked before the browser goes idle);
 *  3. it repeats step 2 if another lazy chunk started meanwhile, then refreshes inside startTransition.
 */

let held = false;
const pendingChunks = new Set<Promise<unknown>>();

/** React.lazy, but the page's background data refresh waits for the chunk (see above). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same constraint as React.lazy
export function lazyTracked<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() => trackChunk(load()));
}

/** Registers a chunk download that the background refresh must wait for. */
export function trackChunk<T>(p: Promise<T>): Promise<T> {
  pendingChunks.add(p);
  const done = () => pendingChunks.delete(p);
  p.then(done, done);
  return p;
}

export function pendingLazyChunks(): number {
  return pendingChunks.size;
}

type Idle = (cb: () => void) => void;
const browserIdle: Idle = (cb) =>
  typeof requestIdleCallback === 'function' ? requestIdleCallback(cb, { timeout: 2000 }) : setTimeout(cb, 50);

/** Resolves after every pending lazy chunk has settled and the browser has been idle once since. */
export async function whenHydrationSettled(idle: Idle = browserIdle): Promise<void> {
  for (;;) {
    await new Promise<void>((resolve) => idle(resolve));
    if (pendingChunks.size === 0) return;
    await Promise.allSettled([...pendingChunks]);
  }
}

/** Called before hydrateRoot: build-time data is not refetched while the page hydrates. */
export function holdRefetchUntilHydrated(queryClient: QueryClient): void {
  held = true;
  const defaults = queryClient.getDefaultOptions();
  queryClient.setDefaultOptions({ ...defaults, queries: { ...defaults.queries, refetchOnMount: false } });
}

/** Restores normal refetching and refreshes the build-time data in the background. */
export function releaseRefetch(queryClient: QueryClient): void {
  const defaults = queryClient.getDefaultOptions();
  const queries = { ...defaults.queries };
  delete queries.refetchOnMount;
  queryClient.setDefaultOptions({ ...defaults, queries });
  startTransition(() => {
    void queryClient.invalidateQueries();
  });
}

export function AfterHydration(): null {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!held) return;
    held = false;
    void whenHydrationSettled().then(() => releaseRefetch(queryClient));
  }, [queryClient]);
  return null;
}
