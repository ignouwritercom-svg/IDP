import { decodeHTMLStrict } from "entities";

/** Decode stored CMS text, including entities escaped more than once on import.
 * Return plain text only: React (or the rich-text renderer) must still escape it.
 */
export function decodeCmsText(value: string): string {
  let text = value;
  for (let pass = 0; pass < 5 && text.includes("&"); pass++) {
    const decoded = decodeHTMLStrict(text);
    if (decoded === text) break;
    text = decoded;
  }
  return text;
}

/** Strip an imported Markdown heading prefix, preserving inline text spacing. */
export function normalizeCmsHeadingText(value: string): string {
  const text = decodeCmsText(value);
  const heading = /^[ \t]{0,3}#{1,6}(?:[ \t]+|$)/;
  return heading.test(text)
    ? text.replace(heading, "").replace(/[ \t]+#+[ \t]*$/, "")
    : text;
}

export function normalizeCmsTitle(value: string): string {
  return normalizeCmsHeadingText(value).trim();
}

interface CmsTextFields {
  title: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  excerpt?: string | null;
  category?: string | null;
}

/** Normalize public display fields without changing saved data or HTML content. */
export function normalizeCmsEntry<T extends CmsTextFields>(entry: T): T {
  const normalized = { ...entry, title: normalizeCmsTitle(entry.title) };
  if (entry.seoTitle != null) normalized.seoTitle = normalizeCmsTitle(entry.seoTitle);
  if (entry.seoDescription != null) normalized.seoDescription = decodeCmsText(entry.seoDescription);
  if (entry.excerpt != null) normalized.excerpt = decodeCmsText(entry.excerpt);
  if (entry.category != null) normalized.category = decodeCmsText(entry.category);
  return normalized;
}
