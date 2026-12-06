// Builds a fresh, migrated and seeded SQLite database for this test run in a temporary directory
// (HMT_TEST_DB_DIR, created by vitest.config.ts), and deletes it when the run ends. The development
// database (DATABASE_URL in server/.env) is never opened.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

export default function setup(): () => void {
  const dir = process.env.HMT_TEST_DB_DIR;
  if (!dir) throw new Error('HMT_TEST_DB_DIR is not set (vitest.config.ts creates it)');
  const env = {
    ...process.env,
    DATABASE_URL: `file:${join(dir, 'test.db').replace(/\\/g, '/')}`,
    ADMIN_EMAIL: 'admin@example.test',
    ADMIN_PASSWORD: 'test-admin-password-123',
    BCRYPT_COST: '4',
  };
  const prismaCli = require.resolve('prisma/build/index.js');
  execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], { cwd: serverDir, env, stdio: 'pipe' });
  execFileSync(process.execPath, ['prisma/seed.ts'], { cwd: serverDir, env, stdio: 'pipe' });

  return () => {
    for (let i = 0; i < 20; i++) {
      try {
        rmSync(dir, { recursive: true, force: true });
        return;
      } catch {
        // The query engine may still hold the file for a moment on Windows.
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 200);
      }
    }
    console.warn(`[test] could not delete the temporary test database at ${dir}`);
  };
}
