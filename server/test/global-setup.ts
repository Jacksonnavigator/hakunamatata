// Builds a fresh, migrated and seeded SQLite test database before the suite runs.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const serverDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);

export default function setup(): void {
  const env = {
    ...process.env,
    DATABASE_URL: 'file:./test.db',
    ADMIN_EMAIL: 'admin@example.test',
    ADMIN_PASSWORD: 'test-admin-password-123',
  };
  for (const f of ['test.db', 'test.db-journal']) rmSync(join(serverDir, 'prisma', f), { force: true });

  const prismaCli = require.resolve('prisma/build/index.js');
  execFileSync(process.execPath, [prismaCli, 'migrate', 'deploy'], { cwd: serverDir, env, stdio: 'pipe' });
  execFileSync(process.execPath, ['prisma/seed.ts'], { cwd: serverDir, env, stdio: 'pipe' });
}
