import { decodeCmsText } from "@/lib/cmsText";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/dbRetry";

export interface CountryGuideItem {
  /** CMS page slug, e.g. "idp-thailand-complete-guide" (lives at /<slug>) */
  slug: string;
  /** Display name derived from the slug, e.g. "Thailand" */
  name: string;
  flag: string;
  description: string;
}

const ACRONYMS: Record<string, string> = { uae: "UAE", uk: "UK", usa: "USA" };
const SMALL_WORDS = new Set(["and", "of", "the"]);

function slugToName(slug: string): string {
  const base = slug.replace(/^idp-/, "").replace(/-complete-guide$/, "");
  return base
    .split("-")
    .map((w, i) => (ACRONYMS[w] ?? (i > 0 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))))
    .join(" ");
}

/**
 * All published country guides = active CMS pages whose slug is idp-<country>-complete-guide.
 * Add a new guide in Admin → Pages with that slug pattern and it appears here automatically.
 * Throws on database failure (never returns an empty list for a DB error).
 */
export async function getCountryGuides(): Promise<CountryGuideItem[]> {
  const [pages, countries] = await Promise.all([
    withDbRetry(
      () =>
        prisma.page.findMany({
          where: { isActive: true, slug: { startsWith: "idp-", endsWith: "-complete-guide" } },
          select: { slug: true, seoDescription: true },
          orderBy: { slug: "asc" },
        }),
      "country guides pages"
    ),
    withDbRetry(() => prisma.country.findMany({ select: { name: true, flag: true } }), "country guides flags"),
  ]);

  const flagByName = new Map(countries.map((c) => [c.name.trim().toLowerCase(), c.flag]));

  return pages
    .map((p) => {
      const name = slugToName(p.slug);
      return {
        slug: p.slug,
        name,
        flag: flagByName.get(name.toLowerCase()) || "🌍",
        description:
          decodeCmsText((p.seoDescription || "").replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "").replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim().slice(0, 240) ||
          `International Driving Permit requirements, driving rules and local tips for ${name}.`,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
