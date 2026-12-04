import request from 'supertest';
import { createApp } from '../src/app.ts';
import { loadEnv } from '../src/config/env.ts';

export const app = createApp(loadEnv());
export const api = () => request(app);

/** Shape of every list endpoint response. */
export interface ListBody<T> {
  data: T[];
  meta: { count: number };
}
