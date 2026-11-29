import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/prisma";

/**
 * Server-side loader for the admin-editable site text ("site_edit:*" settings).
 *
 * The root layout passes this to <CMSProvider initialData=...> so the very first
 * HTML already contains the final CMS text. Before this, the page rendered the
 * hard-coded defaults first and swapped to the CMS text after /api/cms returned,
 * which showed up as the homepage text changing by itself on every visit.
 */
export const getCmsData = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const settings = await prisma.setting.findMany({
      where: { key: { startsWith: "site_edit:" } },
    });
    const data: Record<string, string> = {};
    for (const s of settings) data[s.key] = s.value;
    return data;
  },
  ["cms-site-edit-data"],
  // Admin settings saves expire the "cms" tag immediately. A one-hour fallback
  // avoids making every public route regenerate each minute without an edit.
  { revalidate: 3600, tags: ["cms"] }
);

export async function getCmsDataSafe(): Promise<Record<string, string>> {
  try {
    return await getCmsData();
  } catch (err) {
    console.error("Failed to load CMS data for layout:", err);
    return {};
  }
}
