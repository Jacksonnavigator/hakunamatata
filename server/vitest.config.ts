import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.test.ts'],
    globalSetup: ['test/global-setup.ts'],
    env: {
      NODE_ENV: 'test',
      CLIENT_ORIGIN: 'http://localhost:5173',
      JWT_SECRET: 'test-only-secret-not-used-in-any-environment-000',
      DATABASE_URL: 'file:./test.db',
    },
  },
});
