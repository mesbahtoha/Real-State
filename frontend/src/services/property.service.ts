import { api } from '@/lib/axios';
import type { PaginatedResponse, ApiResponse } from '@/types/api';
import type { Property, PropertyImage } from '@/types/property';

function qs(params: Record<string, unknown>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export const propertyService = {
  async recordView(propertyId: string): Promise<void> {
    try {
      await api.post(`/properties/${propertyId}/view`);
    } catch {
      /* non-critical */
    }
  },
  // admin
  async adminList(params: Record<string, unknown> = {}): Promise<PaginatedResponse<Property>> {
    const { data } = await api.get<PaginatedResponse<Property>>(`/admin/properties${qs(params)}`);
    return data;
  },
  async adminGet(id: string): Promise<Property> {
    const { data } = await api.get<ApiResponse<Property>>(`/admin/properties/${id}`);
    return data.data;
  },
  async create(payload: Record<string, unknown>): Promise<Property> {
    const { data } = await api.post<ApiResponse<Property>>('/admin/properties', payload);
    return data.data;
  },
  async update(id: string, payload: Record<string, unknown>): Promise<Property> {
    const { data } = await api.patch<ApiResponse<Property>>(`/admin/properties/${id}`, payload);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/properties/${id}`);
  },
  async publish(id: string): Promise<void> {
    await api.patch(`/admin/properties/${id}/publish`);
  },
  async archive(id: string): Promise<void> {
    await api.patch(`/admin/properties/${id}/archive`);
  },
  async setStatus(id: string, status: string): Promise<void> {
    await api.patch(`/admin/properties/${id}/status`, { status });
  },
  async uploadImages(propertyId: string, files: File[]): Promise<PropertyImage[]> {
    const fd = new FormData();
    files.forEach((f) => fd.append('images', f));
    const { data } = await api.post<ApiResponse<PropertyImage[]>>(`/admin/properties/${propertyId}/images`, fd);
    return data.data;
  },
  async deleteImage(propertyId: string, imageId: string): Promise<void> {
    await api.delete(`/admin/properties/${propertyId}/images/${imageId}`);
  },
  async setPrimaryImage(propertyId: string, imageId: string): Promise<void> {
    await api.patch(`/admin/properties/${propertyId}/images/${imageId}`, { isPrimary: true });
  },
  async reorderImages(propertyId: string, orders: Array<{ id: string; sortOrder: number }>): Promise<void> {
    await api.patch(`/admin/properties/${propertyId}/images/reorder`, { orders });
  },
};
