import type { ReactNode } from 'react';
import { ApiError, isNotFound } from '@/lib/api';
import NotFoundPage from '@/pages/NotFoundPage';

interface QueryStateProps<T> {
  data: T | undefined;
  error: unknown;
  isPending: boolean;
  /** Rendered while loading; defaults to a generic page skeleton. */
  loading?: ReactNode;
  children: (data: T) => ReactNode;
}

/**
 * Loading / 404 / error / success switch for a detail query. A 404, or a 400 for a malformed slug or
 * reference in the URL, renders the Not Found page.
 */
export function QueryState<T>({ data, error, isPending, loading, children }: QueryStateProps<T>) {
  if (isNotFound(error) || (error instanceof ApiError && error.status === 400)) return <NotFoundPage />;
  if (error) return <ErrorMessage />;
  if (isPending || data === undefined) return <>{loading ?? <PageSkeleton />}</>;
  return <>{children(data)}</>;
}

export function ErrorMessage() {
  return (
    <div role="alert" className="container-page py-24 text-center">
      <h1 className="text-3xl">Something went wrong</h1>
      <p className="mt-4 text-ink-700">We could not load this page. Please check your connection and try again.</p>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div className="h-[22rem] animate-pulse bg-sand-200 md:h-[28rem]" />
      <div className="container-page space-y-4 py-12">
        <div className="h-8 w-2/3 animate-pulse rounded bg-sand-200" />
        <div className="h-4 w-full animate-pulse rounded bg-sand-200" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-sand-200" />
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <ul aria-busy="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="overflow-hidden rounded-2xl border border-sand-200 bg-white">
          <div className="aspect-[16/9] animate-pulse bg-sand-200" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-3/4 animate-pulse rounded bg-sand-200" />
            <div className="h-4 w-full animate-pulse rounded bg-sand-200" />
          </div>
        </li>
      ))}
    </ul>
  );
}
