import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { analyticsService } from './analytics.service';

export const overview = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Analytics overview', data: await analyticsService.overview() });
});
export const propertiesStats = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Property analytics', data: await analyticsService.properties() });
});
export const leadsStats = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Lead analytics', data: await analyticsService.leads() });
});
export const viewsStats = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'View analytics', data: await analyticsService.views() });
});
