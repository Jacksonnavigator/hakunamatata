// Server-render entry for the build-time prerenderer (scripts/prerender.mjs). Not used in the browser.
//
// render(path) renders the app with React Router's static router, collects <head> tags with
// react-helmet-async, and resolves data with React Query: each pass renders, fetches every query
// the render asked for, and renders again, until a pass asks for nothing new. The final cache is
// dehydrated into the page so the browser's first render uses exactly the same data (no refetch
// before hydration; queries revalidate in the background afterwards).
import { StrictMode, type ReactNode } from 'react';
import { renderToPipeableStream } from 'react-dom/server';
import { Writable } from 'node:stream';
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from 'react-router-dom';
import { HelmetProvider, type HelmetServerState } from 'react-helmet-async';
import { dehydrate, QueryClientProvider, type DehydratedState, type Query } from '@tanstack/react-query';
import { routes } from './routes';
import { setApiBase } from './lib/api';
import { createQueryClient } from './lib/queryClient';
import { setInitialHeaderOverlay, takeHeaderOverlayRequest } from './components/layout/headerOverlay';

// The prerenderer validates every JSON-LD block with the same checker the tests use.
export { validateJsonLd } from './lib/jsonLd';

export interface RenderResult {
  /** Markup for inside <div id="root"> */
  html: string;
  /** Tags for <head>, from every <Helmet> on the page */
  head: string;
  /** React Query cache, to embed in the page for hydration */
  state: DehydratedState;
  /** The page has a full-bleed hero under a transparent header (hydration must start with the same value). */
  overlay: boolean;
  passes: number;
}

const MAX_PASSES = 8;

/** Render to a complete string, waiting for lazy routes and every Suspense boundary. */
function renderComplete(node: ReactNode, path: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const errors: unknown[] = [];
    let html = '';
    const sink = new Writable({
      write(chunk, _enc, cb) {
        html += chunk.toString();
        cb();
      },
      final(cb) {
        if (errors.length) reject(new Error(`${path}: render error: ${String((errors[0] as Error)?.stack ?? errors[0])}`));
        else resolve(html);
        cb();
      },
    });
    const stream = renderToPipeableStream(node, {
      onAllReady: () => stream.pipe(sink),
      onShellError: (err) => reject(err instanceof Error ? err : new Error(String(err))),
      onError: (err) => {
        errors.push(err);
      },
    });
  });
}

function headTags(helmet: HelmetServerState | undefined): string {
  if (!helmet) return '';
  // `priority` holds the SEO tags from <Helmet prioritizeSeoTags> (description, canonical, Open Graph);
  // they come first so crawlers that read only the start of <head> still see them.
  return [helmet.title, helmet.priority, helmet.meta, helmet.link, helmet.script].map((t) => t.toString()).filter(Boolean).join('\n    ');
}

export async function render(path: string, { apiBase, origin }: { apiBase: string; origin: string }): Promise<RenderResult> {
  setApiBase(apiBase);
  const queryClient = createQueryClient();
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(new URL(path, origin)));
  if (context instanceof Response) throw new Error(`${path}: the router answered with a ${context.status} response instead of a page`);

  let overlay = false;
  for (let pass = 1; pass <= MAX_PASSES; pass++) {
    setInitialHeaderOverlay(overlay);
    takeHeaderOverlayRequest();
    const helmetContext: { helmet?: HelmetServerState } = {};
    const router = createStaticRouter(handler.dataRoutes, context);
    const html = await renderComplete(
      <StrictMode>
        <HelmetProvider context={helmetContext}>
          <QueryClientProvider client={queryClient}>
            <StaticRouterProvider router={router} context={context} hydrate={false} />
          </QueryClientProvider>
        </HelmetProvider>
      </StrictMode>,
      path,
    );

    // Disabled queries (e.g. rates while prices are hidden) also report "pending"; they are not fetched.
    // (Query.isDisabled() cannot be used here: after a server render no observer is left, and it then
    // treats every query without data as disabled.)
    const disabled = (q: Query) => {
      const enabled = (q.options as { enabled?: boolean | ((q: Query) => boolean) }).enabled;
      return enabled === false || (typeof enabled === 'function' && !enabled(q));
    };
    const pending = queryClient.getQueryCache().findAll({ predicate: (q) => q.state.status === 'pending' && !disabled(q) });
    const heroRequested = takeHeaderOverlayRequest();
    if (pending.length === 0) {
      // A hero asked for the transparent header: render once more with it, as the browser will show it.
      if (heroRequested !== overlay) {
        overlay = heroRequested;
        continue;
      }
      setInitialHeaderOverlay(false);
      return { html, head: headTags(helmetContext.helmet), state: dehydrate(queryClient), overlay, passes: pass };
    }
    // Fetch what this pass asked for. Any API error fails the build: a page is never written
    // with missing data.
    await Promise.all(
      pending.map((q) =>
        queryClient
          .fetchQuery({ queryKey: q.queryKey, queryFn: q.options.queryFn, retry: false })
          .catch((err: unknown) => {
            const status = (err as { status?: number }).status;
            throw new Error(`${path}: API request for ${JSON.stringify(q.queryKey)} failed${status ? ` (HTTP ${status})` : ''}: ${(err as Error).message}`);
          }),
      ),
    );
  }
  throw new Error(`${path}: data was still loading after ${MAX_PASSES} render passes`);
}
