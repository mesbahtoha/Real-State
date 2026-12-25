import { api } from '@/lib/axios';
import type { Admin, AuthResponse } from '@/types/auth';
import type { ApiResponse } from '@/types/api';

export const authService = {
  async login(email: string, password: string): Promise<AuthResponse> {
    const { data } = await api.post<ApiResponse<AuthResponse>>('/auth/login', { email, password });
    return data.data;
  },
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
  async me(): Promise<Admin> {
    const { data } = await api.get<ApiResponse<{ admin: Admin }>>('/auth/me');
    return data.data.admin;
  },
};
