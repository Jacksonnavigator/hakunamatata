// Minimal Chrome DevTools Protocol client (Node's built-in WebSocket, no npm dependencies).
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- temporary Chrome profiles ----------
// Every launch gets a fresh profile directory named hmt-cdp-* (only these scripts use that prefix).
// It is deleted on close() and also when the process ends any other way: normal exit, an uncaught
// error, a failed check, Ctrl+C or SIGTERM. Leftovers from runs that were killed outright are swept
// at the next launch.
const PROFILE_PREFIX = 'hmt-cdp-';
const STALE_MS = 30 * 60 * 1000;
const live = new Map(); // profile dir -> chrome process

function killTree(proc) {
  if (!proc || proc.exitCode !== null || proc.signalCode !== null) return;
  if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' });
  else proc.kill('SIGKILL');
}

const pause = new Int32Array(new SharedArrayBuffer(4));
/** Synchronous (usable in an exit handler): Chrome's child processes can hold files for a moment after taskkill. */
function removeProfile(dir) {
  for (let i = 0; i < 25 && existsSync(dir); i++) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      /* still locked */
    }
    if (existsSync(dir)) Atomics.wait(pause, 0, 0, 200);
  }
}

function cleanupAll() {
  for (const [dir, proc] of live) {
    killTree(proc);
    removeProfile(dir);
  }
  live.clear();
}

let handlersInstalled = false;
function installExitHandlers() {
  if (handlersInstalled) return;
  handlersInstalled = true;
  process.on('exit', cleanupAll); // also runs after an uncaught exception or process.exit()
  for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.on(sig, () => {
      cleanupAll();
      process.exit(sig === 'SIGINT' ? 130 : 143);
    });
  }
}

/** Removes hmt-cdp-* profile directories older than 30 minutes (left by crashed or killed runs). */
export function sweepStaleProfiles(roots = [tmpdir(), 'E:/temp', 'E:/temp/tmp']) {
  const removed = [];
  for (const root of new Set(roots)) {
    if (!existsSync(root)) continue;
    let entries = [];
    try {
      entries = readdirSync(root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const d of entries) {
      if (!d.isDirectory() || !d.name.startsWith(PROFILE_PREFIX)) continue;
      const dir = join(root, d.name);
      if (live.has(dir)) continue;
      try {
        if (Date.now() - statSync(dir).mtimeMs < STALE_MS) continue; // may belong to a run in progress
      } catch {
        continue;
      }
      removeProfile(dir);
      if (!existsSync(dir)) removed.push(dir);
    }
  }
  return removed;
}

export function findChrome() {
  const path =
    process.env.CHROME_PATH ??
    [
      'C:/Program Files/Google/Chrome/Application/chrome.exe',
      'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
      '/usr/bin/google-chrome',
      '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    ].find(existsSync);
  if (!path) throw new Error('Chrome not found; set CHROME_PATH');
  return path;
}

/**
 * Launches headless Chrome and returns a page session with:
 * send(method, params), on(listener), evaluate(expr), load(url, opts), close().
 * Console errors/warnings, exceptions, failed requests and HTTP >= 400 are collected in `problems`.
 */
export async function launchPage() {
  installExitHandlers();
  sweepStaleProfiles();
  const profile = mkdtempSync(join(tmpdir(), PROFILE_PREFIX));
  const port = 9300 + Math.floor(Math.random() * 500);
  const proc = spawn(findChrome(), [
    '--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--hide-scrollbars', 'about:blank',
  ], { stdio: 'ignore' });
  live.set(profile, proc);

  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      target = list.find((t) => t.type === 'page');
    } catch { /* not up yet */ }
  }
  if (!target) {
    killTree(proc);
    removeProfile(profile);
    live.delete(profile);
    throw new Error('Could not connect to Chrome');
  }

  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let nextId = 1;
  const pending = new Map();
  const listeners = new Set();
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
    } else if (msg.method) for (const l of listeners) l(msg);
  };
  // If the browser connection drops, fail loudly instead of leaving awaits hanging forever.
  ws.onclose = () => {
    for (const { reject } of pending.values()) reject(new Error('CDP connection closed (browser exited?)'));
    pending.clear();
  };
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const session = {
    problems: [],
    inflight: new Set(),
    lastNetwork: Date.now(),
    send,
    on: (fn) => listeners.add(fn),
  };

  const text = (args) => args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 300);
  listeners.add(({ method, params }) => {
    if (method === 'Runtime.consoleAPICalled' && ['error', 'assert', 'warning'].includes(params.type)) {
      session.problems.push(`console.${params.type === 'warning' ? 'warn' : params.type}: ${text(params.args)}`);
    } else if (method === 'Runtime.exceptionThrown') {
      session.problems.push(`exception: ${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`.slice(0, 300));
    } else if (method === 'Log.entryAdded' && params.entry.level === 'error') {
      session.problems.push(`log: ${params.entry.text} ${params.entry.url ?? ''}`.slice(0, 300));
    } else if (method === 'Network.requestWillBeSent') {
      session.inflight.add(params.requestId);
      session.lastNetwork = Date.now();
    } else if (method === 'Network.loadingFinished' || method === 'Network.loadingFailed') {
      session.inflight.delete(params.requestId);
      session.lastNetwork = Date.now();
      if (method === 'Network.loadingFailed' && !params.canceled) session.problems.push(`request failed: ${params.errorText}`);
    } else if (method === 'Network.responseReceived' && params.response.status >= 400) {
      session.problems.push(`HTTP ${params.response.status}: ${params.response.url}`);
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Network.enable');

  session.evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(`evaluate failed: ${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`);
    return r.result.value;
  };

  /** Waits until the network is idle and the page is rendered (no skeletons, an <h1> present). */
  session.waitReady = async (timeout = 20000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      await sleep(150);
      if (session.inflight.size > 0 || Date.now() - session.lastNetwork < 600) continue;
      const ready = await session.evaluate(
        `document.readyState === 'complete' && !document.querySelector('[aria-busy="true"]') && !!document.querySelector('main h1')`,
      );
      if (ready) return true;
    }
    return false;
  };

  session.load = async (url, { width = 1440, resetProblems = true } = {}) => {
    await send('Emulation.setDeviceMetricsOverride', { width, height: width < 768 ? 812 : 900, deviceScaleFactor: 1, mobile: width < 768 });
    if (resetProblems) session.problems = [];
    session.inflight = new Set();
    await send('Page.navigate', { url });
    await session.waitReady();
    await sleep(150);
  };

  session.close = async () => {
    ws.close();
    killTree(proc);
    await sleep(300);
    removeProfile(profile);
    live.delete(profile);
  };

  return session;
}
