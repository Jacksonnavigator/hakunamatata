let BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/**
 * The static site has no API: its forms post to the PHP mailer that ships with it
 * (client/public/send-enquiry.php), which emails the request to the travel team.
 */
const STATIC_FORMS: Record<string, string> = { '/enquiries/contact': 'contact', '/enquiries/plan-safari': 'plan-safari' };
const postUrl = (path: string) =>
  import.meta.env.VITE_PUBLIC_STATIC === 'true' && STATIC_FORMS[path] ? `/send-enquiry.php?form=${STATIC_FORMS[path]}` : `${BASE}/api${path}`;

/** Absolute API origin for server-side rendering (the prerenderer), where relative URLs cannot be fetched. */
export function setApiBase(url: string) {
  BASE = url.replace(/\/$/, '');
}

export class ApiError extends Error {
  readonly status: number;
  /** Field errors from a 400 "Validation failed" response, keyed by field name. */
  readonly fieldErrors: Record<string, string[]>;
  constructor(status: number, message: string, fieldErrors: Record<string, string[]> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function toApiError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as { error?: string; issues?: { fieldErrors?: Record<string, string[]> } };
    return new ApiError(res.status, body.error ?? res.statusText, body.issues?.fieldErrors ?? {});
  } catch {
    return new ApiError(res.status, res.statusText);
  }
}

/** POST JSON to the API. Throws ApiError (with field errors on 400, status 429 when rate limited). */
export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(postUrl(path), {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as T;
}

/** User-facing message for a failed form submission. */
export function submitErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 429) return err.message;
    if (err.status === 400) return 'Some details need attention. Please check the highlighted fields.';
  }
  return 'We could not send your request. Please check your connection and try again.';
}

export const isNotFound = (err: unknown): boolean => err instanceof ApiError && err.status === 404;

/** GET a JSON resource from the API. Query values that are undefined or empty are omitted. */
export async function apiGet<T>(path: string, query?: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<T> {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== '') params.set(k, String(v));
  }
  const qs = params.toString();
  const res = await fetch(`${BASE}/api${path}${qs ? `?${qs}` : ''}`, { signal, headers: { Accept: 'application/json' } });
  if (!res.ok) throw await toApiError(res);
  return (await res.json()) as T;
}
