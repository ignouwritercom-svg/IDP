"use client";

import React, { useState, useEffect } from "react";
import {
  Globe,
  Plus,
  Trash2,
  Save,
  Loader2,
  Check,
  ExternalLink,
  Code,
  Sliders,
  Eye,
  AlertTriangle,
  RefreshCw,
  Copy,
  Layers,
  Search,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { getApiErrorMessage } from "@/lib/utils";

export interface CustomSitemapEntry {
  id: string;
  url: string;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
  enabled: boolean;
}

export function SitemapClient() {
  const [activeTab, setActiveTab] = useState<"urls" | "sections" | "preview">("urls");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  // Sitemap state
  const [customEntries, setCustomEntries] = useState<CustomSitemapEntry[]>([]);
  const [excludedUrls, setExcludedUrls] = useState<string[]>([]);
  const [newExcludeInput, setNewExcludeInput] = useState("");

  const [includeCountries, setIncludeCountries] = useState(true);
  const [includeBlogs, setIncludeBlogs] = useState(true);
  const [includePages, setIncludePages] = useState(true);
  const [includeDestinations, setIncludeDestinations] = useState(true);

  // Live XML preview state
  const [xmlContent, setXmlContent] = useState("");
  const [xmlLoading, setXmlLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Form input for new entry
  const [newUrl, setNewUrl] = useState("");
  const [newPriority, setNewPriority] = useState<number>(0.8);
  const [newFreq, setNewFreq] = useState<CustomSitemapEntry["changeFrequency"]>("monthly");

  // Load existing sitemap configuration
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/admin/sitemap");
      if (!res.ok) {
        const msg = await getApiErrorMessage(res);
        throw new Error(msg);
      }
      const data = await res.json();
      setCustomEntries(data.customEntries || []);
      setExcludedUrls(data.excludedUrls || []);
      setIncludeCountries(data.includeCountries !== "false");
      setIncludeBlogs(data.includeBlogs !== "false");
      setIncludePages(data.includePages !== "false");
      setIncludeDestinations(data.includeDestinations !== "false");
    } catch (err: any) {
      console.error("Failed to load sitemap settings:", err);
      setError(err.message || "Failed to load sitemap settings");
    } finally {
      setLoading(false);
    }
  };

  const fetchLiveXml = async () => {
    try {
      setXmlLoading(true);
      const res = await fetch("/sitemap.xml", { cache: "no-store" });
      if (res.ok) {
        const text = await res.text();
        setXmlContent(text);
      }
    } catch (err) {
      console.error("Failed to fetch live XML:", err);
    } finally {
      setXmlLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeTab === "preview") {
      fetchLiveXml();
    }
  }, [activeTab]);

  const handleAddCustomEntry = () => {
    if (!newUrl.trim()) return;
    const entry: CustomSitemapEntry = {
      id: "url_" + Date.now(),
      url: newUrl.trim(),
      changeFrequency: newFreq,
      priority: Number(newPriority) || 0.7,
      enabled: true,
    };
    setCustomEntries((prev) => [entry, ...prev]);
    setNewUrl("");
    setNewPriority(0.8);
    setNewFreq("monthly");
  };

  const handleRemoveEntry = (id: string) => {
    setCustomEntries((prev) => prev.filter((e) => e.id !== id));
  };

  const handleToggleEntry = (id: string) => {
    setCustomEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, enabled: !e.enabled } : e))
    );
  };

  const handleAddExclude = () => {
    if (!newExcludeInput.trim()) return;
    const clean = newExcludeInput.trim();
    if (!excludedUrls.includes(clean)) {
      setExcludedUrls((prev) => [...prev, clean]);
    }
    setNewExcludeInput("");
  };

  const handleRemoveExclude = (urlToRemove: string) => {
    setExcludedUrls((prev) => prev.filter((u) => u !== urlToRemove));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError("");
      setSuccess(false);

      const res = await fetch("/api/admin/sitemap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customEntries,
          excludedUrls,
          includeCountries,
          includeBlogs,
          includePages,
          includeDestinations,
        }),
      });

      if (!res.ok) {
        const msg = await getApiErrorMessage(res);
        throw new Error(msg);
      }

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      if (activeTab === "preview") {
        await fetchLiveXml();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to save sitemap settings");
    } finally {
      setSaving(false);
    }
  };

  const handleCopyXml = () => {
    navigator.clipboard.writeText(xmlContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="p-12 flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue" />
        <p className="text-xs font-bold text-slate-500">Loading sitemap configurations...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="font-sora font-black text-navy text-2xl flex items-center gap-2">
            <Globe className="w-6 h-6 text-blue" />
            Dynamic Sitemap Manager
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            Manage, customize, and edit your live sitemap.xml entries, disallow paths, and sync with search engines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 text-navy hover:bg-slate-200 text-xs font-bold rounded-xl transition-all border border-slate-200"
          >
            <ExternalLink className="w-4 h-4 text-blue" />
            Open Live sitemap.xml
          </a>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue text-white text-xs font-bold rounded-xl hover:bg-blue-600 disabled:bg-slate-300 transition-all shadow-md shadow-blue/10"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : success ? (
              <Check className="w-4 h-4 text-green-300" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saving ? "Syncing..." : success ? "Synced Successfully!" : "Save & Sync Sitemap"}
          </button>
        </div>
      </div>

      {/* Error & Success Messages */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-50 border border-green-200 text-green-700 text-xs rounded-xl font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
          <span>Sitemap configurations saved! Live sitemap.xml has been revalidated and updated.</span>
        </div>
      )}

      {/* Tabs Header */}
      <div className="flex border-b border-slate-200 gap-1 bg-slate-50 p-1.5 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab("urls")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "urls"
              ? "bg-white text-blue shadow-sm"
              : "text-slate-500 hover:text-navy hover:bg-white/50"
          }`}
        >
          <Plus className="w-4 h-4" />
          Custom URLs & Exclusions
        </button>

        <button
          onClick={() => setActiveTab("sections")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "sections"
              ? "bg-white text-blue shadow-sm"
              : "text-slate-500 hover:text-navy hover:bg-white/50"
          }`}
        >
          <Sliders className="w-4 h-4" />
          Auto Indexing Toggles
        </button>

        <button
          onClick={() => setActiveTab("preview")}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === "preview"
              ? "bg-white text-blue shadow-sm"
              : "text-slate-500 hover:text-navy hover:bg-white/50"
          }`}
        >
          <Code className="w-4 h-4" />
          Live XML Code Preview
        </button>
      </div>

      {/* TAB 1: Custom URLs & Exclusions */}
      {activeTab === "urls" && (
        <div className="space-y-8">
          {/* Add New Custom Entry Form */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue" /> Add Custom Sitemap URL
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-slate-500">URL Path or Full Link</label>
                <input
                  type="text"
                  placeholder="/custom-landing-page or https://..."
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl px-4 py-2.5 text-xs font-bold text-navy outline-none focus:border-blue"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500">Priority (0.1 to 1.0)</label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(Number(e.target.value))}
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl px-3 py-2.5 text-xs font-bold text-navy outline-none focus:border-blue"
                >
                  <option value={1.0}>1.0 (Highest)</option>
                  <option value={0.9}>0.9 (Very High)</option>
                  <option value={0.8}>0.8 (High)</option>
                  <option value={0.7}>0.7 (Standard)</option>
                  <option value={0.5}>0.5 (Medium)</option>
                  <option value={0.3}>0.3 (Low)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500">Change Frequency</label>
                <select
                  value={newFreq}
                  onChange={(e) => setNewFreq(e.target.value as any)}
                  className="w-full border border-slate-200 bg-slate-50 rounded-xl px-3 py-2.5 text-xs font-bold text-navy outline-none focus:border-blue"
                >
                  <option value="always">Always</option>
                  <option value="hourly">Hourly</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="never">Never</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleAddCustomEntry}
                disabled={!newUrl.trim()}
                className="px-5 py-2 bg-blue text-white text-xs font-bold rounded-xl hover:bg-blue-600 disabled:opacity-40 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add URL Entry
              </button>
            </div>
          </div>

          {/* List of Custom Entries */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-sora font-black text-navy text-sm">
                Custom Added URLs ({customEntries.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-bold">
                These URLs will be injected into live sitemap.xml
              </span>
            </div>

            {customEntries.length === 0 ? (
              <div className="text-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-400 text-xs font-bold">
                No custom sitemap entries added yet. Use the form above to add extra URLs.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-bold">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-400 uppercase text-[10px]">
                      <th className="py-2 px-3">Status</th>
                      <th className="py-2 px-3">URL Path</th>
                      <th className="py-2 px-3">Priority</th>
                      <th className="py-2 px-3">Frequency</th>
                      <th className="py-2 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {customEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3 px-3">
                          <button
                            type="button"
                            onClick={() => handleToggleEntry(entry.id)}
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase ${
                              entry.enabled
                                ? "bg-green-100 text-green-700"
                                : "bg-slate-100 text-slate-400"
                            }`}
                          >
                            {entry.enabled ? "Active" : "Disabled"}
                          </button>
                        </td>
                        <td className="py-3 px-3 text-navy font-mono text-[11px] truncate max-w-xs">
                          {entry.url}
                        </td>
                        <td className="py-3 px-3 text-slate-600">{entry.priority}</td>
                        <td className="py-3 px-3 text-slate-600 capitalize">
                          {entry.changeFrequency}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveEntry(entry.id)}
                            className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Remove URL"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Excluded URLs / Disallow Section */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-sora font-black text-navy text-sm flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500" /> Disallow / Excluded URLs
              </h3>
              <span className="text-[10px] text-slate-400 font-bold">
                URLs listed here will be stripped out of sitemap.xml
              </span>
            </div>

            <div className="flex gap-3">
              <input
                type="text"
                placeholder="e.g. /apply-now.php or /admin"
                value={newExcludeInput}
                onChange={(e) => setNewExcludeInput(e.target.value)}
                className="flex-1 border border-slate-200 bg-slate-50 rounded-xl px-4 py-2.5 text-xs font-bold text-navy outline-none focus:border-red-400"
              />
              <button
                type="button"
                onClick={handleAddExclude}
                disabled={!newExcludeInput.trim()}
                className="px-5 py-2.5 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 disabled:opacity-40 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Exclude URL
              </button>
            </div>

            {excludedUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {excludedUrls.map((url) => (
                  <span
                    key={url}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-xl"
                  >
                    <span className="font-mono">{url}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveExclude(url)}
                      className="hover:text-red-900 transition-colors"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Auto Indexing Toggles */}
      {activeTab === "sections" && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-6">
          <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-3">
            Dynamic Section Auto-Indexing Settings
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
              <input
                type="checkbox"
                id="inc_countries"
                checked={includeCountries}
                onChange={(e) => setIncludeCountries(e.target.checked)}
                className="mt-1 w-4 h-4 accent-blue rounded"
              />
              <div>
                <label htmlFor="inc_countries" className="text-xs font-bold text-navy cursor-pointer">
                  Include Destination Countries (`/countries/*`)
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Automatically index all active country travel guide pages in sitemap.xml.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
              <input
                type="checkbox"
                id="inc_blogs"
                checked={includeBlogs}
                onChange={(e) => setIncludeBlogs(e.target.checked)}
                className="mt-1 w-4 h-4 accent-blue rounded"
              />
              <div>
                <label htmlFor="inc_blogs" className="text-xs font-bold text-navy cursor-pointer">
                  Include Published Blog Posts (`/blog/*`)
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Automatically index all published articles and travel news in sitemap.xml.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
              <input
                type="checkbox"
                id="inc_pages"
                checked={includePages}
                onChange={(e) => setIncludePages(e.target.checked)}
                className="mt-1 w-4 h-4 accent-blue rounded"
              />
              <div>
                <label htmlFor="inc_pages" className="text-xs font-bold text-navy cursor-pointer">
                  Include Custom CMS Pages (`/*`)
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Automatically index custom landing pages created in Pages Manager.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/60">
              <input
                type="checkbox"
                id="inc_dest"
                checked={includeDestinations}
                onChange={(e) => setIncludeDestinations(e.target.checked)}
                className="mt-1 w-4 h-4 accent-blue rounded"
              />
              <div>
                <label htmlFor="inc_dest" className="text-xs font-bold text-navy cursor-pointer">
                  Include IDP City & Hub Pages (`/idp/*`)
                </label>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Automatically index SEO Hub and City destination landing pages.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Live XML Preview */}
      {activeTab === "preview" && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Code className="w-5 h-5 text-blue" />
              <h3 className="font-sora font-black text-navy text-sm">
                Live Generated sitemap.xml Code Output
              </h3>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={fetchLiveXml}
                disabled={xmlLoading}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-navy text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${xmlLoading ? "animate-spin" : ""}`} />
                Refresh XML
              </button>

              <button
                type="button"
                onClick={handleCopyXml}
                disabled={!xmlContent}
                className="px-3 py-1.5 bg-blue text-white text-xs font-bold rounded-xl hover:bg-blue-600 transition-all flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied XML!" : "Copy XML"}
              </button>
            </div>
          </div>

          {xmlLoading ? (
            <div className="py-16 text-center text-slate-400 text-xs font-bold flex flex-col items-center justify-center space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-blue" />
              <span>Fetching live sitemap.xml output...</span>
            </div>
          ) : (
            <pre className="p-4 bg-slate-900 text-green-400 rounded-2xl text-[11px] font-mono leading-relaxed overflow-x-auto max-h-[500px] overflow-y-auto">
              {xmlContent || "No XML output returned."}
            </pre>
          )}
        </div>
      )}
    </div>
  );
}
