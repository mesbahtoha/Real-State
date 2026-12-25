import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';

/** Same-origin path that next.config.mjs forwards to the API. */
const PROXY = '/api/v1';

export const api = axios.create({ baseURL: env.apiUrl, timeout: 20_000 });

api.interceptors.request.use((config) => {
  // Anything that needs the session goes through our own domain, where the cookie is first-party.
  // Public calls go straight to the API so it sees each visitor's own address.
  if (/^\/(admin|auth)\//.test(config.url ?? '')) config.baseURL = PROXY;
  return config;
});

api.interceptors.response.use(undefined, (error: AxiosError) => {
  const { pathname } = window.location;
  if (error.response?.status === 401 && pathname.startsWith('/admin') && pathname !== '/admin/login') {
    // A full load also drops data cached for the ended session.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign('/admin/login?expired=1');
  }
  return Promise.reject(error);
});

export function apiErrorMessage(error: unknown, fallback = 'Something went wrong. Try again.'): string {
  if (!axios.isAxiosError(error)) return fallback;
  const data = error.response?.data as { message?: string; errors?: Array<{ field?: string; message: string }> } | undefined;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join('. ');
  if (typeof data?.message === 'string') return data.message;
  if (error.code === 'ECONNABORTED') return 'The server took too long to answer. Try again.';
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  return fallback;
}
