import dotenv from 'dotenv';

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';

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

export const env = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: intEnv('PORT', 5000),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  /** Number of reverse proxies in front of the API. Needed for correct client IPs. */
  trustProxy: intEnv('TRUST_PROXY', 1),
  rateLimitMax: intEnv('RATE_LIMIT_MAX', 2000),
  frontendOrigins: (process.env.FRONTEND_URL || 'http://localhost:3000')
    .split(',')
    .map((s) => s.trim().replace(/\/+$/, ''))
    .filter(Boolean),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
    apiKey: process.env.CLOUDINARY_API_KEY ?? '',
    apiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
    configured: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
    ),
  },
  whatsappNumber: process.env.WHATSAPP_NUMBER ?? '',
};
