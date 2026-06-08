import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ClerkProvider } from "@/lib/clerk";
import { AdminLayoutShell } from "@/components/admin/AdminLayoutShell";

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireRole("ADMIN");

  // Fetch pending review applications count for notification badge
  const pendingCount = await prisma.application.count({
    where: { status: "UNDER_REVIEW" },
  });

  return (
    <ClerkProvider>
      <AdminLayoutShell pendingCount={pendingCount}>
        {children}
      </AdminLayoutShell>
    </ClerkProvider>
  );
}
