import { api } from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Property } from '@/types/property';

export interface DashboardData {
  properties: { total: number; published: number; draft: number; sold: number; rented: number; featured: number };
  leads: { total: number; new: number; contacted: number; closed: number };
  visitRequests: { total: number; pending: number; confirmed: number; completed: number };
}

export type TopProperty = Pick<Property, 'id' | 'propertyId' | 'title' | 'slug' | 'status'> & {
  _count: { views: number; leads: number };
};

export interface ActivityLog {
  id: string;
  action: string;
  entity?: string | null;
  description?: string | null;
  createdAt: string;
  admin?: { id: string; name: string; email: string } | null;
}

export const analyticsService = {
  async dashboard(): Promise<DashboardData> {
    const { data } = await api.get<ApiResponse<DashboardData>>('/admin/dashboard');
    return data.data;
  },
  async topProperties(): Promise<TopProperty[]> {
    const { data } = await api.get<ApiResponse<{ topViewed: TopProperty[] }>>('/admin/analytics/properties');
    return data.data.topViewed;
  },
  async activityLogs(page: number, limit = 25): Promise<PaginatedResponse<ActivityLog>> {
    const { data } = await api.get<PaginatedResponse<ActivityLog>>('/admin/activity-logs', { params: { page, limit } });
    return data;
  },
};
