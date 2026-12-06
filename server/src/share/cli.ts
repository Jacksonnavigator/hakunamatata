// npm run share:check  -> safety checks only (read-only)
// npm run share        -> checks, then build with SITE_URL = the ngrok URL, then serve the whole site
//                         (prerendered client + API) on one port. Does not start ngrok.
// See docs/share-with-client.md.
//
// Settings, highest priority first: the shell environment, server/.env.share, server/.env.
// The preview-safety settings below are always forced, whatever those files say.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statfsSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { runShareCheck, type Tunnel } from './check.ts';

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const rootDir = resolve(serverDir, '..');
const NGROK_API = 'http://127.0.0.1:4040/api/tunnels';

const readEnvFile = (file: string): Record<string, string> => (existsSync(file) ? (parseEnv(readFileSync(file, 'utf8')) as Record<string, string>) : {});

/** Values the preview always runs with (docs/share-with-client.md, "What share sets for you"). */
const FORCED = {
  NODE_ENV: 'production',
  MAIL_TRANSPORT: 'log',
  PAYMENTS_ENABLED: 'false',
  SHOW_PRICES: '',
  SHOW_SAMPLE_REVIEWS: 'true',
  PREVIEW_MODE: 'true',
} as const;

function shareEnvironment() {
  const dev = readEnvFile(join(serverDir, '.env'));
  const share = readEnvFile(join(serverDir, '.env.share'));
  const fromShell = Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== undefined)) as Record<string, string>;
  const env: Record<string, string | undefined> = { ...dev, ...share, ...fromShell };
  const overridden = Object.entries(FORCED)
    .filter(([k, v]) => env[k] !== undefined && env[k] !== '' && env[k] !== v)
    .map(([k]) => k);
  Object.assign(env, FORCED);
  env.CLIENT_DIST_DIR = join(rootDir, 'client', 'dist');
  env.PORT ||= '4000';
  return { env, dev, overridden };
}

/** The SQLite file DATABASE_URL points to (relative file: URLs are relative to server/prisma). */
function databaseFile(url: string | undefined): string | undefined {
  if (!url?.startsWith('file:')) return undefined;
  const file = url.slice('file:'.length).split('?')[0] ?? '';
  return isAbsolute(file) ? file : resolve(serverDir, 'prisma', file);
}

async function fetchTunnels(): Promise<Tunnel[]> {
  const res = await fetch(NGROK_API, { signal: AbortSignal.timeout(3000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const body = (await res.json()) as { tunnels?: Tunnel[] };
  return body.tunnels ?? [];
}

async function check() {
  const { env, dev, overridden } = shareEnvironment();
  if (!env.DATABASE_URL) {
    console.error('[share] DATABASE_URL is not set (server/.env).');
    return { ok: false as const, env };
  }
  process.env.DATABASE_URL = env.DATABASE_URL;
  const { PrismaClient } = await import('@prisma/client');
  const bcrypt = (await import('bcrypt')).default;
  const prisma = new PrismaClient();
  try {
    const result = await runShareCheck({
      env,
      devJwtSecret: dev.JWT_SECRET,
      seedAdminPassword: dev.ADMIN_PASSWORD,
      databaseFile: databaseFile(env.DATABASE_URL) ?? `(not a file: DATABASE_URL is not a file: URL)`,
      databaseDir: dirname(databaseFile(env.DATABASE_URL) ?? join(serverDir, 'x')),
      freeBytes: (dir) => {
        const s = statfsSync(dir);
        return s.bavail * s.bsize;
      },
      database: {
        migrations: async () => {
          const rows = await prisma.$queryRawUnsafe<{ migration_name: string }[]>(
            'SELECT migration_name FROM _prisma_migrations WHERE finished_at IS NOT NULL AND rolled_back_at IS NULL',
          );
          const dir = join(serverDir, 'prisma', 'migrations');
          const expected = readdirSync(dir, { withFileTypes: true })
            .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, 'migration.sql')))
            .map((d) => d.name);
          return { applied: rows.map((r) => r.migration_name), expected };
        },
        counts: async () => ({ tours: await prisma.tour.count(), admins: await prisma.adminUser.count() }),
        adminAcceptsPassword: async (password) => {
          for (const a of await prisma.adminUser.findMany({ select: { passwordHash: true } })) {
            if (await bcrypt.compare(password, a.passwordHash)) return true;
          }
          return false;
        },
      },
      fetchTunnels,
    });
    console.log('[share] Preview safety checks:');
    for (const line of result.lines) console.log(line);
    if (overridden.length) console.log(`  NOTE  Always forced for the preview, so your value is ignored: ${overridden.join(', ')}`);
    if (!result.ok) console.error('\n[share] Not safe to share yet: fix the FAIL lines above.');
    else console.log('\n[share] All required checks passed.');
    return { ok: result.ok, env, publicUrl: result.publicUrl };
  } finally {
    await prisma.$disconnect();
  }
}

function run(command: string, args: string[], cwd: string, env: Record<string, string | undefined>): Promise<number> {
  return new Promise((resolveRun) => {
    const child = spawn(command, args, { cwd, env: env as NodeJS.ProcessEnv, stdio: 'inherit', shell: command === 'npm' && process.platform === 'win32' });
    child.on('exit', (code) => resolveRun(code ?? 1));
  });
}

async function share() {
  const checked = await check();
  if (!checked.ok || !checked.publicUrl) {
    process.exitCode = 1;
    return;
  }
  const url = checked.publicUrl;
  // The prerender bakes SITE_URL into every page; the admin CSRF check needs CLIENT_ORIGIN to match.
  const env: Record<string, string | undefined> = { ...checked.env, SITE_URL: url, CLIENT_ORIGIN: url };
  console.log(`\n[share] Building the site for ${url} (prerender, sitemap, price scan) ...`);
  const built = await run('npm', ['run', 'build'], rootDir, env);
  if (built !== 0) {
    console.error('[share] Build failed: nothing was started.');
    process.exitCode = 1;
    return;
  }
  console.log('\n----------------------------------------------------------------');
  console.log(`  Preview: ${url}`);
  console.log(
    env.PREVIEW_PASSWORD
      ? '  Password: the PREVIEW_PASSWORD from server/.env.share (send it separately; any user name works)'
      : '  No PREVIEW_PASSWORD set: anyone with the link can open it.',
  );
  console.log('  Emails are logged, not sent. Search engines are told not to index it.');
  console.log('  Ctrl+C to stop');
  console.log('----------------------------------------------------------------\n');
  const code = await run(process.execPath, ['dist/index.js'], serverDir, env);
  process.exitCode = code;
}

const mode = process.argv[2];
if (mode === 'check') {
  const r = await check();
  if (!r.ok) process.exitCode = 1;
} else if (mode === 'start') {
  await share();
} else {
  console.error('Usage: node server/src/share/cli.ts check|start');
  process.exitCode = 1;
}
