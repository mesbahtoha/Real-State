import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AdminJwtPayload {
  sub: string;
  email: string;
  role: string;
}

export function signAdminToken(payload: AdminJwtPayload): { token: string; expiresAt: Date } {
  const token = jwt.sign(payload, env.jwtSecret, {
    algorithm: 'HS256',
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
  const { exp } = jwt.decode(token) as { exp: number };
  return { token, expiresAt: new Date(exp * 1000) };
}

export function verifyAdminToken(token: string): AdminJwtPayload {
  return jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] }) as unknown as AdminJwtPayload;
}
