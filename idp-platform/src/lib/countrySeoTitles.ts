import approvedCountryTitles from "./countrySeoTitles.json";

// Explicit title-only overrides approved from the 2026-11-29 country SEO review.
// Countries on research hold and all other routes continue using their CMS title.
// Apply a replacement only to its reviewed baseline (or its approved value), so
// later explicit CMS SEO-title edits still take precedence. Social metadata
// continues using Page.seoTitle without these title-tag-only replacements.
const titles: Readonly<Record<string, { title: string; previousTitle: string }>> = approvedCountryTitles;

export function getCountrySeoTitle(slug: string, cmsTitle: string): string | undefined {
  if (!Object.prototype.hasOwnProperty.call(titles, slug)) return undefined;
  const approved = titles[slug];
  return cmsTitle === approved.previousTitle || cmsTitle === approved.title
    ? approved.title
    : undefined;
}
