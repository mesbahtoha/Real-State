import { CookieOptions, Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { success } from '../../utils/response';
import { authService } from './auth.service';
import { COOKIE_NAMES } from '../../config/constants';
import { env } from '../../config/env';
import { logActivity } from '../../utils/activity';

// The frontend proxies /api/v1 on its own domain, so this cookie is always first-party.
// clearCookie must be given the same attributes, or browsers keep the cookie.
const sessionCookie: CookieOptions = {
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'lax',
  path: '/',
};

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { expiresAt, ...result } = await authService.login(req.body, {
    ipAddress: req.ip,
    userAgent: req.headers['user-agent'],
  });
  res.cookie(COOKIE_NAMES.accessToken, result.accessToken, { ...sessionCookie, expires: expiresAt });
  return success(res, { message: 'Login successful', data: result });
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
  res.clearCookie(COOKIE_NAMES.accessToken, sessionCookie);
  return success(res, { message: 'Logout successful', data: null });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  return success(res, { message: 'Profile fetched', data: { admin: req.admin } });
});
