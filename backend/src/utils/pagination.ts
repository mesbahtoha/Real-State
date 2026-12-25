import { PAGINATION_DEFAULTS } from '../config/constants';

export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function getPagination(query: { page?: unknown; limit?: unknown }): PaginationParams {
  let page = parseInt(String(query.page ?? PAGINATION_DEFAULTS.page), 10);
  let limit = parseInt(String(query.limit ?? PAGINATION_DEFAULTS.limit), 10);
  if (!Number.isFinite(page) || page < 1) page = PAGINATION_DEFAULTS.page;
  if (!Number.isFinite(limit) || limit < 1) limit = PAGINATION_DEFAULTS.limit;
  if (limit > PAGINATION_DEFAULTS.maxLimit) limit = PAGINATION_DEFAULTS.maxLimit;
  return { page, limit, skip: (page - 1) * limit };
}
