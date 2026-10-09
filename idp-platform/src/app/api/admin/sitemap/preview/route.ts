import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import {
  buildSitemap,
  sitemapEntriesToXml,
  type SitemapBuildResult,
  type SitemapDraftSettings,
} from "@/lib/sitemapData";

// Always fresh - never cached. This exists specifically so the admin Sitemap
// Manager's preview reflects the admin's settings without waiting on the public
// /sitemap.xml route's ISR window (or on revalidatePath actually invalidating
// it, which isn't reliable for that kind of route).
export const dynamic = "force-dynamic";
export const revalidate = 0;

function toXmlResponse(result: SitemapBuildResult) {
  const body = sitemapEntriesToXml(result.entries);

  // Diagnostics travel as a header (not inline in the XML, which has to stay
  // valid sitemap XML) so the admin UI can show, per section, how many URLs it
  // found and whether its query errored - instead of an empty section looking
  // identical to an intentionally-disabled one.
  const diagnostics = {
    usedRawOverride: result.usedRawOverride,
    savedRawOverrideActive: result.savedRawOverrideActive,
    settingsError: result.settingsError,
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

function sanitizeDraft(raw: any): SitemapDraftSettings {
  const draft: SitemapDraftSettings = {};
  if (!raw || typeof raw !== "object") return draft;
  if (Array.isArray(raw.customEntries)) {
    draft.customEntries = raw.customEntries.filter((e: any) => e && typeof e === "object");
  }
  if (Array.isArray(raw.excludedUrls)) {
    draft.excludedUrls = raw.excludedUrls.filter((u: any) => typeof u === "string");
  }
  for (const key of ["includeCountries", "includeBlogs", "includePages", "includeDestinations"] as const) {
    if (typeof raw[key] === "boolean") draft[key] = raw[key];
  }
  return draft;
}

// GET: what the live site would serve right now (honours a saved raw-XML
// override). Add ?mode=dynamic to ignore the override and see dynamic output.
export async function GET(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const ignoreRawOverride = req.nextUrl.searchParams.get("mode") === "dynamic";
  const result = await buildSitemap({ ignoreRawOverride });
  return toXmlResponse(result);
}

// POST: dynamic output for the admin's *unsaved* draft settings. Always ignores
// the saved raw-XML override, so "Reset to Dynamic" / "Refresh" can never come
// back showing a frozen snapshot, and edits show up before they are saved.
export async function POST(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const result = await buildSitemap({ draft: sanitizeDraft(body), ignoreRawOverride: true });
  return toXmlResponse(result);
}
