import type { Area } from './location';

export interface PropertyImage {
  id: string;
  propertyId: string;
  url: string;
  publicId?: string | null;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface Property {
  id: string;
  propertyId: string;
  title: string;
  slug: string;
  shortDescription?: string | null;
  description?: string | null;
  categoryId: string;
  propertyTypeId: string;
  status: 'DRAFT' | 'PUBLISHED' | 'SOLD' | 'RENTED' | 'ARCHIVED';
  purpose: 'SALE' | 'RENT' | 'LEASE';
  price?: string | number | null;
  priceType: string;
  areaSqft?: string | number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  floorNumber?: number | null;
  totalFloors?: number | null;
  parkingSpaces?: number | null;
  facing?: string | null;
  yearBuilt?: number | null;
  address?: string | null;
  areaId?: string | null;
  isFeatured: boolean;
  isVerified: boolean;
  videoUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  seoImage?: string | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  category?: Category;
  propertyType?: PropertyType;
  area?: Area | null;
  images?: PropertyImage[];
  amenities?: Array<{ amenity: Amenity } | Amenity>;
  _count?: { views: number; leads: number };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  isActive: boolean;
  sortOrder: number;
  _count?: { properties: number };
}

export interface PropertyType {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isActive: boolean;
}

export interface Amenity {
  id: string;
  name: string;
  slug: string;
  icon?: string | null;
  isActive: boolean;
}

export type PropertyFilters = {
  search?: string;
  category?: string;
  propertyType?: string;
  purpose?: string;
  division?: string;
  district?: string;
  upazila?: string;
  area?: string;
  minPrice?: string;
  maxPrice?: string;
  minArea?: string;
  maxArea?: string;
  bedrooms?: string;
  bathrooms?: string;
  featured?: string;
  sort?: string;
  page?: string;
  limit?: string;
};
