export interface WebsiteSettings {
  id: string;
  siteName?: string | null;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  siteTitle?: string | null;
  siteDescription?: string | null;
  phone?: string | null;
  whatsappNumber?: string | null;
  email?: string | null;
  address?: string | null;
  openingHours?: string | null;
}
export interface SocialLink {
  id: string;
  platform: string;
  url: string;
  isActive: boolean;
  sortOrder: number;
}
export interface Testimonial {
  id: string;
  name: string;
  designation?: string | null;
  imageUrl?: string | null;
  review: string;
  rating?: number | null;
  isActive: boolean;
  sortOrder: number;
}
export interface Faq {
  id: string;
  question: string;
  answer: string;
  isActive: boolean;
  sortOrder: number;
}
export interface SeoSetting {
  id: string;
  pageKey: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  keywords?: string | null;
  ogImage?: string | null;
}
export interface MediaItem {
  id: string;
  name: string;
  url: string;
  publicId?: string | null;
  type: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  size?: number | null;
  mimeType?: string | null;
  createdAt: string;
}
