import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/global-setup.ts'],
    // Test files share one SQLite database; run them one at a time so counts are deterministic.
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      CLIENT_ORIGIN: 'http://localhost:5173',
      JWT_SECRET: 'test-only-secret-not-used-in-any-environment-000',
      DATABASE_URL: 'file:./test.db',
      OWNER_EMAIL: 'owner@example.test',
      SITE_URL: 'http://localhost:5173',
      MAIL_TRANSPORT: 'log',
      PAYMENTS_ENABLED: 'false',
      // The suites cover the full priced site (SHOW_PRICES=true restores it). Quote mode, the
      // production default, is covered by test/quote-mode.test.ts with SHOW_PRICES=false.
      SHOW_PRICES: 'true',
      // Low bcrypt work factor so admin login/password tests are fast (production enforces 10 or more).
      BCRYPT_COST: '4',
    },
  },
});
