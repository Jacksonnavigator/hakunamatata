// Admin API client. The session is an httpOnly cookie scoped to /api/admin; the browser sends it
// and the Origin header automatically on same-origin requests.
import { ApiError } from '@/lib/api';

const BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const UNAUTHORIZED_EVENT = 'admin:unauthorized';

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(`${BASE}/api/admin${path}`, {
    method,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}) },
    body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
  });
  if (res.status === 401 && path !== '/auth/login') window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
  if (!res.ok) {
    let message = res.statusText;
    let fieldErrors: Record<string, string[]> = {};
    try {
      const data = (await res.json()) as { error?: string; issues?: { fieldErrors?: Record<string, string[]> } };
      message = data.error ?? message;
      fieldErrors = data.issues?.fieldErrors ?? {};
    } catch {
      // empty or non-JSON body
    }
    throw new ApiError(res.status, message, fieldErrors);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const admin = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body ?? {}),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, body),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, body),
  del: (path: string) => request<void>('DELETE', path),
  upload: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return request<{ data: { key: string; url: string } }>('POST', '/uploads', form);
  },
};

export interface AdminUser {
  id: string;
  email: string;
  name: string;
}
