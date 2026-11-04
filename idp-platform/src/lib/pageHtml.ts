import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

import { ABOUT_HTML_KEY, ABOUT_HTML_ENABLED_KEY } from "@/lib/pageHtmlKeys";

export { ABOUT_HTML_KEY, ABOUT_HTML_ENABLED_KEY, CREDENTIALS_TOKEN } from "@/lib/pageHtmlKeys";

export interface CustomPageHtml {
  enabled: boolean;
  html: string;
}

const loadAboutHtml = unstable_cache(
  async (): Promise<CustomPageHtml> => {
    const rows = await prisma.setting.findMany({
      where: { key: { in: [ABOUT_HTML_KEY, ABOUT_HTML_ENABLED_KEY] } },
    });
    const map = new Map(rows.map((r) => [r.key, r.value]));
    const html = map.get(ABOUT_HTML_KEY) ?? "";
    return { enabled: map.get(ABOUT_HTML_ENABLED_KEY) === "true" && html.trim().length > 0, html };
  },
  ["about-custom-html"],
  { revalidate: 60, tags: ["cms"] }
);

/** On any error the built-in About layout is used (never an empty page). */
export async function getAboutCustomHtml(): Promise<CustomPageHtml> {
  try {
    return await loadAboutHtml();
  } catch (err) {
    console.error("Failed to load custom About HTML:", err);
    return { enabled: false, html: "" };
  }
}
