import { prisma } from "@/lib/prisma";
import { format } from "date-fns";
import { CreditCard, Download } from "lucide-react";

interface PageProps {
  searchParams: Promise<{
    provider?: string;
    status?: string;
  }>;
}

export default async function AdminPaymentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const provider = params.provider || undefined;
  const status = params.status || undefined;

  const where: any = {};
  if (provider) where.provider = provider;
  if (status) where.status = status;

  const payments = await prisma.payment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { application: true },
  });

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora font-black text-navy text-2xl">Payments</h1>
          <p className="text-muted text-xs">Track client transactions, refunds, and payouts.</p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-border-custom rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-navy text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Payment ID</th>
                <th className="px-6 py-4">Applicant</th>
                <th className="px-6 py-4">Provider</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom text-xs">
              {payments.map((pay) => (
                <tr key={pay.id} className="hover:bg-bg-custom/40 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-muted">
                    {pay.providerPaymentId || pay.id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="font-black text-navy">{pay.application.fullName}</div>
                    <div className="text-[10px] text-muted">{pay.application.email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="font-bold text-navy/80 uppercase">{pay.provider}</span>
                  </td>
                  <td className="px-6 py-4 font-black text-navy">
                    {pay.currency} {pay.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                      pay.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                      pay.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {pay.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted">
                    {format(new Date(pay.createdAt), "MMM dd, yyyy")}
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-muted font-bold">
                    No payment logs recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
