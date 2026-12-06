// Sharing a preview from this PC (docs/share-with-client.md): preview headers, the password gate,
// cookies and CSRF behind a tunnel, single-origin client serving, and the share:check safety checks.
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.ts';
import { env } from './helpers.ts';
import { MIN_FREE_BYTES, runShareCheck, type ShareCheckInputs } from '../src/share/check.ts';
import { shareDbRefusals } from '../src/share/shareDb.ts';

vi.setConfig({ testTimeout: 20_000 });

const noMail = { send: async () => {} };
const PUBLIC_URL = 'https://quiet-river-1234.ngrok-free.app';
const PREVIEW_PASSWORD = 'preview-pass-for-tests-only';
const basic = (password: string, user = 'client') => `Basic ${Buffer.from(`${user}:${password}`).toString('base64')}`;

describe('PREVIEW_MODE', () => {
  const app = createApp({ ...env, PREVIEW_MODE: true }, { mailer: noMail });

  it('sends X-Robots-Tag: noindex, nofollow on every response', async () => {
    for (const path of ['/api/health', '/api/tours', '/api/no-such-route', '/robots.txt']) {
      const res = await request(app).get(path);
      expect(res.headers['x-robots-tag'], path).toBe('noindex, nofollow');
    }
  });

  it('serves robots.txt as Disallow: /', async () => {
    const res = await request(app).get('/robots.txt');
    expect(res.status).toBe(200);
    expect(res.text).toBe('User-agent: *\nDisallow: /\n');
  });

  it('is off by default (no header, no robots.txt override)', async () => {
    const plain = createApp(env, { mailer: noMail });
    const res = await request(plain).get('/api/health');
    expect(res.headers['x-robots-tag']).toBeUndefined();
    expect((await request(plain).get('/robots.txt')).status).toBe(404);
  });
});

describe('PREVIEW_PASSWORD (HTTP Basic auth)', () => {
  const app = createApp({ ...env, PREVIEW_MODE: true, PREVIEW_PASSWORD }, { mailer: noMail });

  it('blocks requests without the password or with a wrong one', async () => {
    const none = await request(app).get('/api/tours');
    expect(none.status).toBe(401);
    expect(none.headers['www-authenticate']).toMatch(/^Basic realm=/);
    expect(none.text).not.toContain(PREVIEW_PASSWORD);
    expect((await request(app).get('/api/tours').set('Authorization', basic('wrong-password'))).status).toBe(401);
    expect((await request(app).get('/robots.txt')).status).toBe(401);
    expect((await request(app).get('/api/tours').set('Authorization', 'Bearer x')).status).toBe(401);
  });

  it('allows requests with the password (any user name)', async () => {
    expect((await request(app).get('/api/tours').set('Authorization', basic(PREVIEW_PASSWORD))).status).toBe(200);
    expect((await request(app).get('/api/tours').set('Authorization', basic(PREVIEW_PASSWORD, ''))).status).toBe(200);
  });

  it('leaves the health endpoint open', async () => {
    expect((await request(app).get('/api/health')).status).toBe(200);
  });

  it('is off when unset', async () => {
    const open = createApp({ ...env, PREVIEW_MODE: true, PREVIEW_PASSWORD: '' }, { mailer: noMail });
    expect((await request(open).get('/api/tours')).status).toBe(200);
  });
});

describe('behind the tunnel (X-Forwarded-Proto: https)', () => {
  // As npm run share runs it: production, CLIENT_ORIGIN = SITE_URL = the public URL.
  const app = createApp({ ...env, NODE_ENV: 'production', CLIENT_ORIGIN: PUBLIC_URL, SITE_URL: PUBLIC_URL, PREVIEW_MODE: true }, {
    mailer: noMail,
    loginLimits: { perIp: 1000, perEmail: 1000 },
  });
  const ADMIN = { email: 'admin@example.test', password: 'test-admin-password-123' };

  async function login() {
    const res = await request(app).post('/api/admin/auth/login').set('X-Forwarded-Proto', 'https').set('Origin', PUBLIC_URL).send(ADMIN);
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    const setCookie = ([] as string[]).concat(res.headers['set-cookie'] ?? []);
    const session = setCookie.find((c) => c.startsWith('hmt_admin='));
    expect(session).toBeDefined();
    return session!;
  }

  it('sets the session cookie Secure, HttpOnly, SameSite=Strict', async () => {
    const cookie = await login();
    expect(cookie).toMatch(/;\s*Secure/i);
    expect(cookie).toMatch(/;\s*HttpOnly/i);
    expect(cookie).toMatch(/;\s*SameSite=Strict/i);
  });

  it('accepts state-changing admin requests from the public origin and rejects others', async () => {
    const cookie = (await login()).split(';')[0]!;
    const me = await request(app).get('/api/admin/auth/me').set('X-Forwarded-Proto', 'https').set('Cookie', cookie);
    expect(me.status).toBe(200);
    const foreign = await request(app).post('/api/admin/auth/logout').set('X-Forwarded-Proto', 'https').set('Cookie', cookie).set('Origin', 'https://evil.example');
    expect(foreign.status).toBe(403);
    const local = await request(app).post('/api/admin/auth/logout').set('X-Forwarded-Proto', 'https').set('Cookie', cookie).set('Origin', 'http://localhost:4000');
    expect(local.status).toBe(403);
    const same = await request(app).post('/api/admin/auth/logout').set('X-Forwarded-Proto', 'https').set('Cookie', cookie).set('Origin', PUBLIC_URL);
    expect(same.status).toBe(204);
  });

  it('sees the client IP and https from the proxy headers (trust proxy: 1 hop)', async () => {
    const res = await request(app).get('/api/health').set('X-Forwarded-For', '203.0.113.9').set('X-Forwarded-Proto', 'https');
    expect(res.status).toBe(200);
    expect(app.get('trust proxy')).toBe(1);
  });
});

describe('single-origin client serving (CLIENT_DIST_DIR)', () => {
  const dist = mkdtempSync(join(tmpdir(), 'hmt-dist-'));
  writeFileSync(join(dist, 'index.html'), '<!doctype html><title>Home</title>');
  writeFileSync(join(dist, '404.html'), '<!doctype html><title>Not found</title>');
  writeFileSync(join(dist, 'spa-fallback.html'), '<!doctype html><title>Shell</title>');
  writeFileSync(join(dist, '_redirects'), '/rate-guide /plan-my-safari 301\n');
  mkdirSync(join(dist, 'safaris'));
  writeFileSync(join(dist, 'safaris', 'index.html'), '<!doctype html><title>Safaris</title>');
  mkdirSync(join(dist, 'assets'));
  writeFileSync(join(dist, 'assets', 'index-abc123.js'), 'console.log(1)');
  const app = createApp({ ...env, CLIENT_DIST_DIR: dist }, { mailer: noMail });

  it('serves prerendered pages, hashed assets, redirects, the shell and the 404 page', async () => {
    const home = await request(app).get('/');
    expect(home.status).toBe(200);
    expect(home.text).toContain('<title>Home</title>');
    expect(home.headers['cache-control']).toBe('no-cache');
    expect((await request(app).get('/safaris')).text).toContain('Safaris');
    const asset = await request(app).get('/assets/index-abc123.js').set('Accept-Encoding', 'br');
    expect(asset.headers['cache-control']).toBe('public, max-age=31536000, immutable');
    expect(asset.headers['content-encoding']).toBe('br');
    const redirect = await request(app).get('/rate-guide');
    expect(redirect.status).toBe(301);
    expect(redirect.headers.location).toBe('/plan-my-safari');
    expect((await request(app).get('/safaris/')).headers.location).toBe('/safaris');
    expect((await request(app).get('/admin/tours')).text).toContain('Shell');
    const missing = await request(app).get('/no-such-page');
    expect(missing.status).toBe(404);
    expect(missing.text).toContain('Not found');
  });

  it('keeps /api working, including the JSON 404', async () => {
    expect((await request(app).get('/api/tours')).status).toBe(200);
    const res = await request(app).get('/api/no-such-route');
    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/json/);
  });
});

describe('share:check', () => {
  const STRONG_SECRET = 'q8Zr2LmX4vNc7TbY1wKs9PdF3hJg6UaE5oRi0Bty';
  const SEED_PASSWORD = 'seeded-dev-password-123';
  const SHARE_PASSWORD = 'share-admin-password-456';
  const DEV_SECRET = 'Dv7Lk2Pq9Xz4Rw1Mn8Bc3Vf6Hj5Gt0YsAe2Ui8Op';
  const SHARE_DB = '/repo/server/prisma/share.db';
  const DEV_DB = '/repo/server/prisma/dev.db';

  type Counts = { tours: number; admins: number; enquiries: number; bookings: number; subscribers: number };
  function inputs(over: { env?: Record<string, string>; free?: number; seededStillWorks?: boolean; databaseFile?: string; counts?: Partial<Counts> } = {}): ShareCheckInputs {
    return {
      // .env.share's own ADMIN_PASSWORD is in the merged environment; the check must ignore it.
      env: { JWT_SECRET: STRONG_SECRET, PREVIEW_PASSWORD, PORT: '4000', ADMIN_PASSWORD: SHARE_PASSWORD, ...over.env },
      devJwtSecret: DEV_SECRET,
      seedAdminPassword: SEED_PASSWORD,
      databaseFile: over.databaseFile ?? SHARE_DB,
      devDatabaseFile: DEV_DB,
      databaseDir: '/repo/server/prisma',
      freeBytes: () => over.free ?? 10 * 1024 ** 3,
      database: {
        migrations: async () => ({ applied: ['m1', 'm2'], expected: ['m1', 'm2'] }),
        counts: async () => ({ tours: 7, admins: 1, enquiries: 0, bookings: 0, subscribers: 0, ...over.counts }),
        adminAcceptsPassword: async (p) => (p === SEED_PASSWORD ? (over.seededStillWorks ?? false) : p === SHARE_PASSWORD),
      },
      fetchTunnels: async () => [{ public_url: PUBLIC_URL, proto: 'https', config: { addr: 'http://localhost:4000' } }],
    };
  }
  const secretsIn = (text: string) => [STRONG_SECRET, SEED_PASSWORD, SHARE_PASSWORD, DEV_SECRET, PREVIEW_PASSWORD, 'short-secret'].filter((s) => text.includes(s));

  it('passes when everything is safe, and prints the public URL', async () => {
    const r = await runShareCheck(inputs());
    expect(r.ok, r.lines.join('\n')).toBe(true);
    expect(r.publicUrl).toBe(PUBLIC_URL);
    expect(r.lines.join('\n')).toContain(PUBLIC_URL);
    expect(secretsIn(r.lines.join('\n'))).toEqual([]);
  });

  it('prints the database file it inspected', async () => {
    const text = (await runShareCheck(inputs())).lines.join('\n');
    expect(text).toContain(`INFO  Database inspected: ${SHARE_DB}`);
  });

  it('fails when the stored admin password is the development password from server/.env', async () => {
    const r = await runShareCheck(inputs({ seededStillWorks: true }));
    expect(r.ok).toBe(false);
    const text = r.lines.join('\n');
    expect(text).toMatch(/FAIL\s+The admin account accepts the development password/);
    expect(text).toContain(`matches the development ADMIN_PASSWORD from server/.env: yes (database: ${SHARE_DB})`);
    expect(text).toContain('npm run share:db -- --reset');
    expect(secretsIn(text)).toEqual([]);
  });

  it('compares with the development password even when .env.share sets its own ADMIN_PASSWORD', async () => {
    const checked: string[] = [];
    const input = inputs();
    input.database.adminAcceptsPassword = async (p) => {
      checked.push(p);
      return p === SHARE_PASSWORD;
    };
    const r = await runShareCheck(input);
    expect(checked).toEqual([SEED_PASSWORD]);
    expect(r.ok, r.lines.join('\n')).toBe(true);
    expect(r.lines.join('\n')).toContain(`matches the development ADMIN_PASSWORD from server/.env: no (database: ${SHARE_DB})`);
  });

  it('prints enquiry, booking and subscriber counts as INFO without failing', async () => {
    const clean = await runShareCheck(inputs());
    expect(clean.lines.join('\n')).toContain('INFO  Demo data: 0 enquiries, 0 bookings, 0 subscribers');
    const used = await runShareCheck(inputs({ counts: { enquiries: 3, bookings: 2, subscribers: 1 } }));
    expect(used.ok).toBe(true);
    expect(used.lines.join('\n')).toContain('INFO  Demo data: 3 enquiries, 2 bookings, 1 subscribers');
  });

  it('fails when pointed at the development database', async () => {
    const r = await runShareCheck(inputs({ databaseFile: DEV_DB }));
    expect(r.ok).toBe(false);
    expect(r.lines.join('\n')).toMatch(/FAIL\s+The preview would use the development database/);
  });

  it('fails for a short JWT secret, the development secret or a placeholder', async () => {
    for (const secret of ['short-secret', DEV_SECRET, 'change-me-change-me-change-me-change-me-00']) {
      const r = await runShareCheck(inputs({ env: { JWT_SECRET: secret } }));
      const text = r.lines.join('\n');
      expect(r.ok, secret).toBe(false);
      expect(text).toMatch(/FAIL\s+JWT_SECRET/);
      expect(secretsIn(text)).toEqual([]);
      expect(text).not.toContain(secret);
    }
  });

  it('fails with less than 2 GB free', async () => {
    const r = await runShareCheck(inputs({ free: MIN_FREE_BYTES - 1 }));
    expect(r.ok).toBe(false);
    expect(r.lines.join('\n')).toMatch(/FAIL\s+Free disk space .* at least 2\.00 GB/);
  });

  it('fails when the database is not migrated or not seeded', async () => {
    const notMigrated = inputs();
    notMigrated.database.migrations = async () => ({ applied: ['m1'], expected: ['m1', 'm2'] });
    expect((await runShareCheck(notMigrated)).lines.join('\n')).toMatch(/FAIL\s+Database is not fully migrated/);
    const empty = inputs();
    empty.database.counts = async () => ({ tours: 0, admins: 0, enquiries: 0, bookings: 0, subscribers: 0 });
    expect((await runShareCheck(empty)).lines.join('\n')).toMatch(/FAIL\s+Database has no tours/);
  });

  it('warns (does not fail) without PREVIEW_PASSWORD', async () => {
    const r = await runShareCheck(inputs({ env: { PREVIEW_PASSWORD: '' } }));
    expect(r.ok).toBe(true);
    expect(r.lines.join('\n')).toMatch(/WARN\s+PREVIEW_PASSWORD is not set/);
  });

  it('fails when ngrok is not running or forwards to another port', async () => {
    const down = inputs();
    down.fetchTunnels = async () => {
      throw new Error('ECONNREFUSED');
    };
    expect((await runShareCheck(down)).lines.join('\n')).toMatch(/FAIL\s+ngrok is not reachable at http:\/\/127\.0\.0\.1:4040/);
    const wrongPort = inputs();
    wrongPort.fetchTunnels = async () => [{ public_url: PUBLIC_URL, config: { addr: 'http://localhost:5173' } }];
    expect((await runShareCheck(wrongPort)).lines.join('\n')).toMatch(/FAIL\s+The ngrok tunnel forwards to/);
  });
});

describe('share:db', () => {
  const DEV = { ADMIN_PASSWORD: 'dev-admin-password-123' };
  const ok = { ADMIN_EMAIL: 'owner@example.test', ADMIN_PASSWORD: 'share-admin-password-456' };
  const refusals = (shareEnv: Record<string, string>, opts: { exists?: boolean; reset?: boolean } = {}) =>
    shareDbRefusals({ shareEnv, devEnv: DEV, exists: opts.exists ?? false, reset: opts.reset ?? false });

  it('goes ahead with a new, long password and no existing share.db', () => {
    expect(refusals(ok)).toEqual([]);
  });

  it('refuses a missing, short or development ADMIN_PASSWORD, and a missing ADMIN_EMAIL', () => {
    expect(refusals({ ADMIN_EMAIL: ok.ADMIN_EMAIL }).join()).toMatch(/ADMIN_PASSWORD is missing/);
    expect(refusals({ ...ok, ADMIN_PASSWORD: 'short-pass' }).join()).toMatch(/shorter than 12 characters/);
    expect(refusals({ ...ok, ADMIN_PASSWORD: DEV.ADMIN_PASSWORD }).join()).toMatch(/is the development password/);
    expect(refusals({ ADMIN_PASSWORD: ok.ADMIN_PASSWORD }).join()).toMatch(/ADMIN_EMAIL is missing/);
  });

  it('refuses to overwrite an existing share.db unless --reset is passed', () => {
    expect(refusals(ok, { exists: true }).join()).toMatch(/already exists.*--reset/);
    expect(refusals(ok, { exists: true, reset: true })).toEqual([]);
  });

  it('never puts a password in its messages', () => {
    const all = [
      ...refusals({ ...ok, ADMIN_PASSWORD: 'short-pass' }),
      ...refusals({ ...ok, ADMIN_PASSWORD: DEV.ADMIN_PASSWORD }, { exists: true }),
    ].join('\n');
    for (const secret of ['short-pass', DEV.ADMIN_PASSWORD, ok.ADMIN_PASSWORD]) expect(all).not.toContain(secret);
  });
});
