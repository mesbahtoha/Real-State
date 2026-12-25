import { NextFunction, Request, Response } from 'express';
import { verifyAdminToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { prisma } from '../config/database';

export async function authenticateAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    let token: string | undefined;
    const header = req.headers.authorization;
    if (header && header.startsWith('Bearer ')) {
      token = header.slice(7);
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken as string;
    }

    if (!token) {
      throw AppError.unauthorized('Authentication required');
    }

    let payload;
    try {
      payload = verifyAdminToken(token);
    } catch {
      throw AppError.unauthorized('Invalid or expired token');
    }

    const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
    if (!admin || !admin.isActive) {
      throw AppError.unauthorized('Account is inactive or no longer exists');
    }

    req.admin = { id: admin.id, email: admin.email, role: admin.role, name: admin.name };
    next();
  } catch (err) {
    next(err);
  }
}
