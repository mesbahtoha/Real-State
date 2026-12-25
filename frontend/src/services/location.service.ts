import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { Division, District, Upazila, Area } from '@/types/location';

export const locationService = {
  async divisions(): Promise<Division[]> {
    const { data } = await api.get<ApiResponse<Division[]>>('/locations/divisions');
    return data.data;
  },
  async districts(divisionId: string): Promise<District[]> {
    const { data } = await api.get<ApiResponse<District[]>>(`/locations/divisions/${divisionId}/districts`);
    return data.data;
  },
  async upazilas(districtId: string): Promise<Upazila[]> {
    const { data } = await api.get<ApiResponse<Upazila[]>>(`/locations/districts/${districtId}/upazilas`);
    return data.data;
  },
  async areas(upazilaId: string): Promise<Area[]> {
    const { data } = await api.get<ApiResponse<Area[]>>(`/locations/upazilas/${upazilaId}/areas`);
    return data.data;
  },
  // admin
  async createDivision(name: string) {
    const { data } = await api.post<ApiResponse<Division>>('/admin/locations/divisions', { name });
    return data.data;
  },
  async updateDivision(id: string, payload: Record<string, unknown>) {
    const { data } = await api.patch<ApiResponse<Division>>(`/admin/locations/divisions/${id}`, payload);
    return data.data;
  },
  async deleteDivision(id: string) {
    await api.delete(`/admin/locations/divisions/${id}`);
  },
  async createDistrict(payload: Record<string, unknown>) {
    const { data } = await api.post<ApiResponse<District>>('/admin/locations/districts', payload);
    return data.data;
  },
  async updateDistrict(id: string, payload: Record<string, unknown>) {
    const { data } = await api.patch<ApiResponse<District>>(`/admin/locations/districts/${id}`, payload);
    return data.data;
  },
  async deleteDistrict(id: string) {
    await api.delete(`/admin/locations/districts/${id}`);
  },
  async createUpazila(payload: Record<string, unknown>) {
    const { data } = await api.post<ApiResponse<Upazila>>('/admin/locations/upazilas', payload);
    return data.data;
  },
  async updateUpazila(id: string, payload: Record<string, unknown>) {
    const { data } = await api.patch<ApiResponse<Upazila>>(`/admin/locations/upazilas/${id}`, payload);
    return data.data;
  },
  async deleteUpazila(id: string) {
    await api.delete(`/admin/locations/upazilas/${id}`);
  },
  async createArea(payload: Record<string, unknown>) {
    const { data } = await api.post<ApiResponse<Area>>('/admin/locations/areas', payload);
    return data.data;
  },
  async updateArea(id: string, payload: Record<string, unknown>) {
    const { data } = await api.patch<ApiResponse<Area>>(`/admin/locations/areas/${id}`, payload);
    return data.data;
  },
  async deleteArea(id: string) {
    await api.delete(`/admin/locations/areas/${id}`);
  },
};
