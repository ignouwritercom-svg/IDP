import { auth, currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { FileText, Clock, CheckCircle, Upload, ArrowRight } from "lucide-react";

export default async function DashboardOverview() {
  const { userId } = await auth();
  const clerkUser = await currentUser();
  const user = await prisma.user.findUnique({
    where: { clerkId: userId! },
    include: { applications: { orderBy: { createdAt: "desc" }, take: 3 } },
  });

  const apps = user?.applications ?? [];
  const stats = {
    total: apps.length,
    pending: apps.filter((a) => a.status === "PENDING").length,
    approved: apps.filter((a) => a.status === "APPROVED").length,
    needsDocs: apps.filter((a) => a.status === "PENDING" && !a.passportUrl).length,
  };

  const firstName = clerkUser?.firstName || user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Welcome */}
      <div className="bg-gradient-to-br from-navy to-blue rounded-2xl p-6 text-white">
        <h1 className="font-sora font-black text-2xl mb-1">Welcome back, {firstName}! 👋</h1>
        <p className="text-white/70 text-sm">Manage your International Driving Permits from here.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Applications", value: stats.total, icon: FileText, color: "bg-blue/10 text-blue" },
          { label: "Pending", value: stats.pending, icon: Clock, color: "bg-yellow-100 text-yellow-700" },
          { label: "Approved", value: stats.approved, icon: CheckCircle, color: "bg-green-100 text-green-700" },
          { label: "Need Documents", value: stats.needsDocs, icon: Upload, color: "bg-red-100 text-red-600" },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="bg-white border border-border-custom rounded-2xl p-5 flex flex-col gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-sora font-black text-2xl text-navy">{value}</div>
              <div className="text-xs text-muted font-bold">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Applications */}
      {apps.length > 0 ? (
        <div className="bg-white border border-border-custom rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border-custom flex items-center justify-between">
            <h2 className="font-sora font-black text-navy">Recent Applications</h2>
            <Link href="/dashboard/applications" className="text-blue text-xs font-bold hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="divide-y divide-border-custom">
            {apps.slice(0, 3).map((app) => (
              <div key={app.id} className="px-5 py-4 flex items-center justify-between">
                <div>
                  <p className="font-bold text-navy text-sm">{app.productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"} — {app.validity}yr</p>
                  <p className="text-xs text-muted">{new Date(app.createdAt).toLocaleDateString()}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-border-custom rounded-2xl p-10 text-center">
          <div className="text-4xl mb-3">🚗</div>
          <h3 className="font-sora font-black text-navy text-lg mb-2">No applications yet</h3>
          <p className="text-muted text-sm mb-5">Apply for your International Driving Permit in just 5 minutes.</p>
          <Link href="/apply" className="btn-primary px-8 py-3">Apply Now →</Link>
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { href: "/apply", icon: "🚗", title: "Apply for IDP", desc: "Start a new application" },
          { href: "/dashboard/upload", icon: "📎", title: "Upload Documents", desc: "Submit your documents" },
          { href: "/dashboard/download", icon: "📥", title: "Download IDP", desc: "Get your approved IDP" },
        ].map(({ href, icon, title, desc }) => (
          <Link
            key={href}
            href={href}
            className="bg-white border border-border-custom rounded-2xl p-5 hover:border-blue hover:shadow-md transition-all flex items-center gap-4"
          >
            <span className="text-3xl">{icon}</span>
            <div>
              <p className="font-sora font-black text-navy">{title}</p>
              <p className="text-xs text-muted">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { color: string; label: string }> = {
    PENDING: { color: "bg-yellow-100 text-yellow-800", label: "Pending" },
    UNDER_REVIEW: { color: "bg-blue/10 text-blue", label: "Under Review" },
    APPROVED: { color: "bg-green-100 text-green-700", label: "Approved" },
    REJECTED: { color: "bg-red-100 text-red-700", label: "Rejected" },
    COMPLETED: { color: "bg-purple-100 text-purple-700", label: "Completed" },
  };
  const { color, label } = map[status] ?? { color: "bg-gray-100 text-gray-700", label: status };
  return <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full ${color}`}>{label}</span>;
}
