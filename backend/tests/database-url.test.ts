import { expect, it } from 'vitest';
import { patientUrl } from '../src/config/database';

it('limits every wait, and lets DATABASE_URL only shorten it', () => {
  const limits = 'connect_timeout=12&pool_timeout=12&socket_timeout=8';
  expect(patientUrl('postgresql://h/db', false)).toBe(`postgresql://h/db?${limits}`);
  expect(patientUrl('postgresql://h/db?sslmode=require', false)).toBe(`postgresql://h/db?sslmode=require&${limits}`);
  const shorter = 'postgresql://h/db?connect_timeout=5&pool_timeout=9&socket_timeout=3';
  expect(patientUrl(shorter, false)).toBe(shorter);
  expect(patientUrl('postgresql://h/db?connect_timeout=30&pool_timeout=0&socket_timeout=x', false)).toBe(`postgresql://h/db?${limits}`);
  expect(patientUrl(undefined)).toBeUndefined();
});

it('waits less on Vercel and does not reuse old connections', () => {
  const limits = 'connect_timeout=6&pool_timeout=6&socket_timeout=4';
  expect(patientUrl('postgresql://h/db', true)).toBe(`postgresql://h/db?${limits}&max_idle_connection_lifetime=60&connection_limit=5`);
  expect(patientUrl('postgresql://h/db?connection_limit=1', true)).toBe(`postgresql://h/db?connection_limit=1&${limits}&max_idle_connection_lifetime=60`);
});
