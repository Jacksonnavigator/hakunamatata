import request from 'supertest';
import { createApp, type AppDeps } from '../src/app.ts';
import { loadEnv } from '../src/config/env.ts';
import type { EmailMessage, Mailer } from '../src/mail/mailer.ts';

export const env = loadEnv();
export const app = createApp(env, { mailer: { send: async () => {} } });
export const api = () => request(app);

/** Shape of every list endpoint response. */
export interface ListBody<T> {
  data: T[];
  meta: { count: number };
}

/** App instance with an in-memory mailer so tests can assert on sent emails. */
export function appWithMailbox(deps: Omit<AppDeps, 'mailer'> = {}, envOverrides: Partial<typeof env> = {}) {
  const sent: EmailMessage[] = [];
  const mailer: Mailer = {
    async send(m) {
      sent.push(m);
    },
  };
  const instance = createApp({ ...env, ...envOverrides }, { formRateLimit: 1000, ...deps, mailer });
  return { api: () => request(instance), sent };
}
