import { NextFunction, Request, Response } from 'express';

type AsyncFn = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export const asyncHandler =
  (fn: AsyncFn) => (req: Request, res: Response, next: NextFunction) => {
    // Already answered by the deadline while signing in was checked. Do not change anything after saying it failed.
    if (res.headersSent) return;
    Promise.resolve(fn(req, res, next)).catch(next);
  };
