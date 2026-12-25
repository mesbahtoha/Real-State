import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success, paginated } from '../../utils/response';
import { visitService } from './visit.service';

export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Visit request submitted', data: await visitService.create(req.body) });
});
export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const r = await visitService.listAdmin(req.query as any);
  return paginated(res, { message: 'Visit requests fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
export const getById = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Visit request fetched', data: await visitService.getById(req.params.id) });
});
export const setStatus = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Visit status updated', data: await visitService.setStatus(req.params.id, req.body.status, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await visitService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Visit request deleted', data: null });
});
