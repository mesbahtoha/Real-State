import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * Runs the built site against the built API and a throwaway database.
 * Needs E2E_DATABASE_URL (migrated, with `prisma:seed` and `prisma:seed:demo`) when the servers are not already running.
 */
const API = 'http://localhost:5100/api/v1';
const SITE = 'http://localhost:3100';
const databaseUrl = process.env.E2E_DATABASE_URL ?? '';

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 3,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  timeout: 40_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: SITE, trace: 'on-first-retry', contextOptions: { reducedMotion: 'reduce' },
    // Same software rendering everywhere: several browsers starting on one graphics chip can stall each other.
    launchOptions: { args: ['--disable-gpu', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }, channel: process.env.E2E_CHANNEL },
  projects: [
    { name: 'sign in', testMatch: /auth\.setup/ },
    { name: 'desktop', dependencies: ['sign in'], use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /public\.spec/ },
  ],
  webServer: [
    {
      command: 'npm start',
      cwd: '../backend',
      url: 'http://localhost:5100/health',
      reuseExistingServer: !process.env.CI,
      env: {
        NODE_ENV: 'production', PORT: '5100', DATABASE_URL: databaseUrl, FRONTEND_URL: SITE, TRUST_PROXY: '0', RATE_LIMIT_MAX: '100000',
        JWT_SECRET: 'only-for-end-to-end-tests-0123456789abcdef',
        // Blank on purpose: tests must never upload to a real account.
        CLOUDINARY_CLOUD_NAME: '', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '',
        UPLOAD_DIR: path.resolve('test-results/uploads'),
      },
    },
    {
      command: 'npx next start -p 3100',
      url: SITE,
      reuseExistingServer: !process.env.CI,
      env: { NEXT_PUBLIC_API_URL: API, NEXT_PUBLIC_SITE_URL: SITE },
    },
  ],
});
