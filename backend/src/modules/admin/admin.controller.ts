import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success, paginated } from '../../utils/response';
import { adminService } from './admin.service';

export const listAdmins = asyncHandler(async (req: Request, res: Response) => {
  const r = await adminService.list(req.query as any);
  return paginated(res, { message: 'Admins fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});

export const createAdmin = asyncHandler(async (req: Request, res: Response) => {
  const admin = await adminService.create(req.body, req.admin?.id, { ip: req.ip, ua: req.headers['user-agent'] });
  return success(res, { statusCode: 201, message: 'Admin created', data: admin });
});

export const updateAdmin = asyncHandler(async (req: Request, res: Response) => {
  const admin = await adminService.update(req.params.id, req.body, req.admin?.id);
  return success(res, { message: 'Admin updated', data: admin });
});

export const deleteAdmin = asyncHandler(async (req: Request, res: Response) => {
  await adminService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Admin deleted', data: null });
});

export const dashboard = asyncHandler(async (_req: Request, res: Response) => {
  const data = await adminService.dashboard();
  return success(res, { message: 'Dashboard fetched', data });
});
