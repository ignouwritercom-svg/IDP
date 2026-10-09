import { buildSitemap, sitemapEntriesToXml } from "@/lib/sitemapData";

// Why this is a Route Handler and not the usual app/sitemap.ts:
// the metadata-file version was prerendered and cached by Next, and in production
// it was observed serving the SAME copy for 20+ hours (age 73436s) even though it
// declared `revalidate = 300` - neither the timer nor revalidatePath("/sitemap.xml")
// ever refreshed it. That is why admin edits and new pages/posts never showed up.
//
// Here nothing is prerendered. Every cache miss rebuilds from the database, and the
// only caching is a short CDN window (s-maxage) that we control, so the live file is
// never more than about a minute behind the admin and crawlers don't hammer the DB.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const result = await buildSitemap();

  // If a content query (or the settings query) failed, fail loudly instead of
  // publishing a sitemap with whole sections silently missing. Crawlers treat 503
  // as temporary and keep their previous copy; no-store keeps the CDN from caching it.
  const failed = [
    ...(result.settingsError ? [`settings: ${result.settingsError}`] : []),
    ...Object.entries(result.sections)
      .filter(([, section]) => section.error)
      .map(([key, section]) => `${key}: ${section.error}`),
  ];
  if (failed.length > 0) {
    console.error("sitemap.xml: refusing to serve a partial sitemap:", failed);
    return new Response("Sitemap temporarily unavailable. Please retry shortly.\n", {
      status: 503,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Retry-After": "120",
        "Cache-Control": "no-store",
      },
    });
  }

  return new Response(sitemapEntriesToXml(result.entries), {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=60",
    },
  });
}
