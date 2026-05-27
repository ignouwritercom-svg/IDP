'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ExternalLink, Eye, EyeOff, Edit2, RefreshCw, MapPin, Globe } from 'lucide-react';

interface DestinationPage {
  id: string;
  slug: string;
  urlPath: string;
  pageType: string;
  country: string;
  cityName: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  bodyContent: string;
  insiderTip: string;
  disclaimer: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface EditModal {
  page: DestinationPage;
  open: boolean;
}

export default function AdminDestinationsPage() {
  const [pages, setPages] = useState<DestinationPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'HUB' | 'CITY'>('ALL');
  const [search, setSearch] = useState('');
  const [editModal, setEditModal] = useState<EditModal | null>(null);
  const [saving, setSaving] = useState(false);

  const fetchPages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/destinations');
      if (res.ok) {
        const data = await res.json();
        setPages(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchPages(); }, [fetchPages]);

  const toggleActive = async (id: string, current: boolean) => {
    try {
      await fetch(`/api/admin/destinations/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !current }),
      });
      setPages((prev) => prev.map((p) => p.id === id ? { ...p, isActive: !current } : p));
    } catch (e) { console.error(e); }
  };

  const saveEdit = async () => {
    if (!editModal) return;
    setSaving(true);
    try {
      await fetch(`/api/admin/destinations/${editModal.page.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metaTitle: editModal.page.metaTitle,
          metaDescription: editModal.page.metaDescription,
          h1: editModal.page.h1,
          bodyContent: editModal.page.bodyContent,
          insiderTip: editModal.page.insiderTip,
        }),
      });
      setPages((prev) => prev.map((p) => p.id === editModal.page.id ? editModal.page : p));
      setEditModal(null);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const filtered = pages.filter((p) => {
    const matchType = filter === 'ALL' || p.pageType === filter;
    const matchSearch = !search || p.country.toLowerCase().includes(search.toLowerCase()) ||
      p.cityName.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const hubCount = pages.filter((p) => p.pageType === 'HUB').length;
  const cityCount = pages.filter((p) => p.pageType === 'CITY').length;
  const activeCount = pages.filter((p) => p.isActive).length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-sora text-2xl font-black text-navy">Destination Pages</h1>
          <p className="text-sm text-muted mt-1">SEO-optimized IDP landing pages by country and city</p>
        </div>
        <button
          onClick={fetchPages}
          className="flex items-center gap-2 px-4 py-2 bg-navy text-white rounded-xl font-bold text-sm hover:bg-blue transition-colors"
          id="refresh-destinations-btn"
        >
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total Pages', value: pages.length, icon: Globe },
          { label: 'Hub Pages', value: hubCount, icon: MapPin },
          { label: 'City Pages', value: cityCount, icon: MapPin },
          { label: 'Active', value: activeCount, icon: Eye },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="bg-white border border-border-custom rounded-2xl p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue/10 flex items-center justify-center">
              <Icon className="w-5 h-5 text-blue" />
            </div>
            <div>
              <div className="font-sora font-black text-xl text-navy">{value}</div>
              <div className="text-xs text-muted font-bold">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 items-center">
        <input
          type="text"
          placeholder="Search country or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 px-4 py-2.5 rounded-xl border border-border-custom text-sm font-bold focus:outline-none focus:border-blue"
          id="destinations-search"
        />
        {(['ALL', 'HUB', 'CITY'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setFilter(t)}
            className={`px-4 py-2.5 rounded-xl text-sm font-black transition-colors ${filter === t ? 'bg-navy text-white' : 'bg-white border border-border-custom text-navy hover:border-blue'}`}
            id={`filter-${t.toLowerCase()}`}
          >
            {t === 'ALL' ? 'All' : t === 'HUB' ? '🏛️ Hubs' : '🏙️ Cities'}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-border-custom overflow-hidden">
        {loading ? (
          <div className="p-16 text-center text-muted font-bold">Loading destinations...</div>
        ) : filtered.length === 0 ? (
          <div className="p-16 text-center text-muted font-bold">No destinations found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border-custom bg-bg-custom">
                  <th className="px-4 py-3 text-left font-black text-navy text-xs uppercase tracking-wide">Country</th>
                  <th className="px-4 py-3 text-left font-black text-navy text-xs uppercase tracking-wide">City / Hub</th>
                  <th className="px-4 py-3 text-left font-black text-navy text-xs uppercase tracking-wide">URL</th>
                  <th className="px-4 py-3 text-left font-black text-navy text-xs uppercase tracking-wide">Type</th>
                  <th className="px-4 py-3 text-left font-black text-navy text-xs uppercase tracking-wide">Meta Title</th>
                  <th className="px-4 py-3 text-center font-black text-navy text-xs uppercase tracking-wide">Status</th>
                  <th className="px-4 py-3 text-center font-black text-navy text-xs uppercase tracking-wide">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((page) => (
                  <tr key={page.id} className="border-b border-border-custom hover:bg-bg-custom/50 transition-colors">
                    <td className="px-4 py-3 font-bold text-navy">{page.country}</td>
                    <td className="px-4 py-3 font-semibold text-text-custom">{page.cityName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-muted">{page.urlPath}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-black ${page.pageType === 'HUB' ? 'bg-navy/10 text-navy' : 'bg-blue/10 text-blue'}`}>
                        {page.pageType === 'HUB' ? '🏛️ Hub' : '🏙️ City'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-text-custom truncate max-w-[200px]">{page.metaTitle}</span>
                        <span className={`text-xs font-black ${page.metaTitle.length > 60 ? 'text-red-500' : 'text-green-600'}`}>
                          {page.metaTitle.length}ch
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => toggleActive(page.id, page.isActive)}
                        id={`toggle-${page.slug}`}
                        className={`p-1.5 rounded-lg transition-colors ${page.isActive ? 'text-green-600 hover:bg-green-50' : 'text-muted hover:bg-bg-custom'}`}
                        title={page.isActive ? 'Active — click to deactivate' : 'Inactive — click to activate'}
                      >
                        {page.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setEditModal({ page, open: true })}
                          id={`edit-${page.slug}`}
                          className="p-1.5 rounded-lg text-blue hover:bg-blue/10 transition-colors"
                          title="Edit page"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <Link
                          href={page.urlPath}
                          target="_blank"
                          id={`preview-${page.slug}`}
                          className="p-1.5 rounded-lg text-muted hover:bg-bg-custom transition-colors"
                          title="Preview page"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setEditModal(null)}>
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="p-6 border-b border-border-custom">
              <h2 className="font-sora text-xl font-black text-navy">Edit Destination Page</h2>
              <p className="text-sm text-muted mt-1">{editModal.page.urlPath}</p>
            </div>
            <div className="p-6 space-y-4">
              {[
                { label: 'Meta Title (≤60 chars)', key: 'metaTitle' as const, maxLen: 60 },
                { label: 'Meta Description (≤160 chars)', key: 'metaDescription' as const, maxLen: 160 },
                { label: 'H1 Heading', key: 'h1' as const, maxLen: 120 },
              ].map(({ label, key, maxLen }) => (
                <div key={key}>
                  <label className="block text-xs font-black text-navy uppercase tracking-wide mb-1">{label}</label>
                  <input
                    type="text"
                    value={editModal.page[key]}
                    onChange={(e) => setEditModal({ ...editModal, page: { ...editModal.page, [key]: e.target.value } })}
                    className={`w-full px-3 py-2 rounded-xl border text-sm focus:outline-none focus:border-blue ${editModal.page[key].length > maxLen ? 'border-red-400' : 'border-border-custom'}`}
                    id={`edit-${key}`}
                  />
                  <p className={`text-xs mt-1 ${editModal.page[key].length > maxLen ? 'text-red-500 font-bold' : 'text-muted'}`}>
                    {editModal.page[key].length}/{maxLen} chars
                  </p>
                </div>
              ))}

              {[
                { label: 'Body Content', key: 'bodyContent' as const, rows: 8 },
                { label: 'Insider Tip', key: 'insiderTip' as const, rows: 3 },
              ].map(({ label, key, rows }) => (
                <div key={key}>
                  <label className="block text-xs font-black text-navy uppercase tracking-wide mb-1">{label}</label>
                  <textarea
                    rows={rows}
                    value={editModal.page[key]}
                    onChange={(e) => setEditModal({ ...editModal, page: { ...editModal.page, [key]: e.target.value } })}
                    className="w-full px-3 py-2 rounded-xl border border-border-custom text-sm focus:outline-none focus:border-blue resize-none"
                    id={`edit-textarea-${key}`}
                  />
                </div>
              ))}
            </div>
            <div className="p-6 border-t border-border-custom flex gap-3 justify-end">
              <button
                onClick={() => setEditModal(null)}
                className="px-5 py-2.5 rounded-xl border border-border-custom text-sm font-black text-navy hover:bg-bg-custom transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-navy text-white text-sm font-black hover:bg-blue transition-colors disabled:opacity-50"
                id="save-edit-btn"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
