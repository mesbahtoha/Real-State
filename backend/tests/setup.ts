import { workerDatabaseUrl } from './database';

Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: workerDatabaseUrl(process.env.VITEST_POOL_ID ?? 1),
  JWT_SECRET: 'test-secret-that-is-longer-than-32-characters',
  FRONTEND_URL: 'http://localhost:3000',
  // Empty on purpose: tests must never reach real image storage.
  CLOUDINARY_CLOUD_NAME: '',
  CLOUDINARY_API_KEY: '',
  CLOUDINARY_API_SECRET: '',
  WHATSAPP_NUMBER: '',
});
