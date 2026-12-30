import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';

/** Same-origin path that next.config.mjs forwards to the API. */
const PROXY = '/api/v1';

/** The API ends every request within 30 seconds. Waiting a little longer means its own answer is what we show. */
export const api = axios.create({ baseURL: env.apiUrl, timeout: 40_000 });

/**
 * Everything goes through our own domain, where the session cookie is first-party and the browser needs no
 * permission from another site. Only what visitors send (messages, visits, views) goes straight to the API,
 * which limits those by each visitor's own address.
 */
export function apiBase(method = 'get', url = ''): string {
  return method.toLowerCase() === 'get' || /^\/(admin|auth)\//.test(url) ? PROXY : env.apiUrl;
}

api.interceptors.request.use((config) => {
  config.baseURL = apiBase(config.method, config.url);
  return config;
});

/** Admin changes that visitors can see. Inquiries and visits are not shown on the site. */
const SHOWN = /^\/admin\/(?!leads|visit-requests|media)/;

api.interceptors.response.use(async (response) => {
  if (response.config.method !== 'get' && SHOWN.test(response.config.url ?? '')) {
    // If this fails the change still appears, only a few minutes later.
    await fetch('/api/revalidate', { method: 'POST', signal: AbortSignal.timeout(5000) }).catch(() => undefined);
  }
  return response;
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

/** Whether asking once more may help. A refusal stays a refusal, and after a full wait the admin decides. */
export function worthRetrying(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  const status = error.response?.status;
  return status ? status >= 500 && status !== 504 : error.code !== 'ECONNABORTED';
}

export function apiErrorMessage(error: unknown, fallback = 'Something went wrong. Try again.'): string {
  if (!axios.isAxiosError(error)) return fallback;
  const data = error.response?.data as { message?: string; errors?: Array<{ field?: string; message: string }> } | undefined;
  if (data?.errors?.length) return data.errors.map((e) => e.message).join('. ');
  if (typeof data?.message === 'string') return data.message;
  if (error.code === 'ECONNABORTED' || error.response?.status === 504) return 'The server took too long to answer. Try again.';
  if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  return fallback;
}
