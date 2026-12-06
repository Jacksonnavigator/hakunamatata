// Starts private API (and client) processes for e2e suites and the prerenderer, so a dev-server restart can
// never hit a running suite or build. The API runs without --watch on its own port; for e2e, a Vite
// instance on another port proxies /api to it. API output (including the log mailer's emails) goes
// to a file the caller can read.
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, openSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../..', import.meta.url));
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
  // E2E_SHARE=1: the single-origin preview server of npm run share (one process serves client/dist
  // and /api, production mode, PREVIEW_MODE on), without a tunnel.
  if (process.env.E2E_SHARE === '1') {
    const single = await startApi({
      port: CLIENT_PORT,
      name,
      env: {
        NODE_ENV: 'production',
        PREVIEW_MODE: 'true',
        CLIENT_DIST_DIR: join(root, 'client', 'dist'),
        MAIL_TRANSPORT: 'log',
        PAYMENTS_ENABLED: 'false',
        SHOW_PRICES: '',
        SHOW_SAMPLE_REVIEWS: 'true',
        CLIENT_ORIGIN: base,
        SITE_URL: base,
        WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || '+255 700 000 000',
      },
    });
    console.log(`[e2e-stack] single-origin share server on :${CLIENT_PORT} (client/dist + /api, production, PREVIEW_MODE), log ${single.log}`);
    return { base, apiLog: single.log, stop: single.stop };
  }
  // WHATSAPP_NUMBER falls back to the documented example number so the WhatsApp button renders.
  const api = await startApi({
    port: API_PORT,
    name,
    env: {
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
