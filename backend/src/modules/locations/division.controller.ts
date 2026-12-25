import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { locationService } from './location.service';

export const listDivisions = asyncHandler(async (_req: Request, res: Response) => {
  return success(res, { message: 'Divisions fetched', data: await locationService.divisions() });
});
