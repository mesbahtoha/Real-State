import { NextFunction, Request, Response } from 'express';
import { verifyAdminToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { prisma } from '../config/database';
import { COOKIE_NAMES } from '../config/constants';

function readToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) return header.slice(7);
  return req.cookies?.[COOKIE_NAMES.accessToken];
}

async function resolveAdmin(req: Request): Promise<Request['admin']> {
  const token = readToken(req);
  if (!token) throw AppError.unauthorized('Authentication required');

  let payload;
  try {
    payload = verifyAdminToken(token);
  } catch {
    throw AppError.unauthorized('Invalid or expired token');
  }

  const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
  if (!admin || !admin.isActive) throw AppError.unauthorized('Account is inactive or no longer exists');
  return { id: admin.id, email: admin.email, role: admin.role, name: admin.name };
}

export async function authenticateAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    req.admin = await resolveAdmin(req);
    next();
  } catch (err) {
    next(err);
  }
}

/** Attaches the admin when there is a valid session, but never blocks. Used by logout. */
export async function attachAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    req.admin = await resolveAdmin(req);
  } catch {
    // An expired session must still be able to log out.
  }
  next();
}
