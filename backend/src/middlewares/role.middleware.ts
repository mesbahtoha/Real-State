import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

export function authorizeRoles(...allowed: string[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.admin) {
      return next(AppError.unauthorized('Authentication required'));
    }
    if (!allowed.includes(req.admin.role)) {
      return next(AppError.forbidden('Insufficient permissions'));
    }
    return next();
  };
}

export const requireSuperAdmin = authorizeRoles('SUPER_ADMIN');
export const requireAdminAccess = authorizeRoles('SUPER_ADMIN', 'ADMIN');
export const requireEditorAccess = authorizeRoles('SUPER_ADMIN', 'ADMIN', 'EDITOR');
