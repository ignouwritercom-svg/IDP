import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";
import { ClerkProvider } from "@/lib/clerk";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRole("ADMIN");

  // Fetch pending review applications count for notification badge
  let pendingCount = 0;
  try {
    pendingCount = await prisma.application.count({
      where: { status: "UNDER_REVIEW" },
    });
  } catch (err) {
    console.error("[AdminLayout] Failed to fetch pending count:", err);
  }

  return (
    <ClerkProvider>
      <AdminLayoutShell pendingCount={pendingCount}>
        {children}
      </AdminLayoutShell>
    </ClerkProvider>
  );
}
