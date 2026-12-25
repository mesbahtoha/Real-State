interface Meta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  [key: string]: unknown;
}

export function success(res: { status: (c: number) => any; json: (b: unknown) => unknown }, opts: {
  statusCode?: number;
  message?: string;
  data?: unknown;
  meta?: Meta;
}) {
  const { statusCode = 200, message = 'Success', data = null, meta } = opts;
  const body: Record<string, unknown> = { success: true, message, data };
  if (meta) body.meta = meta;
  return res.status(statusCode).json(body);
}

export function paginated(
  res: { status: (c: number) => any; json: (b: unknown) => unknown },
  opts: { message?: string; data: unknown[]; page: number; limit: number; total: number }
) {
  const { message = 'Fetched successfully', data, page, limit, total } = opts;
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
  return res.status(200).json({
    success: true,
    message,
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  });
}
