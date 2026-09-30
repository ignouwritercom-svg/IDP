import type { MetadataRoute } from 'next';
import { buildSitemap } from '@/lib/sitemapData';

// ISR: this public route regenerates at most once every 5 minutes instead of
// hitting the DB (6 Prisma queries) on every single crawler request. Admin
// edits don't wait on this window, though - see src/app/api/admin/sitemap/preview
// (used by the Sitemap Manager's Live XML preview), which calls the same
// buildSitemap() below but always fresh, with no cache in between. That's the
// fix for "I save in the admin and the preview doesn't update": the admin was
// previously reading this exact cached route, so it was always at the mercy of
// this revalidate window (and of revalidatePath("/sitemap.xml") actually firing,
// which isn't reliable for this kind of route - see git history on this file).
// Decoupling the admin's read path from this cache removes that dependency
// entirely for the one place where "reflects my last edit" actually matters.
export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { entries } = await buildSitemap();
  return entries;
}
