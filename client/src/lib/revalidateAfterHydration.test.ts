import { describe, expect, it, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { holdRefetchUntilHydrated, pendingLazyChunks, releaseRefetch, trackChunk, whenHydrationSettled } from './revalidateAfterHydration';

// Regression for React #421 on prerendered pages: the background refresh of build-time data must not
// start while a lazy Suspense boundary (e.g. the footer newsletter form) is still waiting for its chunk.
// End to end: node scripts/check-pages.mjs <share server> --delay-chunks=2500 --delay-only=NewsletterSignup

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
}
const flush = () => new Promise((r) => setTimeout(r, 0));
const instantIdle = (cb: () => void) => void setTimeout(cb, 0);

describe('whenHydrationSettled', () => {
  it('resolves after an idle moment when no lazy chunk is pending', async () => {
    let idles = 0;
    await whenHydrationSettled((cb) => {
      idles++;
      cb();
    });
    expect(idles).toBe(1);
  });

  it('waits for a pending lazy chunk, then for another idle moment', async () => {
    const chunk = deferred();
    trackChunk(chunk.promise);
    let settled = false;
    const done = whenHydrationSettled(instantIdle).then(() => (settled = true));
    await flush();
    await flush();
    expect(settled).toBe(false);
    expect(pendingLazyChunks()).toBe(1);
    chunk.resolve();
    await done;
    expect(pendingLazyChunks()).toBe(0);
  });

  it('also waits for a chunk that starts loading while it is waiting', async () => {
    const first = deferred();
    const second = deferred();
    trackChunk(first.promise);
    let settled = false;
    const done = whenHydrationSettled(instantIdle).then(() => (settled = true));
    await flush();
    trackChunk(second.promise);
    first.resolve();
    await flush();
    await flush();
    expect(settled).toBe(false);
    second.resolve();
    await done;
    expect(settled).toBe(true);
  });

  it('does not wait forever for a chunk that failed to load', async () => {
    const failed = Promise.reject(new Error('chunk failed'));
    trackChunk(failed).catch(() => {});
    await whenHydrationSettled(instantIdle);
    expect(pendingLazyChunks()).toBe(0);
  });
});

describe('holdRefetchUntilHydrated / releaseRefetch', () => {
  it('holds refetch-on-mount, then restores it and refreshes every query', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: 1000 } } });
    holdRefetchUntilHydrated(client);
    expect(client.getDefaultOptions().queries).toEqual({ staleTime: 1000, refetchOnMount: false });
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    releaseRefetch(client);
    expect(client.getDefaultOptions().queries).toEqual({ staleTime: 1000 });
    expect(invalidate).toHaveBeenCalledTimes(1);
  });
});
