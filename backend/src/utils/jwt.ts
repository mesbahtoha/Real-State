import jwt from 'jsonwebtoken';
import { env } from '../config/env';

export interface AdminJwtPayload {
  sub: string;
  email: string;
  role: string;
}

export function signAdminToken(payload: AdminJwtPayload): string {
  return jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions['expiresIn'],
  });
}

export function verifyAdminToken(token: string): AdminJwtPayload {
  return jwt.verify(token, env.jwtSecret) as AdminJwtPayload;
}
