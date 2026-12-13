import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';
import { publicStatic } from '@/config/site';

/** One QueryClient configuration for the browser and the prerenderer. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Prerendered data carries its build time, so it is already stale in the browser: React Query
        // shows it on the first render and revalidates it in the background after hydration.
        staleTime: publicStatic ? Infinity : 5 * 60 * 1000,
        // Client errors (400/404) are final; retry network and server errors once.
        retry: (failureCount, error) => !(error instanceof ApiError && error.status < 500) && failureCount < 1,
        refetchOnWindowFocus: false,
      },
    },
  });
}
