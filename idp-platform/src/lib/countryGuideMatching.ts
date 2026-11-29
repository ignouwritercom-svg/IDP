import { normalizeCmsTitle } from "./cmsText";

export type TravelGuide = { slug: string; title: string };
const aliases: Record<string, string> = {
  "united states": "usa", "united states of america": "usa", "united kingdom": "uk",
  "united arab emirates": "uae", "czechia": "czech republic", "macao": "macau",
  "turkiye": "turkey", "türkiye": "turkey",
  "palestine (state of)": "palestine", "syrian arab republic": "syria",
};
function countryKey(value: string): string {
  const key = value.toLowerCase().trim().replace(/^idp-/, "")
    .replace(/-complete-guide$/, "").replace(/-international-driving-permit$/, "")
    .replace(/-/g, " ").replace(/\s+/g, " ");
  return Object.prototype.hasOwnProperty.call(aliases, key) ? aliases[key] : key;
}

export function findTravelGuideSlug(country: string, guides: TravelGuide[]): string | null {
  if (!country.trim()) return null;
  const key = countryKey(country);
  const exact = guides.find(g => /^idp-.+-complete-guide$/.test(g.slug) && countryKey(g.slug) === key);
  if (exact) return exact.slug;
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const startsWithCountry = new RegExp(`^${escaped}(?:\\s|[:—-])`, "i");
  const titleMatch = guides.find(g => startsWithCountry.test(normalizeCmsTitle(g.title)));
  if (titleMatch) return titleMatch.slug;
  const slugPrefix = key.replace(/ /g, "-");
  const slugMatch = guides.find(g => g.slug === slugPrefix || g.slug.startsWith(slugPrefix + "-"));
  return slugMatch?.slug || null;
}

/** Shared by the legacy country route and sitemap; manual "none/default" is respected. */
export function resolveCountryGuideRedirect(
  slug: string, name: string, guides: TravelGuide[], overrides: Record<string, string> = {},
): string | null {
  const keys = [slug.toLowerCase().trim(), name.toLowerCase().trim()];
  const target = keys.map(key => Object.prototype.hasOwnProperty.call(overrides, key) ? overrides[key] : "")
    .find(value => typeof value === "string" && value.trim())?.trim();
  if (target) {
    if (["none", "default", `/countries/${slug.toLowerCase()}`].includes(target.toLowerCase())) return null;
    return target.startsWith("/") || /^https?:\/\//i.test(target) ? target : `/${target}`;
  }
  const guide = findTravelGuideSlug(name || slug, guides);
  return guide ? `/${guide}` : null;
}
