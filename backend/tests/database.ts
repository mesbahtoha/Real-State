const url = process.env.TEST_DATABASE_URL ?? 'postgresql://postgres:postgres@127.0.0.1:5432/estate_test';

/** Address of one worker's private schema inside the test database. */
export function workerDatabaseUrl(worker: string | number): string {
  const parsed = new URL(url);
  // The suite empties tables, so it only ever runs against a local test database.
  if (!['localhost', '127.0.0.1'].includes(parsed.hostname) || !/test/i.test(parsed.pathname)) {
    throw new Error('TEST_DATABASE_URL must point at a local database with "test" in its name');
  }
  parsed.searchParams.set('schema', `worker_${worker}`);
  return parsed.toString();
}
