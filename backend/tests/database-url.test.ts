import { expect, it } from 'vitest';
import { patientUrl } from '../src/config/database';

it('gives a sleeping database time to wake up without overriding chosen limits', () => {
  expect(patientUrl('postgresql://h/db')).toBe('postgresql://h/db?connect_timeout=30&pool_timeout=30');
  expect(patientUrl('postgresql://h/db?sslmode=require')).toBe('postgresql://h/db?sslmode=require&connect_timeout=30&pool_timeout=30');
  expect(patientUrl('postgresql://h/db?connect_timeout=5&pool_timeout=9')).toBe('postgresql://h/db?connect_timeout=5&pool_timeout=9');
  expect(patientUrl(undefined)).toBeUndefined();
});
