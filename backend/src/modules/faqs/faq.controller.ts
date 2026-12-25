import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { faqService } from './faq.service';

export const listPublic = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'FAQs fetched', data: await faqService.listPublic() });
});
export const listAdmin = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'FAQs fetched', data: await faqService.listAdmin() });
});
export const create = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { statusCode: 201, message: 'FAQ created', data: await faqService.create(req.body, req.admin?.id) });
});
export const update = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'FAQ updated', data: await faqService.update(req.params.id, req.body, req.admin?.id) });
});
export const remove = asyncHandler(async (req: Request, res: Response) => {
  await faqService.remove(req.params.id, req.admin?.id);
  return success(res, { message: 'FAQ deleted', data: null });
});
export const toggle = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'FAQ status changed', data: await faqService.toggle(req.params.id, req.admin?.id) });
});
