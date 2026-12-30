import path from 'node:path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';
/** Vercel runs many short-lived copies: nothing kept in memory or on disk is shared or lasts. */
const isServerless = Boolean(process.env.VERCEL);
const isTest = nodeEnv === 'test';

/** Development gets a fallback; production refuses to start without a real value. */
function requireEnv(key: string, devFallback: string): string {
  const value = process.env[key];
  if (value) return value;
  if (isProduction) throw new Error(`Missing required env var: ${key}`);
  return devFallback;
}

function intEnv(key: string, fallback: number): number {
  const n = parseInt(process.env[key] ?? '', 10);
  return Number.isFinite(n) ? n : fallback;
}

const jwtSecret = requireEnv('JWT_SECRET', 'dev-only-secret-change-me-min-32-chars-xxxx');
if (isProduction && jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters in production');
}

// Prisma reads DATABASE_URL itself; this check makes a missing value fail at boot, not on first query.
requireEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/real_estate_db?schema=public');

/** Every address in the list, with and without "www.", since visitors use both. */
export function siteOrigins(list: string): string[] {
  const origins = list.split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
  const twin = (origin: string) => {
    const [, scheme, www, host] = /^(https?:\/\/)(www\.)?(.+)$/i.exec(origin) ?? [];
    // Not for localhost or an IP address.
    return host && (www || /^[a-z0-9-]+\.[a-z][a-z0-9.-]*$/i.test(host)) ? [`${scheme}${www ? '' : 'www.'}${host}`] : [];
  };
  return [...new Set(origins.flatMap((o) => [o, ...twin(o)]))];
}

export const env = {
  nodeEnv,
  isProduction,
  isTest,
  port: intEnv('PORT', 5000),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  /** Number of reverse proxies in front of the API. Needed for correct client IPs. */
  trustProxy: intEnv('TRUST_PROXY', 1),
  rateLimitMax: intEnv('RATE_LIMIT_MAX', 2000),
  /** How long public answers and signed-in admins are remembered in memory. 0 turns it off. */
  cacheSeconds: intEnv('CACHE_SECONDS', isServerless || isTest ? 0 : 60),
  /** Where photos are kept when Vercel Blob is not set up. Empty means uploads are off. */
  uploadDir: process.env.UPLOAD_DIR ? path.resolve(process.env.UPLOAD_DIR) : isServerless || isTest ? '' : path.resolve('uploads'),
  frontendOrigins: siteOrigins(process.env.FRONTEND_URL || 'http://localhost:3000'),
  /** Set by Vercel when a Blob store is connected to the project. Empty means photos go to uploadDir. */
  blobToken: process.env.BLOB_READ_WRITE_TOKEN ?? '',
  whatsappNumber: process.env.WHATSAPP_NUMBER ?? '',
};
