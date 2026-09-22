import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  const connectionLimit = isBuild ? 1 : 5;
  const baseUrl = process.env.DATABASE_URL;

  // Build the datasource URL only when DATABASE_URL is available.
  // On Vercel, env vars come from the dashboard (not .env) so this may
  // be undefined during module initialisation in some contexts.
  let datasources: { db: { url: string } } | undefined;

  if (baseUrl) {
    try {
      const url = new URL(baseUrl);
      url.searchParams.set('connection_limit', String(connectionLimit));
      url.searchParams.set('pool_timeout', '30');
      datasources = { db: { url: url.toString() } };
    } catch {
      // Malformed DATABASE_URL – let Prisma fall back to the env var as-is
    }
  }

  return new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    ...(datasources ? { datasources } : {}),
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
