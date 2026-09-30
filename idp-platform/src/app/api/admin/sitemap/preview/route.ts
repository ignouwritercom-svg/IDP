import { NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { buildSitemap } from "@/lib/sitemapData";

// Always fresh - never cached. This exists specifically so the admin Sitemap
// Manager's "Live XML preview" reflects what was just saved, without waiting
// on the public /sitemap.xml route's ISR window (or depending on
// revalidatePath() actually invalidating it, which - see git history on
// src/app/sitemap.ts - isn't reliable for this kind of route).
export const dynamic = "force-dynamic";
export const revalidate = 0;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function toIsoString(date: Date | string | undefined): string {
  if (!date) return new Date().toISOString();
  const d = date instanceof Date ? date : new Date(date);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

export async function GET() {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await buildSitemap();

  const body =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    result.entries
      .map(
        (e) =>
          `<url>\n` +
          `<loc>${escapeXml(e.url)}</loc>\n` +
          `<lastmod>${toIsoString(e.lastModified as any)}</lastmod>\n` +
          `<changefreq>${e.changeFrequency || "monthly"}</changefreq>\n` +
          `<priority>${e.priority ?? 0.7}</priority>\n` +
          `</url>`
      )
      .join("\n") +
    `\n</urlset>\n`;

  // Diagnostics travel as a header (not inline in the XML, which needs to stay
  // valid sitemap XML) so the admin UI can show, per section, how many URLs it
  // found and whether its query errored - instead of an empty section just
  // looking identical to an intentionally-disabled one.
  const diagnostics = {
    usedRawOverride: result.usedRawOverride,
    totalUrls: result.entries.length,
    sections: Object.fromEntries(
      Object.entries(result.sections).map(([key, section]) => [
        key,
        { count: section.count, enabled: section.enabled, error: section.error },
      ])
    ),
  };

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Sitemap-Diagnostics": JSON.stringify(diagnostics),
    },
  });
}
