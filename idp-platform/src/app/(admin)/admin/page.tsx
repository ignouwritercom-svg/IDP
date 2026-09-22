import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { FileText, DollarSign, Clock, Truck } from "lucide-react";
import { AdminDashboardTabs } from "@/components/admin/AdminDashboardTabs";

export default async function AdminDashboardOverview() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  let totalApps = 0;
  let pendingReview = 0;
  let revenueTodayPayments: { amount: number; currency: string }[] = [];
  let shippedToday = 0;
  let recentApps: Awaited<ReturnType<typeof prisma.application.findMany<{ include: { payment: true } }>>> = [];
  let pendingRequestsRaw: Awaited<ReturnType<typeof prisma.user.findMany<{ include: { _count: { select: { applications: true } } } }>>> = [];
  let pendingPartnerRequestsRaw: Awaited<ReturnType<typeof prisma.partnerRequest.findMany>> = [];

  // Each of these dashboard queries is independent; if one fails (a schema
  // mismatch, a missing table, a transient DB blip) we don't want it taking
  // down the entire admin dashboard with an uncaught error. We fail safe
  // per-query with sane empty defaults and log the real error server-side.
  try {
    [
      totalApps,
      pendingReview,
      revenueTodayPayments,
      shippedToday,
      recentApps,
      pendingRequestsRaw,
      pendingPartnerRequestsRaw,
    ] = await Promise.all([
      prisma.application.count(),
      prisma.application.count({ where: { status: { in: ["UNDER_REVIEW", "PENDING"] } } }),
      prisma.payment.findMany({
        where: {
          status: "COMPLETED",
          createdAt: { gte: todayStart },
        },
        select: {
          amount: true,
          currency: true,
        },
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
      prisma.user.findMany({
        where: { multipleIdpStatus: "REQUESTED" },
        orderBy: { updatedAt: "desc" },
        include: {
          _count: {
            select: { applications: true },
          },
        },
      }),
      prisma.partnerRequest.findMany({
        where: { status: "PENDING" },
        orderBy: { createdAt: "desc" },
      }),
    ]);
  } catch (err) {
    console.error("[AdminDashboardOverview] Failed to load dashboard metrics:", err);
  }

  let rates: Record<string, number> = {};
  try {
    const { fetchRates } = await import("@/lib/currency");
    rates = await fetchRates();
  } catch (err) {
    console.error("[AdminDashboardOverview] Failed to fetch exchange rates:", err);
  }

  const revenueToday = revenueTodayPayments.reduce((sum, pay) => {
    const rate = rates[pay.currency.toUpperCase()] || 1;
    return sum + (pay.amount / rate);
  }, 0);

  const pendingRequests = pendingRequestsRaw.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    updatedAt: u.updatedAt.toISOString(),
    _count: {
      applications: u._count.applications,
    },
  }));

  const pendingPartnerRequests = pendingPartnerRequestsRaw.map((r) => ({
    id: r.id,
    name: r.name,
    email: r.email,
    phone: r.phone,
    address: r.address,
    createdAt: r.createdAt.toISOString(),
  }));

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
          {
            label: "Total Applications",
            value: totalApps,
            icon: FileText,
            color: "bg-blue/10 text-blue",
            href: "/admin/applications",
          },
          {
            label: "Revenue Today",
            value: `$${revenueToday.toFixed(2)}`,
            icon: DollarSign,
            color: "bg-green-100 text-green-700",
            href: "/admin/payments",
          },
          {
            label: "Pending Review",
            value: pendingReview,
            icon: Clock,
            color: "bg-yellow-100 text-yellow-700",
            href: "/admin/applications?status=UNDER_REVIEW",
          },
          {
            label: "Shipped Today",
            value: shippedToday,
            icon: Truck,
            color: "bg-purple-100 text-purple-700",
            href: "/admin/shipments",
          },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="bg-white border border-border-custom rounded-2xl p-5 flex flex-col gap-4 shadow-sm hover:border-blue hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer block"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted">{item.label}</span>
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${item.color}`}>
                <item.icon className="w-4 h-4" />
              </div>
            </div>
            <div className="font-sora font-black text-2xl text-navy">{item.value}</div>
          </Link>
        ))}
      </div>

      {/* Action Hub & Recent Table */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Table / Tabs - Left 2 Columns */}
        <AdminDashboardTabs
          recentApps={recentApps.map((app) => ({
            id: app.id,
            fullName: app.fullName,
            email: app.email,
            productType: app.productType,
            validity: app.validity,
            status: app.status,
            finalAmount: app.finalAmount,
            currency: app.currency,
          }))}
          initialPendingRequests={pendingRequests}
          initialPendingPartnerRequests={pendingPartnerRequests}
        />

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
