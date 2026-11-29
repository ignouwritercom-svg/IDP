import { prisma } from "@/lib/prisma";
import { findTravelGuideSlug, resolveCountryGuideRedirect } from "@/lib/countryGuideMatching";

/**
 * Returns the slug of the matching "Travel Guides" page under Know More for a given country name or slug.
 * Returns null if no matching travel guide is found.
 */
export async function getTravelGuideSlugForCountry(countryNameOrSlug: string): Promise<string | null> {
  if (!countryNameOrSlug) return null;

  try {
    const guides = await prisma.page.findMany({
      where: {
        isActive: true,
        category: "Travel Guides",
      },
      select: {
        slug: true,
        title: true,
      },
    });

    return findTravelGuideSlug(countryNameOrSlug, guides);
  } catch (error) {
    console.error("Error finding travel guide for country:", error);
    return null;
  }
}

/**
 * Returns a map of country names / slugs to their matching Travel Guide slug.
 * Useful for bulk client components like CountryList.
 */
export async function getAllCountryTravelGuideMap(): Promise<Record<string, string>> {
  const map: Record<string, string> = {};
  try {
    const guides = await prisma.page.findMany({
      where: {
        isActive: true,
        category: "Travel Guides",
      },
      select: {
        slug: true,
        title: true,
      },
    });

    for (const guide of guides) {
      // Extract main country word(s) from title before "Complete", "International", "Driving", "Guide", ":", etc.
      const title = guide.title;
      // Match patterns like "Albania Complete Driving...", "Albania International Driving Permit...", "Albania Driving & IDP Guide..."
      const match = title.match(/^([A-Za-z\s]+?)\s+(?:Complete|International|Driving|IDP|Guide|202\d|:|-|—)/i);
      if (match && match[1]) {
        const countryName = match[1].trim();
        if (countryName && countryName.length > 2) {
          map[countryName.toLowerCase()] = guide.slug;
        }
      }
    }
  } catch (error) {
    console.error("Error building country travel guide map:", error);
  }
  return map;
}

/**
 * Returns the final redirect URL for a country, checking manual override settings first,
 * then falling back to auto-matched Travel Guides.
 */
export async function getTravelGuideRedirectUrlForCountry(
  countrySlug: string,
  countryName?: string
): Promise<string | null> {
  if (!countrySlug && !countryName) return null;

  const slugKey = countrySlug ? countrySlug.trim().toLowerCase() : "";
  const nameKey = countryName ? countryName.trim().toLowerCase() : "";

  const [setting, guides] = await Promise.all([
    prisma.setting.findUnique({ where: { key: "country_redirects_map" } }),
    prisma.page.findMany({
      where: { isActive: true, category: "Travel Guides" },
      select: { slug: true, title: true },
    }),
  ]);
  let overrides: Record<string, string> = {};
  if (setting?.value) {
    try {
      const parsed = JSON.parse(setting.value);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) overrides = parsed;
    } catch { /* Keep auto-matching if the saved map is malformed. */ }
  }
  return resolveCountryGuideRedirect(slugKey, nameKey, guides, overrides);
}
