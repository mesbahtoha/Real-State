export interface PropertyListQuery {
  search?: string;
  category?: string;
  propertyType?: string;
  purpose?: 'SALE' | 'RENT' | 'LEASE';
  status?: 'PUBLISHED' | 'SOLD' | 'RENTED';
  division?: string;
  district?: string;
  upazila?: string;
  area?: string;
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
  bedrooms?: number;
  bathrooms?: number;
  featured?: string;
  sort?: 'newest' | 'oldest' | 'price_asc' | 'price_desc' | 'area_asc' | 'area_desc' | 'popular';
  page?: number;
  limit?: number;
}
