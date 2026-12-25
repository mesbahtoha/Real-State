export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiSuccess<T = unknown> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}
