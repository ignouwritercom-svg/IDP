import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { HOME_FAQS_KEY } from "@/lib/homeFaqs";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: {
          startsWith: "site_edit:",
          not: HOME_FAQS_KEY,
        },
      },
    });

    const cmsData: Record<string, string> = {};
    settings.forEach((s) => {
      cmsData[s.key] = s.value;
    });

    return NextResponse.json(cmsData);
  } catch (e) {
    console.error("Failed to fetch CMS settings:", e);
    return NextResponse.json({ error: "Failed to fetch settings" }, { status: 500 });
  }
}
