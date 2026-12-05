// Starts a private API + client pair for an e2e suite, so a dev-server restart can never hit a running suite.
// The API runs without --watch on its own port; a Vite instance on another port proxies /api to it.
// API output (including the log mailer's emails) goes to a file the suite can read.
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
    if (proc.exitCode !== null) throw new Error(`[e2e-stack] ${what} exited early with code ${proc.exitCode}`);
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      /* not up yet */
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`[e2e-stack] ${what} did not start within ${timeoutMs / 1000}s (${url})`);
}

function kill(proc) {
  if (!proc || proc.exitCode !== null) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  else proc.kill('SIGTERM');
}

/**
 * Start the stack. Returns { base, apiLog, stop }.
 * @param {string} name used for the log file name under tmp/e2e-output
 */
export async function startStack(name) {
  const logDir = join(root, 'tmp', 'e2e-output');
  mkdirSync(logDir, { recursive: true });
  const apiLog = join(logDir, `${name}-api.log`);
  const out = openSync(apiLog, 'w');
  const base = `http://localhost:${CLIENT_PORT}`;

  const api = spawn(process.execPath, ['--env-file-if-exists=.env', 'src/index.ts'], {
    cwd: join(root, 'server'),
    // --env-file does not override variables already set, so these win over server/.env.
    // WHATSAPP_NUMBER falls back to the documented example number so the WhatsApp button renders.
    env: {
      ...process.env,
      PORT: String(API_PORT),
      MAIL_TRANSPORT: 'log',
      CLIENT_ORIGIN: base,
      SITE_URL: base,
      WHATSAPP_NUMBER: process.env.WHATSAPP_NUMBER || '+255 700 000 000',
    },
    stdio: ['ignore', out, out],
  });
  const client = spawn(process.execPath, [join(root, 'node_modules/vite/bin/vite.js'), '--port', String(CLIENT_PORT), '--strictPort'], {
    cwd: join(root, 'client'),
    env: { ...process.env, API_PROXY_TARGET: `http://localhost:${API_PORT}` },
    stdio: 'ignore',
  });

  const stop = () => {
    kill(client);
    kill(api);
    try {
      closeSync(out);
    } catch {
      /* already closed */
    }
  };
  process.on('exit', stop);
  try {
    await waitFor(`http://localhost:${API_PORT}/api/health`, 'API', api);
    await waitFor(`${base}/`, 'client', client);
  } catch (err) {
    stop();
    throw err;
  }
  console.log(`[e2e-stack] API on :${API_PORT} (no watch), client on :${CLIENT_PORT}, API log ${apiLog}`);
  return { base, apiLog, stop };
}
