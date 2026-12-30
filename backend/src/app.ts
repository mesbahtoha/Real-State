/// <reference path="./types/express.d.ts" />
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env';
import routes from './routes';
import { deadline } from './middlewares/deadline.middleware';
import { asyncHandler } from './utils/asyncHandler';
import { notFound } from './middlewares/notFound.middleware';
import { errorHandler } from './middlewares/error.middleware';
import { generalLimiter } from './middlewares/rateLimit.middleware';
import { prisma } from './config/database';

export function createApp() {
  const app = express();

  app.set('trust proxy', env.trustProxy);
  app.use(helmet());
  // Before everything that can fail or wait, so error answers can be read by the site too.
  app.use(cors({ origin: env.frontendOrigins, credentials: true, maxAge: 7200 }));
  app.use(deadline());
  app.use(express.json({ limit: '1mb' }));
  app.use(cookieParser());
  if (!env.isTest) app.use(morgan(env.isProduction ? 'combined' : 'dev'));

  // Registered before the rate limiter so uptime checks are never throttled.
  app.get('/health', asyncHandler(async (_req, res) => {
    let database: 'up' | 'down' = 'up';
    try {
      await prisma.$queryRaw`SELECT 1`;
    } catch {
      database = 'down';
    }
    res.status(database === 'up' ? 200 : 503).json({
      success: database === 'up',
      message: database === 'up' ? 'Real Estate API is running' : 'Database is unreachable',
      timestamp: new Date().toISOString(),
      database,
    });
  }));

  if (env.uploadDir) {
    // File names are random and never reused, so browsers may keep them.
    app.use('/uploads', express.static(env.uploadDir, { index: false, immutable: true, maxAge: '365d' }));
  }

  app.use(generalLimiter);
  app.use('/api/v1', routes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
