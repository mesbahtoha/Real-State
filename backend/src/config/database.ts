import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';

/** Seconds. Every wait has an end; a DATABASE_URL may ask for shorter ones, never for longer. */
const LIMITS = { connect_timeout: 12, pool_timeout: 12, socket_timeout: 8 };
/**
 * On Vercel the API sits near the database, so waits can be short. The worst case, a query on a dead
 * connection (4), a new connection (6) and the query again (4), fits in the 15 seconds of deadline.middleware.
 */
const SERVERLESS_LIMITS = { connect_timeout: 6, pool_timeout: 6, socket_timeout: 4 };
/**
 * Used unless DATABASE_URL says otherwise. Vercel freezes idle copies of the API and connections can die
 * meanwhile, so old ones are not reused. Prisma's own pool size there (3) is less than the dashboard asks for at once.
 */
const SERVERLESS_DEFAULTS = { max_idle_connection_lifetime: 60, connection_limit: 5 };

export function patientUrl(address: string | undefined, serverless = Boolean(process.env.VERCEL)): string | undefined {
  if (!address) return undefined;
  let url = address;
  const add = (key: string, value: number) => (url += `${url.includes('?') ? '&' : '?'}${key}=${value}`);
  for (const [key, max] of Object.entries(serverless ? SERVERLESS_LIMITS : LIMITS)) {
    const chosen = new RegExp(`([?&]${key}=)([^&]*)`).exec(url);
    if (!chosen) add(key, max);
    // 0 means "wait forever" to Prisma.
    else if (!(Number(chosen[2]) > 0 && Number(chosen[2]) <= max)) url = url.replace(chosen[0], `${chosen[1]}${max}`);
  }
  if (serverless) for (const [key, value] of Object.entries(SERVERLESS_DEFAULTS)) if (!new RegExp(`[?&]${key}=`).test(url)) add(key, value);
  return url;
}

const codeOf = (err: unknown) => (err instanceof Prisma.PrismaClientKnownRequestError ? err.code : undefined);

/** The connection stopped answering (P1008), was closed (P1017), or did so during a raw query, which has no code of its own. */
function lostConnection(err: unknown): boolean {
  const code = codeOf(err);
  return code === 'P1008' || code === 'P1017' || (code === 'P2010' && (err as Prisma.PrismaClientKnownRequestError).meta?.code === 'N/A');
}

/** The database could not be reached, as opposed to refusing what it was asked. */
export function databaseUnavailable(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientInitializationError || lostConnection(err) || ['P1001', 'P1002', 'P2024'].includes(codeOf(err) ?? '');
}

/** Safe to ask twice. A write may have been carried out even though its answer never came. */
const READS = /^(find|count$|aggregate$|groupBy$|\$queryRaw$)/;

/**
 * Prisma keeps a connection that stopped answering in its pool and hands it out again, so every later
 * request would fail too. Reconnecting is the only way to drop it. Running queries finish first and
 * new ones wait, so this does not disturb other requests.
 */
export function createClient(address: string | undefined): PrismaClient {
  const base = new PrismaClient({
    datasourceUrl: patientUrl(address),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
  let connection = 0;
  let renewing: Promise<void> | undefined;
  /** Queries that fail together share one reconnect. */
  const renew = (failed: number) => {
    if (failed === connection) {
      connection++;
      renewing = base.$disconnect().catch(() => undefined);
    }
    return renewing;
  };

  const client = base.$extends({
    query: {
      async $allOperations({ operation, args, query }) {
        const used = connection;
        const start = Date.now();
        try {
          return await query(args);
        } catch (err) {
          const lost = lostConnection(err);
          if (lost) await renew(used);
          // A database that refused at once may be waking up. After a full wait there is no time for another.
          const again = lost || (databaseUnavailable(err) && Date.now() - start < 2000);
          if (!again || !READS.test(operation)) throw err;
          return query(args);
        }
      },
    },
  });
  // Only the behaviour of queries changes, not their types.
  return client as unknown as PrismaClient;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createClient(process.env.DATABASE_URL);

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
