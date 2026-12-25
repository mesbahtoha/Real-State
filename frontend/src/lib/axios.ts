import axios, { AxiosError } from 'axios';
import { env } from '@/config/env';

export const api = axios.create({
  baseURL: env.apiUrl,
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.response.use(
  (res) => res,
  (error: AxiosError<any>) => {
    const status = error.response?.status;
    if (status === 401 && typeof window !== 'undefined') {
      const { useAuthStore } = require('@/stores/auth.store') as typeof import('@/stores/auth.store');
      try {
        useAuthStore.getState().clearAuth();
      } catch {
        /* ignore */
      }
      if (window.location.pathname.startsWith('/admin') && window.location.pathname !== '/admin/login') {
        window.location.href = '/admin/login';
      }
    }
    return Promise.reject(error);
  }
);

export function apiErrorMessage(error: unknown, fallback = 'Something went wrong'): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as any;
    if (data?.errors?.length) return data.errors.map((e: any) => e.message).join(', ');
    if (typeof data?.message === 'string') return data.message;
    if (error.code === 'ECONNABORTED') return 'Request timed out. Try again.';
  }
  return fallback;
}
