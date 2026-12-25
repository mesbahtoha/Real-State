import { api } from '@/lib/axios';
import type { ApiResponse } from '@/types/api';
import type { HomepageSection } from '@/types/homepage';
import type { WebsiteSettings, SocialLink, Testimonial, Faq, SeoSetting, MediaItem } from '@/types/settings';

export const homepageService = {
  async public(): Promise<HomepageSection[]> {
    const { data } = await api.get<ApiResponse<HomepageSection[]>>('/homepage');
    return data.data;
  },
  async adminList(): Promise<HomepageSection[]> {
    const { data } = await api.get<ApiResponse<HomepageSection[]>>('/admin/homepage');
    return data.data;
  },
  async updateSection(key: string, payload: Record<string, unknown>): Promise<HomepageSection> {
    const { data } = await api.patch<ApiResponse<HomepageSection>>(`/admin/homepage/sections/${key}`, payload);
    return data.data;
  },
};

export const settingsService = {
  async public(): Promise<WebsiteSettings> {
    const { data } = await api.get<ApiResponse<WebsiteSettings>>('/settings');
    return data.data;
  },
  async contact(): Promise<Record<string, unknown>> {
    const { data } = await api.get<ApiResponse<Record<string, unknown>>>('/settings/contact');
    return data.data;
  },
  async update(payload: Record<string, unknown>): Promise<WebsiteSettings> {
    const { data } = await api.patch<ApiResponse<WebsiteSettings>>('/admin/settings', payload);
    return data.data;
  },
  async social(): Promise<SocialLink[]> {
    const { data } = await api.get<ApiResponse<SocialLink[]>>('/social-links');
    return data.data;
  },
};

export const testimonialService = {
  async list(): Promise<Testimonial[]> {
    const { data } = await api.get<ApiResponse<Testimonial[]>>('/testimonials');
    return data.data;
  },
  async adminList(): Promise<Testimonial[]> {
    const { data } = await api.get<ApiResponse<Testimonial[]>>('/admin/testimonials');
    return data.data;
  },
  async create(payload: Record<string, unknown>): Promise<Testimonial> {
    const { data } = await api.post<ApiResponse<Testimonial>>('/admin/testimonials', payload);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/testimonials/${id}`);
  },
  async toggle(id: string): Promise<void> {
    await api.patch(`/admin/testimonials/${id}/toggle`);
  },
};

export const faqService = {
  async list(): Promise<Faq[]> {
    const { data } = await api.get<ApiResponse<Faq[]>>('/faqs');
    return data.data;
  },
  async adminList(): Promise<Faq[]> {
    const { data } = await api.get<ApiResponse<Faq[]>>('/admin/faqs');
    return data.data;
  },
  async create(payload: Record<string, unknown>): Promise<Faq> {
    const { data } = await api.post<ApiResponse<Faq>>('/admin/faqs', payload);
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/faqs/${id}`);
  },
  async toggle(id: string): Promise<void> {
    await api.patch(`/admin/faqs/${id}/toggle`);
  },
};

export const seoService = {
  async get(pageKey: string): Promise<SeoSetting> {
    const { data } = await api.get<ApiResponse<SeoSetting>>(`/seo/${pageKey}`);
    return data.data;
  },
  async adminList(): Promise<SeoSetting[]> {
    const { data } = await api.get<ApiResponse<SeoSetting[]>>('/admin/seo');
    return data.data;
  },
  async update(pageKey: string, payload: Record<string, unknown>): Promise<SeoSetting> {
    const { data } = await api.patch<ApiResponse<SeoSetting>>(`/admin/seo/${pageKey}`, payload);
    return data.data;
  },
};

export const mediaService = {
  async adminList(page = 1, limit = 24) {
    const { data } = await api.get(`/admin/media?page=${page}&limit=${limit}`);
    return data as { data: MediaItem[]; meta: { total: number; totalPages: number; page: number } };
  },
  async upload(files: File[]): Promise<MediaItem[]> {
    const fd = new FormData();
    files.forEach((f) => fd.append('files', f));
    const { data } = await api.post<ApiResponse<MediaItem[]>>('/admin/media/upload', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data.data;
  },
  async remove(id: string): Promise<void> {
    await api.delete(`/admin/media/${id}`);
  },
};
