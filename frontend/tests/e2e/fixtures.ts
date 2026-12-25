import { expect, test as base } from '@playwright/test';

export const ADMIN = { email: process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com', password: process.env.E2E_ADMIN_PASSWORD ?? 'Demo-Admin-123' };

/** Every test also fails on any console error or uncaught exception, unless it expects one. */
export const test = base.extend<{ allowedErrors: RegExp[]; consoleGuard: void }>({
  allowedErrors: [[], { option: true }],
  consoleGuard: [
    async ({ page, allowedErrors }, use) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await use();
      expect(errors.filter((e) => !allowedErrors.some((ok) => ok.test(e)))).toEqual([]);
    },
    { auto: true },
  ],
});

/** Saved by auth.setup.ts, so signed-in tests start signed in. */
export const SESSION = 'test-results/session.json';

export { expect };
