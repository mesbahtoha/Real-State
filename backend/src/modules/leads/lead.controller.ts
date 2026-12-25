import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success, paginated } from '../../utils/response';
import { leadService } from './lead.service';

export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Inquiry submitted', data: await leadService.create(req.body) });
});
export const whatsappClick = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Click recorded', data: await leadService.whatsappClick(req.body?.propertyId) });
});
export const listAdmin = asyncHandler(async (req: Request, res: Response) => {
  const r = await leadService.listAdmin(req.query as any);
  return paginated(res, { message: 'Leads fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
export const getById = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Lead fetched', data: await leadService.getById(req.params.id) });
});
export const setStatus = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Lead status updated', data: await leadService.setStatus(req.params.id, req.body.status, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await leadService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Lead deleted', data: null });
});
