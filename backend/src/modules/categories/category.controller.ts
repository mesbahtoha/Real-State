import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success, paginated } from '../../utils/response';
import { categoryService } from './category.service';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Categories fetched', data: await categoryService.listPublic() });
});
export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Category fetched', data: await categoryService.getBySlug(req.params.slug) });
});
export const propertiesBySlug = asyncHandler(async (req: Request, res: Response) => {
  const r = await categoryService.propertiesBySlug(req.params.slug, req.query as any);
  return paginated(res, { message: 'Category properties fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const r = await categoryService.listAdmin(req.query as any);
  return paginated(res, { message: 'Categories fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Category created', data: await categoryService.create(req.body, req.admin?.id) });
});
export const update = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Category updated', data: await categoryService.update(req.params.id, req.body, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await categoryService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Category deleted', data: null });
});
export const toggle = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Category status changed', data: await categoryService.toggle(req.params.id, req.admin?.id) });
});
