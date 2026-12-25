import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { testimonialService } from './testimonial.service';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Testimonials fetched', data: await testimonialService.listPublic() });
});
export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Testimonials fetched', data: await testimonialService.listAdmin() });
});
export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'Testimonial created', data: await testimonialService.create(req.body, req.admin?.id) });
});
export const update = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Testimonial updated', data: await testimonialService.update(req.params.id, req.body, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await testimonialService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'Testimonial deleted', data: null });
});
export const toggle = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Testimonial status changed', data: await testimonialService.toggle(req.params.id, req.admin?.id) });
});
