import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, DollarSign, Clock, Truck, ChevronRight, Check } from "lucide-react";
import { format } from "date-fns";

export default async function AdminDashboardOverview() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    totalApps,
    pendingReview,
    revenueTodayAggr,
    shippedToday,
    recentApps,
  ] = await Promise.all([
    prisma.application.count(),
    prisma.application.count({ where: { status: { in: ["UNDER_REVIEW", "PENDING"] } } }),
    prisma.payment.aggregate({
      where: {
        status: "COMPLETED",
        createdAt: { gte: todayStart },
      },
      _sum: { amount: true },
    }),
    prisma.shipment.count({
      where: {
        dispatchedAt: { gte: todayStart },
      },
    }),
    prisma.application.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { payment: true },
    }),
  ]);

  const revenueToday = revenueTodayAggr._sum.amount || 0;

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-navy to-blue rounded-3xl p-6 md:p-8 text-white relative overflow-hidden shadow-xl shadow-blue/10">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/5 blur-xl" />
        <div className="relative z-10 space-y-2">
          <span className="glass-pill inline-flex px-3 py-1 rounded-full uppercase tracking-wider text-[9px] text-white">
            Overview Panel
          </span>
          <h1 className="font-sora font-black text-2xl md:text-3xl">DIA Control Center</h1>
          <p className="text-white/70 text-sm max-w-xl">
            Real-time insights, document approvals, shipping logistics, and SaaS integrations.
          </p>
        </div>
      </div>

      {/* Grid Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total Applications", value: totalApps, icon: FileText, color: "bg-blue/10 text-blue" },
          { label: "Revenue Today", value: `$${revenueToday.toFixed(2)}`, icon: DollarSign, color: "bg-green-100 text-green-700" },
          { label: "Pending Review", value: pendingReview, icon: Clock, color: "bg-yellow-100 text-yellow-700" },
          { label: "Shipped Today", value: shippedToday, icon: Truck, color: "bg-purple-100 text-purple-700" },
        ].map((item) => (
          <div key={item.label} className="bg-white border border-border-custom rounded-2xl p-5 flex flex-col gap-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted">{item.label}</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${item.color}`}>
                <item.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="font-sora font-black text-2xl text-navy">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Action Hub & Recent Table */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Table - Left 2 Columns */}
        <div className="bg-white border border-border-custom rounded-2xl shadow-sm overflow-hidden md:col-span-2">
          <div className="px-5 py-4 border-b border-border-custom flex items-center justify-between">
            <h2 className="font-sora font-black text-navy text-sm">Recent Applications</h2>
            <Link
              href="/admin/applications"
              className="text-blue text-xs font-bold hover:underline flex items-center gap-1"
            >
              View all <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-bg-custom text-muted uppercase font-bold text-[9px] border-b border-border-custom">
                <tr>
                  <th className="px-5 py-3">Applicant</th>
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-custom">
                {recentApps.map((app) => (
                  <tr key={app.id} className="hover:bg-bg-custom/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-bold text-navy">{app.fullName}</div>
                      <div className="text-[10px] text-muted">{app.email}</div>
                    </td>
                    <td className="px-5 py-3 font-bold text-navy/80">
                      {app.productType === "NFC_KIT" ? "NFC Kit" : "Digital"} · {app.validity}yr
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        app.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        app.status === 'UNDER_REVIEW' ? 'bg-blue/10 text-blue' :
                        app.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        app.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {app.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right font-bold text-navy">
                      ${app.finalAmount.toFixed(2)}
                    </td>
                  </tr>
                ))}
                {recentApps.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-10 text-muted">
                      No applications found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Action Panel - Right 1 Column */}
        <div className="space-y-4">
          <div className="bg-white border border-border-custom rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-sm">Quick Actions</h3>
            <div className="grid gap-2">
              <Link
                href="/admin/applications?status=UNDER_REVIEW"
                className="w-full btn-secondary py-3 flex items-center justify-center gap-2 text-xs font-black"
              >
                <Clock className="w-4 h-4" /> Review Pending Applications
              </Link>
              <Link
                href="/admin/shipments"
                className="w-full border-2 border-border-custom hover:border-navy hover:bg-bg-custom rounded-xl py-3 flex items-center justify-center gap-2 text-xs font-bold text-navy transition-all"
              >
                <Truck className="w-4 h-4" /> Track Shipments
              </Link>
            </div>
          </div>

          <div className="bg-white border border-border-custom rounded-2xl p-5 shadow-sm space-y-3">
            <h3 className="font-sora font-black text-navy text-sm">Compliance Note</h3>
            <p className="text-muted text-xs leading-relaxed">
              Ensure all generated IDP Booklets and ID Cards are matching the official UN Convention formats (1949/1968). Crosscheck uploaded license photos with passport names carefully.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
