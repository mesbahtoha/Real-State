import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { authService } from './auth.service';
import { COOKIE_NAMES } from '../../config/constants';
import { env } from '../../config/env';
import { logActivity } from '../../utils/activity';

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body, {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });
  res.cookie(COOKIE_NAMES.accessToken, result.accessToken, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: 24 * 60 * 60 * 1000,
  });
  return success(res, { statusCode: 200, message: 'Login successful', data: result });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.admin) {
    await logActivity({
      adminId: req.admin.id,
      action: 'LOGOUT',
      entity: 'Admin',
      entityId: req.admin.id,
      description: `Admin logged out: ${req.admin.email}`,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
    });
  }
  res.clearCookie(COOKIE_NAMES.accessToken);
  return success(res, { message: 'Logout successful', data: null });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const admin = await authService.me(req.admin!.id);
  return success(res, { message: 'Profile fetched', data: { admin } });
});
