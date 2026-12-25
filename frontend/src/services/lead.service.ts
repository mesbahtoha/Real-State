import { api } from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Lead, VisitRequest } from '@/types/lead';

export const leadService = {
  async submit(payload: Record<string, unknown>): Promise<Lead> {
    const { data } = await api.post<ApiResponse<Lead>>('/leads', payload);
    return data.data;
  },
  async whatsappClick(propertyId?: string): Promise<void> {
    try {
      await api.post('/leads/whatsapp-click', { propertyId });
    } catch {
      /* non-critical */
    }
  },
  async adminList(params: Record<string, unknown> = {}): Promise<PaginatedResponse<Lead>> {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') sp.set(k, String(v));
    const { data } = await api.get<PaginatedResponse<Lead>>(`/admin/leads?${sp.toString()}`);
    return data;
  },
  async setStatus(id: string, status: string): Promise<void> {
    await api.patch(`/admin/leads/${id}/status`, { status });
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/leads/${id}`);
  },
};

export const visitService = {
  async submit(payload: Record<string, unknown>): Promise<VisitRequest> {
    const { data } = await api.post<ApiResponse<VisitRequest>>('/visit-requests', payload);
    return data.data;
  },
  async adminList(params: Record<string, unknown> = {}): Promise<PaginatedResponse<VisitRequest>> {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') sp.set(k, String(v));
    const { data } = await api.get<PaginatedResponse<VisitRequest>>(`/admin/visit-requests?${sp.toString()}`);
    return data;
  },
  async setStatus(id: string, status: string): Promise<void> {
    await api.patch(`/admin/visit-requests/${id}/status`, { status });
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/visit-requests/${id}`);
  },
};
