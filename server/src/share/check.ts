// Safety checks before sharing a preview from this PC (npm run share:check, docs/share-with-client.md).
// Read-only. The inputs are injected so every unsafe condition can be tested; messages never contain
// a secret value, only what is wrong and how to fix it.

export const MIN_FREE_BYTES = 2 * 1024 ** 3; // 2 GB
const TEST_JWT_SECRET = 'test-only-secret-not-used-in-any-environment-000';
const PLACEHOLDER = /change[-_ ]?me|example|placeholder|your[-_ ]?secret|dev[-_ ]?secret|^secret|password/i;

export interface Tunnel {
  public_url: string;
  proto?: string;
  config?: { addr?: string };
}

export interface ShareCheckInputs {
  /** The environment the preview will run with. */
  env: Record<string, string | undefined>;
  /** JWT_SECRET of the development setup (server/.env), to make sure sharing does not reuse it. */
  devJwtSecret?: string;
  /** ADMIN_PASSWORD read directly from server/.env (the development password), whatever .env.share says. */
  seedAdminPassword?: string;
  /** The database file the checks read (printed, so a check of the wrong database is obvious). */
  databaseFile: string;
  /** The development database file (DATABASE_URL in server/.env); the preview must not use it. */
  devDatabaseFile?: string;
  /** Where the database file lives (for the disk-space check). */
  databaseDir: string;
  freeBytes: (dir: string) => number;
  database: {
    /** Migration names applied (finished, not rolled back) and the names in prisma/migrations. */
    migrations: () => Promise<{ applied: string[]; expected: string[] }>;
    counts: () => Promise<{ tours: number; admins: number; enquiries: number; bookings: number; subscribers: number }>;
    /** True if any admin account still accepts the given password. */
    adminAcceptsPassword: (password: string) => Promise<boolean>;
  };
  fetchTunnels: () => Promise<Tunnel[]>;
}

export interface ShareCheckResult {
  ok: boolean;
  lines: string[];
  publicUrl?: string;
}

const gb = (bytes: number) => `${(bytes / 1024 ** 3).toFixed(2)} GB`;

export async function runShareCheck(input: ShareCheckInputs): Promise<ShareCheckResult> {
  const lines: string[] = [];
  let ok = true;
  const pass = (msg: string) => lines.push(`  OK    ${msg}`);
  const warn = (msg: string) => lines.push(`  WARN  ${msg}`);
  const fail = (msg: string) => {
    ok = false;
    lines.push(`  FAIL  ${msg}`);
  };
  const { env } = input;
  const info = (msg: string) => lines.push(`  INFO  ${msg}`);
  info(`Database inspected: ${input.databaseFile}`);
  if (input.devDatabaseFile && input.devDatabaseFile.toLowerCase() === input.databaseFile.toLowerCase()) {
    fail('The preview would use the development database. Set DATABASE_URL=file:./share.db in server/.env.share and run: npm run share:db');
  }

  // 1. Disk space on the drive holding the database.
  try {
    const free = input.freeBytes(input.databaseDir);
    if (free < MIN_FREE_BYTES) fail(`Free disk space where the database lives is ${gb(free)}; at least ${gb(MIN_FREE_BYTES)} is needed. Free some space first.`);
    else pass(`Free disk space where the database lives: ${gb(free)}`);
  } catch (e) {
    fail(`Could not read free disk space (${(e as Error).message}).`);
  }

  // 2. Database migrated and seeded.
  let databaseOk = false;
  try {
    const { applied, expected } = await input.database.migrations();
    const missing = expected.filter((m) => !applied.includes(m));
    if (missing.length) fail(`Database is not fully migrated (${missing.length} migration(s) not applied). Run: npx prisma migrate deploy`);
    else {
      const { tours, admins, enquiries, bookings, subscribers } = await input.database.counts();
      info(`Demo data: ${enquiries} enquiries, ${bookings} bookings, ${subscribers} subscribers`);
      if (tours === 0) fail('Database has no tours: it has not been created. Run: npm run share:db');
      else if (admins === 0) fail('Database has no admin account. Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env.share and run: npm run share:db -- --reset');
      else {
        databaseOk = true;
        pass(`Database migrated (${applied.length} migrations) and seeded (${tours} tours, ${admins} admin account(s))`);
      }
    }
  } catch (e) {
    fail(`Could not read the database (${(e as Error).message.split('\n')[0]}). Check DATABASE_URL, then run: npx prisma migrate deploy`);
  }

  // 3. JWT secret: long, and not the development or test value.
  const jwt = env.JWT_SECRET ?? '';
  if (jwt.length < 32) fail('JWT_SECRET is missing or shorter than 32 characters. Put a new random value in server/.env.share (see docs/share-with-client.md).');
  else if (jwt === TEST_JWT_SECRET || (input.devJwtSecret && jwt === input.devJwtSecret)) {
    fail('JWT_SECRET is the development value from server/.env. Put a different random value in server/.env.share.');
  } else if (PLACEHOLDER.test(jwt) || new Set(jwt).size < 10) fail('JWT_SECRET looks like a placeholder. Put a new random value in server/.env.share.');
  else pass('JWT_SECRET is set, long enough and not the development value');

  // 4. The admin password must not be the development password (server/.env, read directly).
  if (databaseOk) {
    if (!input.seedAdminPassword) {
      warn('ADMIN_PASSWORD is not in server/.env, so the development password cannot be compared.');
    } else if (await input.database.adminAcceptsPassword(input.seedAdminPassword)) {
      info(`Stored admin password matches the development ADMIN_PASSWORD from server/.env: yes (database: ${input.databaseFile})`);
      fail(
        'The admin account accepts the development password (ADMIN_PASSWORD in server/.env). Put a different ADMIN_PASSWORD in server/.env.share ' +
          'and recreate the sharing database: npm run share:db -- --reset',
      );
    } else {
      info(`Stored admin password matches the development ADMIN_PASSWORD from server/.env: no (database: ${input.databaseFile})`);
      pass('Admin password is not the development password');
    }
  }

  // 5. Optional password gate for the whole preview.
  if (env.PREVIEW_PASSWORD) pass('PREVIEW_PASSWORD is set: visitors need the password');
  else warn('PREVIEW_PASSWORD is not set: anyone with the link can open the preview. Set it in server/.env.share.');

  // 6. The tunnel: ngrok's local API reports the public https URL.
  let publicUrl: string | undefined;
  try {
    const tunnels = await input.fetchTunnels();
    const https = tunnels.find((t) => t.public_url?.startsWith('https://'));
    if (!https) fail('ngrok is running but reports no https tunnel. Start it with: ngrok http 4000');
    else {
      publicUrl = https.public_url.replace(/\/$/, '');
      const port = String(env.PORT || 4000);
      const addr = https.config?.addr ?? '';
      if (addr && !new RegExp(`(^|:)${port}$`).test(addr)) fail(`The ngrok tunnel forwards to ${addr}, but the preview runs on port ${port}. Restart it with: ngrok http ${port}`);
      else pass(`ngrok tunnel: ${publicUrl}`);
    }
  } catch {
    fail('ngrok is not reachable at http://127.0.0.1:4040/api/tunnels. Start the tunnel first: ngrok http 4000');
  }

  return { ok, lines, publicUrl };
}
