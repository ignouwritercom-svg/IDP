"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { Plus, Edit, Trash2, Eye, FileText, CheckCircle, Clock } from "lucide-react";
import Link from "next/link";

interface PagesClientProps {
  pages: any[];
}

export function PagesClient({ pages }: PagesClientProps) {
  const router = useRouter();

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    try {
      const response = await fetch("/api/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: nextStatus }),
      });
      if (!response.ok) throw new Error("Status update failed");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this static page?")) return;
    try {
      const response = await fetch("/api/admin/pages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!response.ok) throw new Error("Delete failed");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora font-black text-navy text-2xl">Pages CMS</h1>
          <p className="text-muted text-xs">Manage standalone informational pages like Terms, Privacy, and Refunds.</p>
        </div>
        <Link
          href="/admin/pages/new"
          className="btn-primary py-2.5 px-6 font-black text-xs flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Create Page
        </Link>
      </div>

      <div className="bg-white border border-border-custom rounded-3xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-navy text-white text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Page Title</th>
                <th className="px-6 py-4">Slug Path</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Last Updated</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-custom text-xs">
              {pages.map((p) => (
                <tr key={p.id} className="hover:bg-bg-custom/40 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-black text-navy text-sm">{p.title}</div>
                  </td>
                  <td className="px-6 py-4 font-mono font-bold text-blue">/{p.slug}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleStatus(p.id, p.status)}
                      className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1 transition-all ${
                        p.status === "PUBLISHED"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {p.status === "PUBLISHED" ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" /> Published
                        </>
                      ) : (
                        <>
                          <Clock className="w-3.5 h-3.5" /> Draft
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 text-muted">
                    {format(new Date(p.updatedAt), "MMM dd, yyyy")}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex gap-1 justify-end">
                      <Link
                        href={`/admin/pages/${p.id}/edit`}
                        className="p-1.5 hover:bg-bg-custom text-navy rounded-lg transition-colors"
                        title="Edit Page"
                      >
                        <Edit className="w-4.5 h-4.5" />
                      </Link>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                        title="Delete Page"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-muted font-bold">
                    No pages created yet.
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
