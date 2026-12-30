import 'dotenv/config';
import { Prisma, PrismaClient } from '@prisma/client';

/**
 * Every wait has an end, and together they fit in the 30 seconds a request may take on Vercel:
 * a query on a dead connection (8) + a new connection to a sleeping Neon database (12) + the query again (8).
 * Values already in DATABASE_URL win.
 */
const LIMITS = { connect_timeout: 12, pool_timeout: 12, socket_timeout: 8 };
/** Vercel freezes idle copies of the API, and connections can die meanwhile. Do not reuse old ones there. */
const SERVERLESS_LIMITS = { ...LIMITS, max_idle_connection_lifetime: 60 };

export function patientUrl(address: string | undefined, serverless = Boolean(process.env.VERCEL)): string | undefined {
  if (!address) return undefined;
  const extra = Object.entries(serverless ? SERVERLESS_LIMITS : LIMITS)
    .filter(([key]) => !new RegExp(`[?&]${key}=`).test(address))
    .map(([key, value]) => `${key}=${value}`);
  return extra.length ? `${address}${address.includes('?') ? '&' : '?'}${extra.join('&')}` : address;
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
        try {
          return await query(args);
        } catch (err) {
          if (!lostConnection(err)) throw err;
          await renew(used);
          if (!READS.test(operation)) throw err;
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
