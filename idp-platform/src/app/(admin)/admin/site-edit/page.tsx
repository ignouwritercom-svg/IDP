import { prisma } from "@/lib/prisma";
import { SiteEditClient } from "@/components/admin/SiteEditClient";

export const dynamic = "force-dynamic";

export default async function AdminSiteEditPage() {
  const settings = await prisma.setting.findMany({
    where: {
      OR: [
        { key: { startsWith: "site_edit:" } },
        // Admin-editable raw page HTML + its on/off flag (page_html:*, page_html_enabled:*)
        { key: { startsWith: "page_html" } },
      ],
    },
  });

  const initialSettings: Record<string, string> = {};
  settings.forEach((s) => {
    initialSettings[s.key] = s.value;
  });

  return <SiteEditClient initialSettings={initialSettings} />;
}
