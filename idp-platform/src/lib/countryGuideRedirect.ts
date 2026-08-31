import { prisma } from "@/lib/prisma";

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

    if (!guides.length) return null;

    const raw = countryNameOrSlug.trim().toLowerCase();
    
    // Normalize country name / slug (e.g. "albania-international-driving-permit" -> "albania")
    const countryBaseName = raw
      .replace(/-international-driving-permit$/i, "")
      .replace(/-/g, " ")
      .trim();

    const countrySlugBase = countryBaseName.replace(/\s+/g, "-");

    // 1. Exact or prefix match on title (e.g., "Albania Complete Driving...")
    let match = guides.find((g) => {
      const titleLower = g.title.toLowerCase();
      return (
        titleLower.startsWith(countryBaseName + " ") ||
        titleLower.startsWith(countryBaseName + ":") ||
        titleLower.startsWith(countryBaseName + "—") ||
        titleLower.startsWith(countryBaseName + " -")
      );
    });

    // 2. Prefix match on slug (e.g., "albania-complete-driving...")
    if (!match) {
      match = guides.find((g) => {
        const slugLower = g.slug.toLowerCase();
        return slugLower === countrySlugBase || slugLower.startsWith(countrySlugBase + "-");
      });
    }

    // 3. Word boundary match in title
    if (!match) {
      match = guides.find((g) => {
        const titleLower = g.title.toLowerCase();
        const regex = new RegExp(`\\b${countryBaseName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, "i");
        return regex.test(titleLower);
      });
    }

    return match ? match.slug : null;
  } catch (error) {
    console.error("Error finding travel guide for country:", error);
    return null;
  }
}

/**
 * Returns a map of country names / slugs to their matching Travel Guide slug.
 * Useful for bulk client components like CountryList or IDPListClient.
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
