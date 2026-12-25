import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/global-setup.ts'],
    setupFiles: ['tests/setup.ts'],
    // Each worker has its own database schema, so test files can run side by side.
    maxWorkers: 3,
    testTimeout: 15000,
    hookTimeout: 30000,
  },
});
