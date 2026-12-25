import { NextFunction, Request, Response } from 'express';
import { verifyAdminToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import { prisma } from '../config/database';
import { COOKIE_NAMES } from '../config/constants';
import { MemoryCache } from '../utils/memoryCache';

type SignedIn = NonNullable<Request['admin']>;
const signedIn = new MemoryCache<SignedIn>();
/** Call after changing or deleting an admin, so lost rights are lost at once. */
export const forgetAdmins = () => signedIn.clear();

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

  const known = signedIn.get(payload.sub);
  if (known) return known;
  const { version } = signedIn;
  const admin = await prisma.admin.findUnique({ where: { id: payload.sub } });
  if (!admin || !admin.isActive) throw AppError.unauthorized('Account is inactive or no longer exists');
  const result: SignedIn = { id: admin.id, email: admin.email, role: admin.role, name: admin.name };
  signedIn.set(admin.id, result, version);
  return result;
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
