import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { StatusBadge } from "../page";

export default async function ApplicationsPage() {
  const { userId } = await auth();
  const user = await prisma.user.findUnique({
    where: { clerkId: userId! },
    include: { applications: { orderBy: { createdAt: "desc" }, include: { payment: true } } },
  });

  const apps = user?.applications ?? [];

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-sora font-black text-navy text-2xl">My Applications</h1>
        <Link href="/apply" className="btn-primary px-5 py-2.5 text-sm">+ New IDP</Link>
      </div>

      {apps.length === 0 ? (
        <div className="bg-white border border-border-custom rounded-2xl p-10 text-center">
          <p className="text-muted">No applications yet.</p>
          <Link href="/apply" className="btn-primary inline-block mt-4 px-6 py-3">Apply Now</Link>
        </div>
      ) : (
        <div className="bg-white border border-border-custom rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-navy text-white text-xs uppercase tracking-wider">
                  <th className="p-4 text-left">ID</th>
                  <th className="p-4 text-left">Product</th>
                  <th className="p-4 text-left">Validity</th>
                  <th className="p-4 text-left">Amount</th>
                  <th className="p-4 text-left">Status</th>
                  <th className="p-4 text-left">Date</th>
                  <th className="p-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom">
                {apps.map((app) => (
                  <tr key={app.id} className="hover:bg-bg-custom transition-colors">
                    <td className="p-4 font-mono font-bold text-xs text-muted">{app.idpNumber || `#${app.id.slice(-8).toUpperCase()}`}</td>
                    <td className="p-4 font-bold text-navy">{app.productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"}</td>
                    <td className="p-4 text-muted">{app.validity}yr</td>
                    <td className="p-4 font-bold">${app.finalAmount} {app.currency}</td>
                    <td className="p-4"><StatusBadge status={app.status} /></td>
                    <td className="p-4 text-muted">{new Date(app.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        {(app.status === "PENDING") && !app.passportUrl && (
                          <Link href="/dashboard/upload" className="text-[11px] font-bold text-blue hover:underline">Upload Docs</Link>
                        )}
                        {app.status !== "APPROVED" && app.status !== "COMPLETED" && (
                          <Link href={`/dashboard/applications/${app.id}/edit`} className="text-[11px] font-bold text-orange-600 hover:underline">Edit Form</Link>
                        )}
                        {app.status === "APPROVED" && app.pdfBookletUrl && (
                          <Link href="/dashboard/download" className="text-[11px] font-bold text-green-600 hover:underline">Download</Link>
                        )}
                        <Link href={`/verify/${app.id}`} className="text-[11px] font-bold text-muted hover:underline">Verify</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
