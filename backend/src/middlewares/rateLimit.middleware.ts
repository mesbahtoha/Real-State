import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { env } from '../config/env';

const common = {
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => env.isTest,
} as const;

const tooMany = (message: string) => ({ success: false, message });

/** Keyed by IP + email, because admin traffic may arrive through one shared frontend proxy IP. */
export const loginLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip ?? '')}:${String(req.body?.email ?? '').toLowerCase()}`,
  message: tooMany('Too many login attempts. Try again in 15 minutes.'),
});

export const leadLimiter = rateLimit({
  ...common,
  windowMs: 60 * 60 * 1000,
  limit: 30,
  message: tooMany('Too many requests. Try again later.'),
});

export const viewLimiter = rateLimit({
  ...common,
  windowMs: 60 * 1000,
  limit: 60,
  message: tooMany('Too many requests. Try again later.'),
});

export const generalLimiter = rateLimit({
  ...common,
  windowMs: 15 * 60 * 1000,
  limit: env.rateLimitMax,
  message: tooMany('Too many requests. Try again later.'),
});
