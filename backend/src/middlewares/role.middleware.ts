import { NextFunction, Request, Response } from 'express';
import type { AdminRole } from '@prisma/client';
import { AppError } from '../utils/AppError';

export function authorizeRoles(...allowed: AdminRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) return next(AppError.unauthorized('Authentication required'));
    if (!allowed.includes(req.admin.role)) return next(AppError.forbidden('Insufficient permissions'));
    return next();
  };
}
