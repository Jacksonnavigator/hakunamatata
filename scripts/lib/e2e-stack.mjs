// Starts private API (and client) processes for e2e suites and the prerenderer, so a dev-server restart can
// never hit a running suite or build. The API runs without --watch on its own port; for e2e, a Vite
// instance on another port proxies /api to it. API output (including the log mailer's emails) goes
// to a file the caller can read.
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { parseEnv } from 'node:util';

const root = fileURLToPath(new URL('../..', import.meta.url));
const serverDir = join(root, 'server');

// ---------- e2e database ----------
// Every e2e stack runs on its own freshly migrated and seeded SQLite database in a temporary
// directory (hmt-e2e-db-*), never on the development database from server/.env. The directory is
// deleted when the stack stops or the process exits; leftovers of killed runs are swept after 30 min.
const DB_PREFIX = 'hmt-e2e-db-';
const pause = new Int32Array(new SharedArrayBuffer(4));
function removeDir(dir) {
  for (let i = 0; i < 25 && existsSync(dir); i++) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      /* the API process may still hold the file for a moment */
    }
    if (existsSync(dir)) Atomics.wait(pause, 0, 0, 200);
  }
}

function sweepStaleDatabases() {
  for (const d of readdirSync(tmpdir(), { withFileTypes: true })) {
    if (!d.isDirectory() || !d.name.startsWith(DB_PREFIX)) continue;
    const dir = join(tmpdir(), d.name);
    try {
      if (Date.now() - statSync(dir).mtimeMs > 30 * 60 * 1000) removeDir(dir);
    } catch {
      /* gone already */
    }
  }
}

/**
 * Creates, migrates and seeds a temporary database. The admin account is seeded from ADMIN_EMAIL /
 * ADMIN_PASSWORD (shell, else server/.env), the credentials e2e-admin signs in with; they are never printed.
 * Returns { url, dir, remove }.
 */
export function createE2eDatabase() {
  sweepStaleDatabases();
  const dir = mkdtempSync(join(tmpdir(), DB_PREFIX));
  const remove = () => removeDir(dir);
  process.on('exit', remove);
  const url = `file:${join(dir, 'e2e.db').replace(/\\/g, '/')}`;
  const dotenv = existsSync(join(serverDir, '.env')) ? parseEnv(readFileSync(join(serverDir, '.env'), 'utf8')) : {};
  const env = {
    ...process.env,
    DATABASE_URL: url,
    ADMIN_EMAIL: process.env.ADMIN_EMAIL || dotenv.ADMIN_EMAIL || 'admin@example.test',
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || dotenv.ADMIN_PASSWORD || 'e2e-admin-password-123',
  };
  const prismaCli = createRequire(join(serverDir, 'package.json')).resolve('prisma/build/index.js');
  try {
    execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], { cwd: serverDir, env, stdio: 'pipe' });
    execFileSync(process.execPath, ['prisma/seed.ts'], { cwd: serverDir, env, stdio: 'pipe' });
  } catch (err) {
    remove();
    throw new Error(`[e2e-stack] could not create the e2e database: ${String(err.stderr ?? err.message).slice(0, 500)}`);
  }
  return { url, dir, remove };
}
const API_PORT = Number(process.env.E2E_API_PORT ?? 4100);
const CLIENT_PORT = Number(process.env.E2E_CLIENT_PORT ?? 5273);

async function waitFor(url, what, proc, timeoutMs = 60_000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (proc.exitCode !== null) throw new Error(`[stack] ${what} exited early with code ${proc.exitCode}`);
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`[stack] ${what} did not start within ${timeoutMs / 1000}s (${url})`);
}

function kill(proc) {
  if (!proc || proc.exitCode !== null) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  else proc.kill('SIGTERM');
}

/**
 * Start the API alone (no --watch) on `port`. Returns { url, log, stop }.
 * @param {{ port: number, name: string, env?: Record<string, string> }} opts
 */
export async function startApi({ port, name, env = {} }) {
  const logDir = join(root, 'tmp', 'e2e-output');
  mkdirSync(logDir, { recursive: true });
  const log = join(logDir, `${name}-api.log`);
  const out = openSync(log, 'w');
  const api = spawn(process.execPath, ['--env-file-if-exists=.env', 'src/index.ts'], {
    cwd: join(root, 'server'),
    // --env-file does not override variables already set, so these win over server/.env.
    env: { ...process.env, PORT: String(port), ...env },
    stdio: ['ignore', out, out],
  });
  let stopped = false;
  const stop = () => {
    if (stopped) return;
    stopped = true;
    kill(api);
    try {
      closeSync(out);
    } catch {
      /* already closed */
    }
  };
  process.on('exit', stop);
  const url = `http://localhost:${port}`;
  try {
    await waitFor(`${url}/api/health`, `API (log: ${log})`, api);
  } catch (err) {
    stop();
    throw err;
  }
  return { url, log, stop };
}

/**
 * Start the API + a client (Vite dev server, or the production build with E2E_DIST=1) for an e2e suite.
 * Returns { base, apiLog, stop }.
 * @param {string} name used for the log file name under tmp/e2e-output
 */
export async function startStack(name) {
  const base = `http://localhost:${CLIENT_PORT}`;
  const db = createE2eDatabase();
  console.log(`[e2e-stack] fresh seeded database ${db.dir} (deleted when the stack stops)`);
  // E2E_SHARE=1: the single-origin preview server of npm run share (one process serves client/dist
  // and /api, production mode, PREVIEW_MODE on), without a tunnel.
  if (process.env.E2E_SHARE === '1') {
    const single = await startApi({
      port: CLIENT_PORT,
      name,
      env: {
        DATABASE_URL: db.url,
        // Production's 300 API requests per 15 minutes is too low for a full crawl from one IP.
        API_RATE_LIMIT: process.env.API_RATE_LIMIT || '10000',
        NODE_ENV: 'production',
        PREVIEW_MODE: 'true',
        CLIENT_DIST_DIR: join(root, 'client', 'dist'),
        MAIL_TRANSPORT: 'log',
        PAYMENTS_ENABLED: 'false',
        SHOW_PRICES: '',
        SHOW_SAMPLE_REVIEWS: 'false',
        SHOW_DRAFT_LABELS: 'false',
        CLIENT_ORIGIN: base,
        SITE_URL: base,
        WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || '+255 700 000 000',
      },
    });
    console.log(`[e2e-stack] single-origin share server on :${CLIENT_PORT} (client/dist + /api, production, PREVIEW_MODE), log ${single.log}`);
    const stopSingle = () => {
      single.stop();
      db.remove();
    };
    return { base, apiLog: single.log, stop: stopSingle };
  }
  // WHATSAPP_NUMBER falls back to the documented example number so the WhatsApp button renders.
  const api = await startApi({
    port: API_PORT,
    name,
    env: {
      DATABASE_URL: db.url,
      MAIL_TRANSPORT: 'log',
      CLIENT_ORIGIN: base,
      SITE_URL: base,
      WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || '+255 700 000 000',
    },
  });
  // E2E_DIST=1: serve the production build (prerendered client/dist) instead of the Vite dev server.
  const fromDist = process.env.E2E_DIST === '1';
  const clientArgs = fromDist
    ? [join(root, 'scripts/serve-dist.mjs'), `--port=${CLIENT_PORT}`, `--api=${api.url}`]
    : [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(CLIENT_PORT), '--strictPort'];
  const client = spawn(process.execPath, clientArgs, {
    cwd: join(root, 'client'),
    env: { ...process.env, API_PROXY_TARGET: api.url },
    stdio: 'ignore',
  });
  const stop = () => {
    kill(client);
    api.stop();
    db.remove();
  };
  process.on('exit', stop);
  try {
    await waitFor(`${base}/`, 'client', client);
  } catch (err) {
    stop();
    throw err;
  }
  console.log(`[e2e-stack] API on :${API_PORT} (no watch), client on :${CLIENT_PORT} (${fromDist ? 'production build, serve-dist' : 'Vite dev server'}), API log ${api.log}`);
  return { base, apiLog: api.log, stop };
}
