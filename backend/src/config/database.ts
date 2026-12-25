import 'dotenv/config';
import { PrismaClient } from '@prisma/client';

/**
 * Free hosted databases such as Neon go to sleep when unused and can need more than Prisma's usual
 * 5 seconds to wake up. Values already in DATABASE_URL win.
 */
export function patientUrl(address: string | undefined): string | undefined {
  if (!address) return undefined;
  const extra = ['connect_timeout', 'pool_timeout'].filter((key) => !new RegExp(`[?&]${key}=`).test(address)).map((key) => `${key}=30`);
  return extra.length ? `${address}${address.includes('?') ? '&' : '?'}${extra.join('&')}` : address;
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasourceUrl: patientUrl(process.env.DATABASE_URL),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
