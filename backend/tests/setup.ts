import { workerDatabaseUrl } from './database';

Object.assign(process.env, {
  NODE_ENV: 'test',
  DATABASE_URL: workerDatabaseUrl(process.env.VITEST_POOL_ID ?? 1),
  JWT_SECRET: 'test-secret-that-is-longer-than-32-characters',
  FRONTEND_URL: 'http://localhost:3000',
  // Empty on purpose: tests must never reach real image storage.
  BLOB_READ_WRITE_TOKEN: '',
  WHATSAPP_NUMBER: '',
});
