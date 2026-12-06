import { startTransition, useEffect, useState } from 'react';

/**
 * False during the prerender and the hydration render, true after mount. Use it for anything that
 * depends on the current date, the visitor's time zone or browser APIs, so the first browser render
 * matches the prerendered HTML exactly (no hydration mismatch).
 *
 * The update runs as a transition: a plain update could reach a Suspense boundary (a lazy route or
 * section) that has not finished hydrating, which makes React discard its server HTML and render it
 * again on the client (React error #421).
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => startTransition(() => setMounted(true)), []);
  return mounted;
}
