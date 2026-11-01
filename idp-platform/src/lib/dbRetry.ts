/**
 * Read-with-retry for public pages.
 *
 * WHY THIS EXISTS: public pages used to do
 *     try { page = await prisma.x.find...() } catch { /* ignore *\/ }
 *     if (!page) notFound();
 * so any transient database error (pool timeout, connection reset, RDS connection
 * limit) was turned into a real 404 — and with ISR that 404 could be cached and
 * served to Googlebot and visitors until the next revalidation ("404, refresh and
 * it opens"; "server connectivity" errors in Search Console).
 *
 * Use this instead: it retries a few times, and if the database still fails it
 * THROWS, so Next.js shows an error / keeps serving the last good ISR copy
 * instead of caching a false 404. Only a successful query that returns null may
 * lead to notFound().
 */
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function withDbRetry<T>(fn: () => Promise<T>, label: string, attempts = 4): Promise<T> {
  let lastErr: unknown;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      console.error(`[db] ${label} failed (attempt ${i}/${attempts}):`, err instanceof Error ? err.message : err);
      if (i < attempts) await sleep(300 * i);
    }
  }
  throw lastErr;
}
