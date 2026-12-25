import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import { workerDatabaseUrl } from './database';

const WORKERS = [1, 2, 3];

export default async function migrateWorkerSchemas() {
  for (const w of WORKERS) {
    // One at a time: Prisma takes a database-wide lock while migrating.
    await promisify(exec)('node node_modules/prisma/build/index.js migrate deploy', {
      env: { ...process.env, DATABASE_URL: workerDatabaseUrl(w) },
    });
  }
}
