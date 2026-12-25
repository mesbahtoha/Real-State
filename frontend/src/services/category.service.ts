import { api } from '@/lib/axios';
import type { ApiResponse, PaginatedResponse } from '@/types/api';
import type { Category, PropertyType, Amenity } from '@/types/property';

export const categoryService = {
  async list(): Promise<Category[]> {
    const { data } = await api.get<ApiResponse<Category[]>>('/categories');
    return data.data;
  },
  async getBySlug(slug: string): Promise<Category> {
    const { data } = await api.get<ApiResponse<Category>>(`/categories/${slug}`);
    return data.data;
  },
  async adminList(): Promise<Category[]> {
    const { data } = await api.get<PaginatedResponse<Category>>('/admin/categories?limit=100');
    return data.data;
  },
  async create(payload: Record<string, unknown>): Promise<Category> {
    const { data } = await api.post<ApiResponse<Category>>('/admin/categories', payload);
    return data.data;
  },
  async update(id: string, payload: Record<string, unknown>): Promise<Category> {
    const { data } = await api.patch<ApiResponse<Category>>(`/admin/categories/${id}`, payload);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/categories/${id}`);
  },
  async toggle(id: string): Promise<void> {
    await api.patch(`/admin/categories/${id}/toggle`);
  },
};

export const propertyTypeService = {
  async list(): Promise<PropertyType[]> {
    const { data } = await api.get<ApiResponse<PropertyType[]>>('/property-types');
    return data.data;
  },
  async adminList(): Promise<PropertyType[]> {
    const { data } = await api.get<ApiResponse<PropertyType[]>>('/admin/property-types');
    return data.data;
  },
  async create(payload: Record<string, unknown>): Promise<PropertyType> {
    const { data } = await api.post<ApiResponse<PropertyType>>('/admin/property-types', payload);
    return data.data;
  },
  async update(id: string, payload: Record<string, unknown>): Promise<PropertyType> {
    const { data } = await api.patch<ApiResponse<PropertyType>>(`/admin/property-types/${id}`, payload);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/property-types/${id}`);
  },
};

export const amenityService = {
  async list(): Promise<Amenity[]> {
    const { data } = await api.get<ApiResponse<Amenity[]>>('/amenities');
    return data.data;
  },
  async adminList(): Promise<Amenity[]> {
    const { data } = await api.get<ApiResponse<Amenity[]>>('/admin/amenities');
    return data.data;
  },
  async create(payload: Record<string, unknown>): Promise<Amenity> {
    const { data } = await api.post<ApiResponse<Amenity>>('/admin/amenities', payload);
    return data.data;
  },
  async update(id: string, payload: Record<string, unknown>): Promise<Amenity> {
    const { data } = await api.patch<ApiResponse<Amenity>>(`/admin/amenities/${id}`, payload);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/amenities/${id}`);
  },
};
