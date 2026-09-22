import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  // During build (NEXT_PHASE=phase-production-build) or serverless,
  // limit connections to 1 to avoid exhausting the DB pool.
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const connectionLimit = isBuild ? 1 : 5;

  // Append/override connection_limit in the DATABASE_URL
  const baseUrl = process.env.DATABASE_URL ?? '';
  const url = new URL(baseUrl);
  url.searchParams.set('connection_limit', String(connectionLimit));
  url.searchParams.set('pool_timeout', '30');

  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    datasources: {
      db: { url: url.toString() },
    },
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
