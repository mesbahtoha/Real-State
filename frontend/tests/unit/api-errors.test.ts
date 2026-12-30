import { AxiosError, type AxiosResponse } from 'axios';
import { expect, it } from 'vitest';
import { apiBase, apiErrorMessage, worthRetrying } from '@/lib/axios';

const answered = (status: number, data?: unknown) => new AxiosError('x', undefined, undefined, undefined, { status, data } as AxiosResponse);

it('retries only what a second try can fix', () => {
  for (const error of [answered(500), answered(503), new AxiosError('x', 'ERR_NETWORK')]) expect(worthRetrying(error)).toBe(true);
  for (const error of [answered(401), answered(404), answered(504), new AxiosError('x', 'ECONNABORTED'), new Error('bug')]) expect(worthRetrying(error)).toBe(false);
});

it('explains slow answers and passes on what the API says', () => {
  expect(apiErrorMessage(new AxiosError('x', 'ECONNABORTED'))).toMatch(/too long/);
  expect(apiErrorMessage(answered(504, 'FUNCTION_INVOCATION_TIMEOUT'))).toMatch(/too long/);
  expect(apiErrorMessage(new AxiosError('x', 'ERR_NETWORK'))).toMatch(/Cannot reach/);
  expect(apiErrorMessage(answered(503, { message: 'Down' }))).toBe('Down');
});

it('reads and admin changes stay on our own domain', () => {
  for (const [method, url] of [['get', '/locations/divisions'], ['get', '/admin/leads'], ['post', '/auth/login'], ['patch', '/admin/settings']]) expect(apiBase(method, url)).toBe('/api/v1');
  for (const url of ['/leads', '/visit-requests', '/properties/x/view']) expect(apiBase('post', url)).toMatch(/^https?:/);
});
