import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { paginated } from '../../utils/response';
import { activityService } from './activity.service';

export const listLogs = asyncHandler(async (req: Request, res: Response) => {
  const r = await activityService.list(req.query as any);
  return paginated(res, { message: 'Activity logs fetched', data: r.rows, page: r.page, limit: r.limit, total: r.total });
});
