import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function GET(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const settings = await prisma.setting.findMany({
    orderBy: { key: "asc" },
  });

  return NextResponse.json(settings);
}

export async function POST(req: NextRequest) {
  try {
    const isAdmin = await checkRoleApi("ADMIN");
    if (!isAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    if (!Array.isArray(body)) {
      return NextResponse.json({ error: "Body must be an array of settings key-value entries" }, { status: 400 });
    }

    const validItems = body.filter(
      (item) => item && typeof item.key === "string" && item.key.trim() !== ""
    );

    // Upsert items using high-performance transaction batch
    if (validItems.length > 0) {
      try {
        await prisma.$transaction(
          validItems.map((item) => {
            const valStr = item.value === undefined || item.value === null ? "" : String(item.value);
            return prisma.setting.upsert({
              where: { key: item.key },
              update: { value: valStr },
              create: { key: item.key, value: valStr },
            });
          })
        );
      } catch (txErr) {
        console.warn("Batch transaction failed, falling back to sequential upserts:", txErr);
        for (const item of validItems) {
          const valStr = item.value === undefined || item.value === null ? "" : String(item.value);
          try {
            await prisma.setting.upsert({
              where: { key: item.key },
              update: { value: valStr },
              create: { key: item.key, value: valStr },
            });
          } catch (itemErr) {
            console.error(`Failed to upsert setting key "${item.key}":`, itemErr);
          }
        }
      }
    }

    // Revalidate public page caches
    try {
      revalidatePath("/");
      revalidatePath("/contact");
    } catch (revErr) {
      console.warn("Revalidation warning:", revErr);
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Settings update failed:", error);
    return NextResponse.json({ error: error.message || "Failed to update settings" }, { status: 500 });
  }
}
