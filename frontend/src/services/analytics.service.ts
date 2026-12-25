import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';

export const analyticsService = {
  async dashboard(): Promise<any> {
    const { data } = await api.get<ApiResponse<any>>('/admin/dashboard');
    return data.data;
  },
  async overview(): Promise<any> {
    const { data } = await api.get<ApiResponse<any>>('/admin/analytics/overview');
    return data.data;
  },
  async activityLogs(params: Record<string, unknown> = {}): Promise<any> {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') sp.set(k, String(v));
    const { data } = await api.get(`/admin/activity-logs?${sp.toString()}`);
    return data;
  },
};
