import htmlNamedEntities from "./htmlNamedEntities.json";

// Semicolon-terminated named references from the WHATWG HTML standard:
// https://html.spec.whatwg.org/entities.json (snapshot: 2026-11-28).
// Keep this data in the repository so both server and client builds need no
// additional package installation to display existing CMS titles correctly.
const namedEntities: Readonly<Record<string, string>> = htmlNamedEntities;

// HTML's legacy numeric reference replacements (Windows-1252).
// https://html.spec.whatwg.org/multipage/parsing.html#numeric-character-reference-end-state
const numericReplacements: Readonly<Record<number, number>> = {
  0x80: 0x20ac, 0x82: 0x201a, 0x83: 0x0192, 0x84: 0x201e,
  0x85: 0x2026, 0x86: 0x2020, 0x87: 0x2021, 0x88: 0x02c6,
  0x89: 0x2030, 0x8a: 0x0160, 0x8b: 0x2039, 0x8c: 0x0152,
  0x8e: 0x017d, 0x91: 0x2018, 0x92: 0x2019, 0x93: 0x201c,
  0x94: 0x201d, 0x95: 0x2022, 0x96: 0x2013, 0x97: 0x2014,
  0x98: 0x02dc, 0x99: 0x2122, 0x9a: 0x0161, 0x9b: 0x203a,
  0x9c: 0x0153, 0x9e: 0x017e, 0x9f: 0x0178,
};

function decodeCharacterReferences(value: string): string {
  return value.replace(/&(?:#(x[\da-f]+|\d+)|([a-z][a-z\d]*));/gi,
    (reference: string, numeric: string | undefined, name: string | undefined) => {
      if (name !== undefined) {
        return Object.prototype.hasOwnProperty.call(namedEntities, name)
          ? namedEntities[name]
          : reference;
      }
      const hexadecimal = numeric![0].toLowerCase() === "x";
      const point = Number.parseInt(hexadecimal ? numeric!.slice(1) : numeric!, hexadecimal ? 16 : 10);
      if (point === 0 || point > 0x10ffff || (point >= 0xd800 && point <= 0xdfff)) {
        return "\ufffd";
      }
      return String.fromCodePoint(numericReplacements[point] ?? point);
    });
}

/** Decode stored CMS text, including entities escaped more than once on import.
 * Return plain text only: React (or the rich-text renderer) must still escape it.
 */
export function decodeCmsText(value: string): string {
  let text = value;
  for (let pass = 0; pass < 5 && text.includes("&"); pass++) {
    const decoded = decodeCharacterReferences(text);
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

/** Extract readable preview text; never expose imported styles, scripts or editor JSON. */
export function normalizeCmsDescription(value: string): string {
  let text = decodeCmsText(value).trim();
  if (/^\s*\{\s*"type"\s*:\s*"doc"/.test(text)) {
    try {
      const read = (node: { text?: string; content?: unknown[] }): string =>
        typeof node.text === "string" ? node.text : Array.isArray(node.content)
          ? node.content.map(child => read(child as Parameters<typeof read>[0])).join(" ") : "";
      text = read(JSON.parse(text));
    } catch {
      return "";
    }
  }
  text = text
    .replace(/<!--[^]*?(?:-->|$)/g, " ")
    .replace(/<(style|script|noscript|template)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/gi, " ")
    .replace(/<\/?[a-z](?:[^>"']|"[^"]*"|'[^']*')*>/gi, " ")
    .replace(/<\/?[a-z][^>]*$/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  // Some imports saved an already-truncated stylesheet without its <style> tag.
  // Reject that fragment so callers use their readable, page-specific fallback.
  if (/[{}]/.test(text) && /(?:font-family|font-size|line-height|background(?:-color)?|margin(?:-\w+)?|padding(?:-\w+)?|border-collapse|display|grid-template-columns)\s*:/i.test(text)) {
    return "";
  }
  return text;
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
  if (entry.seoDescription != null) normalized.seoDescription = normalizeCmsDescription(entry.seoDescription);
  if (entry.excerpt != null) normalized.excerpt = normalizeCmsDescription(entry.excerpt);
  if (entry.category != null) normalized.category = decodeCmsText(entry.category);
  return normalized;
}
