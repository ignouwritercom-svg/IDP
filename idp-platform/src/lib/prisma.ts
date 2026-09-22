import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const isBuild = process.env.NEXT_PHASE === 'phase-production-build';
  // IMPORTANT: this app connects directly to RDS with no pooler (no RDS
  // Proxy / PgBouncer / Accelerate) in front of it. On Vercel, every
  // concurrent serverless function instance gets its own PrismaClient, each
  // opening its own set of connections — a connection_limit of 5 here was
  // multiplying into 50-100+ simultaneous connections under normal traffic
  // and exhausting RDS's max_connections almost immediately (see the
  // "remaining connection slots are reserved for the rds_reserved role"
  // errors). Dropping this to 1 per instance is the standard mitigation for
  // Prisma + serverless without a pooler: it trades per-instance connection
  // reuse for a much smaller total connection footprint across all
  // instances. This is a stopgap, not a fix — the durable fix is putting
  // RDS Proxy (or another pooler) in front of the database.
  const connectionLimit = isBuild ? 1 : 1;
  // Fail fast instead of queueing behind an already-saturated pool for 30s,
  // which was letting requests pile up and made the retry/backlog worse.
  const poolTimeout = isBuild ? 30 : 10;
  const baseUrl = process.env.DATABASE_URL;

  // Build the datasource URL only when DATABASE_URL is available.
  // On Vercel, env vars come from the dashboard (not .env) so this may
  // be undefined during module initialisation in some contexts.
  let datasources: { db: { url: string } } | undefined;

  if (baseUrl) {
    try {
      const url = new URL(baseUrl);
      url.searchParams.set('connection_limit', String(connectionLimit));
      url.searchParams.set('pool_timeout', String(poolTimeout));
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

// Cache on globalThis in every environment, not just non-production. This
// only helps within a single warm serverless instance (it does nothing to
// reduce the total connection count across instances — that's the
// connection_limit change above), but it's free insurance against redundant
// client creation if this module is ever re-evaluated within one instance.
globalForPrisma.prisma = prisma;
