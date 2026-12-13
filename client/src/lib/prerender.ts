/** Query parameters that never change what a page renders (campaign tracking). */
const TRACKING_PARAM = /^(utm_[a-z]+|gclid|fbclid|msclkid|ref)$/i;

const normalise = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path) || '/';

/**
 * True when the prerendered HTML for `prerenderedPath` is exactly what the app would render at
 * `location`: same path, and no query parameters other than tracking ones (filters, prefill and
 * pagination parameters change the page, so those URLs are rendered in the browser instead).
 */
export function canHydrate(
  prerenderedPath: string,
  location: { pathname: string; search: string },
  ignoreQuery = false,
): boolean {
  if (normalise(prerenderedPath) !== normalise(location.pathname)) return false;
  if (ignoreQuery) return true;
  const params = new URLSearchParams(location.search);
  for (const key of params.keys()) if (!TRACKING_PARAM.test(key)) return false;
  return true;
}
