import { expect, it } from 'vitest';
import { patientUrl } from '../src/config/database';

it('limits every wait without overriding chosen limits', () => {
  const limits = 'connect_timeout=12&pool_timeout=12&socket_timeout=8';
  expect(patientUrl('postgresql://h/db', false)).toBe(`postgresql://h/db?${limits}`);
  expect(patientUrl('postgresql://h/db?sslmode=require', false)).toBe(`postgresql://h/db?sslmode=require&${limits}`);
  expect(patientUrl('postgresql://h/db', true)).toBe(`postgresql://h/db?${limits}&max_idle_connection_lifetime=60`);
  const chosen = 'postgresql://h/db?connect_timeout=5&pool_timeout=9&socket_timeout=3';
  expect(patientUrl(chosen, false)).toBe(chosen);
  expect(patientUrl(undefined)).toBeUndefined();
});
