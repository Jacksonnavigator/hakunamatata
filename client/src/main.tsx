import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { hydrate, QueryClientProvider, type DehydratedState } from '@tanstack/react-query';
import { routes } from './routes';
import { createQueryClient } from './lib/queryClient';
import { canHydrate } from './lib/prerender';
import { holdRefetchUntilHydrated } from './lib/revalidateAfterHydration';
import { setInitialHeaderOverlay } from './components/layout/headerOverlay';
import './styles/index.css';

const queryClient = createQueryClient();
const router = createBrowserRouter(routes);
const root = document.getElementById('root');
if (!root) throw new Error('Root element #root not found');

const app = (
  <StrictMode>
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </HelmetProvider>
  </StrictMode>
);

// Prerendered pages (scripts/prerender.mjs) carry the path they were rendered for and the data
// fetched at build time. Hydrate only when this URL is the one that was prerendered; otherwise
// (404.html or the app shell served for another URL, or a query string that changes the page)
// render from scratch.
const embedded = document.getElementById('__PRERENDER__');
const prerender = embedded ? (JSON.parse(embedded.textContent ?? '{}') as { path?: string; overlay?: boolean; state?: DehydratedState }) : null;

if (prerender?.path && canHydrate(prerender.path, window.location)) {
  if (prerender.state) hydrate(queryClient, prerender.state);
  // Build-time data is revalidated only after the page has hydrated (lib/revalidateAfterHydration.ts).
  holdRefetchUntilHydrated(queryClient);
  setInitialHeaderOverlay(Boolean(prerender.overlay));
  // Marker for the page checker: this page was hydrated, not rendered from scratch.
  document.documentElement.dataset.hydrated = prerender.path;
  hydrateRoot(root, app, {
    // Any mismatch between the prerendered HTML and the first browser render is a bug: report it
    // loudly (the page checker treats these as failures).
    onRecoverableError: (error) => console.error('[hydration] Prerendered HTML did not match the first render:', error),
  });
} else {
  root.textContent = '';
  createRoot(root).render(app);
}
