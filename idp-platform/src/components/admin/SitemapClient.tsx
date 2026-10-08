"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Globe,
  Plus,
  Trash2,
  Edit2,
  Save,
  Loader2,
  Check,
  ExternalLink,
  Code,
  Sliders,
  AlertTriangle,
  RefreshCw,
  Copy,
  CheckCircle,
  XCircle,
  FileCode,
  Wand2,
  Undo2,
  Info,
  X,
} from "lucide-react";
import { getApiErrorMessage } from "@/lib/utils";

export interface CustomSitemapEntry {
  id: string;
  url: string;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
  enabled: boolean;
}

function formatSitemapXml(xml: string): string {
  try {
    const reg = /(>)(<)(\/*)/g;
    const formatted = xml.replace(reg, "$1\r\n$2$3");
    let pad = 0;
    const lines = formatted.split("\r\n");
    const result: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (line.match(/^<\/\w/)) {
        if (pad > 0) pad -= 1;
      }

      const padding = "  ".repeat(pad);
      result.push(padding + line);

      if (line.match(/^<\w[^>]*[^\/]>$/) && !line.startsWith("<?") && !line.includes("</")) {
        pad += 1;
      }
    }
    return result.join("\n");
  } catch {
    return xml;
  }
}

function validateXml(xml: string): { valid: boolean; error?: string } {
  if (!xml.trim()) return { valid: false, error: "XML output is empty" };
  if (!xml.includes("<urlset")) return { valid: false, error: "Missing root <urlset> tag" };

  const openUrls = (xml.match(/<url>/g) || []).length;
  const closeUrls = (xml.match(/<\/url>/g) || []).length;

  if (openUrls !== closeUrls) {
    return { valid: false, error: `Unmatched <url> tags: ${openUrls} opened, ${closeUrls} closed` };
  }

  return { valid: true };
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

  // Raw XML & Override State
  // useRawOverride = the checkbox as currently set in this editor (a draft until saved).
  // serverRawActive = what the live site is really serving right now, per the saved settings.
  const [useRawOverride, setUseRawOverride] = useState(false);
  const [serverRawActive, setServerRawActive] = useState(false);
  const [serverRawCount, setServerRawCount] = useState(0);

  // Live XML preview state & editor
  const [xmlContent, setXmlContent] = useState("");
  const [xmlLoading, setXmlLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Per-section counts + errors from the last preview fetch, so an empty
  // section (e.g. destinations) is visibly distinguishable from a section
  // that is just disabled or genuinely has nothing in it.
  const [diagnostics, setDiagnostics] = useState<{
    totalUrls: number;
    settingsError?: string | null;
    sections: Record<string, { count: number; enabled: boolean; error: string | null }>;
  } | null>(null);
  const [previewError, setPreviewError] = useState("");
  const [dynamicXml, setDynamicXml] = useState("");
  const [livePublic, setLivePublic] = useState<{
    urls: number;
    generatedAt: string | null;
    expected: number | null;
  } | null>(null);
  const [checkingLive, setCheckingLive] = useState(false);
  // True once the admin hand-edits the XML textarea, so auto-refreshes don't clobber their edits.
  const editorDirty = useRef(false);
  // Guards against out-of-order preview responses overwriting newer ones.
  const previewSeq = useRef(0);

  // Editor Ref for Scroll Sync
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  // Form input for new entry
  const [newUrl, setNewUrl] = useState("");
  const [newPriority, setNewPriority] = useState<number>(0.8);
  const [newFreq, setNewFreq] = useState<CustomSitemapEntry["changeFrequency"]>("monthly");

  // Inline entry editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editUrl, setEditUrl] = useState("");
  const [editPriority, setEditPriority] = useState<number>(0.8);
  const [editFreq, setEditFreq] = useState<CustomSitemapEntry["changeFrequency"]>("monthly");

  type DraftPayload = {
    customEntries: CustomSitemapEntry[];
    excludedUrls: string[];
    includeCountries: boolean;
    includeBlogs: boolean;
    includePages: boolean;
    includeDestinations: boolean;
  };

  const buildDraftPayload = (): DraftPayload => ({
    customEntries,
    excludedUrls,
    includeCountries,
    includeBlogs,
    includePages,
    includeDestinations,
  });

  // Asks the server what DYNAMIC generation produces for the given settings (by
  // default, the unsaved settings currently on screen). This never returns the
  // saved raw-XML override and is never cached, so "Refresh" / "Reset to Dynamic"
  // can't come back showing a frozen snapshot, and edits show up before saving.
  // Returns the number of URLs, or null on failure.
  const fetchDynamicPreview = async (
    applyToEditor: boolean,
    draft: DraftPayload = buildDraftPayload()
  ): Promise<number | null> => {
    const seq = ++previewSeq.current;
    try {
      setXmlLoading(true);
      setPreviewError("");
      const res = await fetch("/api/admin/sitemap/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(await getApiErrorMessage(res));
      }
      const text = await res.text();
      if (seq !== previewSeq.current) return null; // a newer request superseded this one

      setDynamicXml(text);
      if (applyToEditor) {
        editorDirty.current = false;
        setXmlContent(text);
      }

      let total = (text.match(/<loc>/g) || []).length;
      const diagHeader = res.headers.get("X-Sitemap-Diagnostics");
      if (diagHeader) {
        try {
          const parsed = JSON.parse(diagHeader);
          setDiagnostics(parsed);
          total = parsed.totalUrls ?? total;
        } catch {
          setDiagnostics(null);
        }
      }
      return total;
    } catch (err: any) {
      console.error("Failed to build sitemap preview:", err);
      if (seq === previewSeq.current) {
        setPreviewError(err?.message || "Failed to build sitemap preview");
      }
      return null;
    } finally {
      if (seq === previewSeq.current) setXmlLoading(false);
    }
  };

  // Reads the PUBLIC /sitemap.xml exactly as search engines get it, so the admin can
  // see whether a save has actually reached the live file (it is cached for a few minutes).
  const checkLivePublic = async (expected: number | null = null) => {
    try {
      setCheckingLive(true);
      const res = await fetch("/sitemap.xml", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      setLivePublic({
        urls: (text.match(/<loc>/g) || []).length,
        generatedAt: res.headers.get("last-modified"),
        expected,
      });
    } catch (err) {
      console.error("Failed to check live sitemap.xml:", err);
      setLivePublic(null);
    } finally {
      setCheckingLive(false);
    }
  };

  // Load existing sitemap configuration
  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await fetch("/api/admin/sitemap", { cache: "no-store" });
      if (!res.ok) {
        const msg = await getApiErrorMessage(res);
        throw new Error(msg);
      }
      const data = await res.json();
      const loaded: DraftPayload = {
        customEntries: data.customEntries || [],
        excludedUrls: data.excludedUrls || [],
        includeCountries: data.includeCountries !== "false",
        includeBlogs: data.includeBlogs !== "false",
        includePages: data.includePages !== "false",
        includeDestinations: data.includeDestinations !== "false",
      };
      setCustomEntries(loaded.customEntries);
      setExcludedUrls(loaded.excludedUrls);
      setIncludeCountries(loaded.includeCountries);
      setIncludeBlogs(loaded.includeBlogs);
      setIncludePages(loaded.includePages);
      setIncludeDestinations(loaded.includeDestinations);

      // The override is only really live if it is enabled AND holds at least one <loc>
      // (the server ignores an empty/broken override and falls back to dynamic).
      const savedRaw: string = data.rawXmlOverride || "";
      const rawLive = Boolean(data.useRawOverride) && /<loc>/i.test(savedRaw);
      setUseRawOverride(rawLive);
      setServerRawActive(rawLive);
      setServerRawCount((savedRaw.match(/<loc>/g) || []).length);
      if (rawLive) {
        editorDirty.current = false;
        setXmlContent(savedRaw);
      }

      await fetchDynamicPreview(!rawLive, loaded);
      void checkLivePublic();
    } catch (err: any) {
      console.error("Failed to load sitemap settings:", err);
      setError(err.message || "Failed to load sitemap settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Keep the dynamic preview in step with the settings as they are edited, and
  // rebuild it whenever the Live XML tab is opened. Unsaved edits show up here
  // right away; hand-edited editor text is never overwritten automatically.
  useEffect(() => {
    if (loading || activeTab !== "preview") return;
    const timer = setTimeout(() => {
      fetchDynamicPreview(!useRawOverride && !editorDirty.current);
    }, 500);
    return () => clearTimeout(timer);
  }, [activeTab, customEntries, excludedUrls, includeCountries, includeBlogs, includePages, includeDestinations]);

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

  const handleStartEdit = (entry: CustomSitemapEntry) => {
    setEditingId(entry.id);
    setEditUrl(entry.url);
    setEditPriority(entry.priority);
    setEditFreq(entry.changeFrequency);
  };

  const handleSaveEdit = (id: string) => {
    if (!editUrl.trim()) return;
    setCustomEntries((prev) =>
      prev.map((e) =>
        e.id === id
          ? {
              ...e,
              url: editUrl.trim(),
              priority: Number(editPriority) || 0.7,
              changeFrequency: editFreq,
            }
          : e
      )
    );
    setEditingId(null);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleRemoveEntry = (id: string) => {
    setCustomEntries((prev) => prev.filter((e) => e.id !== id));
    if (editingId === id) setEditingId(null);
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

  const handleSave = async (overrides?: { useRawOverride?: boolean }) => {
    const rawMode = overrides?.useRawOverride ?? useRawOverride;
    try {
      setSaving(true);
      setError("");
      setSuccess(false);

      if (rawMode) {
        const status = validateXml(xmlContent);
        if (!status.valid) {
          throw new Error(`Cannot publish the raw XML override: ${status.error}`);
        }
        const rawCount = (xmlContent.match(/<loc>/g) || []).length;
        const dynCount = diagnostics?.totalUrls ?? 0;
        if (dynCount > 0 && rawCount < dynCount * 0.9) {
          const proceed = window.confirm(
            `Your raw XML has ${rawCount} URLs, but automatic generation currently finds ${dynCount}.\n\n` +
              `Publishing the raw XML will hide ${dynCount - rawCount} URLs from search engines, and new pages, posts and destinations will NOT be added automatically.\n\nPublish it anyway?`
          );
          if (!proceed) return;
        }
      }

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
          useRawOverride: rawMode,
          rawXmlOverride: rawMode ? xmlContent : "",
        }),
      });

      if (!res.ok) {
        const msg = await getApiErrorMessage(res);
        throw new Error(msg);
      }

      const rawCount = (xmlContent.match(/<loc>/g) || []).length;
      setUseRawOverride(rawMode);
      setServerRawActive(rawMode);
      setServerRawCount(rawMode ? rawCount : 0);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3500);

      const dynamicTotal = await fetchDynamicPreview(!rawMode);
      // Give the revalidation a moment, then look at what the public URL really serves.
      await new Promise((resolve) => setTimeout(resolve, 800));
      await checkLivePublic(rawMode ? rawCount : dynamicTotal);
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

  const handleFormatXml = () => {
    setXmlContent(formatSitemapXml(xmlContent));
  };

  const handleResetToGeneratedXml = async () => {
    setUseRawOverride(false);
    await fetchDynamicPreview(true);
  };

  const handleEditorChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    editorDirty.current = true;
    setXmlContent(e.target.value);
  };

  const handleScrollSync = (e: React.UIEvent<HTMLTextAreaElement>) => {
    if (lineNumbersRef.current) {
      lineNumbersRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  };

  const linesCount = Math.max(1, (xmlContent.match(/\n/g) || []).length + 1);
  const xmlStatus = validateXml(xmlContent);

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
            Manage, customize, and edit your live sitemap.xml entries, raw XML code, disallow paths, and sync with search engines.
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
            onClick={() => handleSave()}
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
          <span>Sitemap settings saved and revalidation requested. The status line on the Live XML tab shows what /sitemap.xml serves right now.</span>
        </div>
      )}

      {/* Raw override is the #1 reason the sitemap "doesn't update": make it impossible to miss. */}
      {serverRawActive && (
        <div className="p-4 bg-red-50 border-2 border-red-300 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div className="text-xs text-red-900 space-y-1">
              <p className="font-black text-sm">Raw XML override is LIVE - your sitemap is a frozen snapshot</p>
              <p>
                The public /sitemap.xml is serving a hand-saved XML file ({serverRawCount} URLs). While this is on, every
                setting on these tabs (custom URLs, exclusions, auto-indexing toggles) and every new page, post or
                destination is ignored and will not appear in the sitemap.
                {diagnostics && !diagnostics.settingsError
                  ? ` Automatic generation would currently produce ${diagnostics.totalUrls} URLs.`
                  : ""}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleSave({ useRawOverride: false })}
            disabled={saving}
            className="shrink-0 px-4 py-2.5 bg-red-600 text-white text-xs font-bold rounded-xl hover:bg-red-700 disabled:bg-slate-300 transition-all flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Undo2 className="w-4 h-4" />}
            Switch back to Dynamic & Save
          </button>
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
          <FileCode className="w-4 h-4" />
          Live XML Code Editor & Preview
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
                    {customEntries.map((entry) => {
                      const isEditing = editingId === entry.id;
                      return (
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

                          {isEditing ? (
                            <>
                              <td className="py-2 px-3">
                                <input
                                  type="text"
                                  value={editUrl}
                                  onChange={(e) => setEditUrl(e.target.value)}
                                  className="w-full border border-blue bg-white rounded-lg px-2 py-1 text-xs font-bold text-navy outline-none"
                                />
                              </td>
                              <td className="py-2 px-3">
                                <select
                                  value={editPriority}
                                  onChange={(e) => setEditPriority(Number(e.target.value))}
                                  className="border border-blue bg-white rounded-lg px-2 py-1 text-xs font-bold text-navy outline-none"
                                >
                                  <option value={1.0}>1.0</option>
                                  <option value={0.9}>0.9</option>
                                  <option value={0.8}>0.8</option>
                                  <option value={0.7}>0.7</option>
                                  <option value={0.5}>0.5</option>
                                  <option value={0.3}>0.3</option>
                                </select>
                              </td>
                              <td className="py-2 px-3">
                                <select
                                  value={editFreq}
                                  onChange={(e) => setEditFreq(e.target.value as any)}
                                  className="border border-blue bg-white rounded-lg px-2 py-1 text-xs font-bold text-navy outline-none capitalize"
                                >
                                  <option value="always">always</option>
                                  <option value="hourly">hourly</option>
                                  <option value="daily">daily</option>
                                  <option value="weekly">weekly</option>
                                  <option value="monthly">monthly</option>
                                  <option value="yearly">yearly</option>
                                  <option value="never">never</option>
                                </select>
                              </td>
                              <td className="py-2 px-3 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleSaveEdit(entry.id)}
                                    className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                    title="Save Changes"
                                  >
                                    <Check className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCancelEdit}
                                    className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                                    title="Cancel"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="py-3 px-3 text-navy font-mono text-[11px] truncate max-w-xs">
                                {entry.url}
                              </td>
                              <td className="py-3 px-3 text-slate-600">{entry.priority}</td>
                              <td className="py-3 px-3 text-slate-600 capitalize">
                                {entry.changeFrequency}
                              </td>
                              <td className="py-3 px-3 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => handleStartEdit(entry)}
                                    className="p-1.5 text-blue hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Edit Entry"
                                  >
                                    <Edit2 className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveEntry(entry.id)}
                                    className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Remove URL"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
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

      {/* TAB 3: Live XML Code Editor & Preview */}
      {activeTab === "preview" && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-5">
          {/* Top Header & Settings */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <FileCode className="w-5 h-5 text-blue" />
                <h3 className="font-sora font-black text-navy text-sm">
                  Live Interactive sitemap.xml Code Editor
                </h3>
                {useRawOverride ? (
                  <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 border border-amber-300 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-amber-600" /> Custom Raw XML Active
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 bg-blue-50 text-blue border border-blue-200 rounded-full text-[10px] font-black uppercase flex items-center gap-1">
                    <CheckCircle className="w-3 h-3 text-blue" /> Dynamic Auto-Mode
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-xs">
                Dynamic mode shows what is generated from your settings, updating as you edit them. Tick the override below only to publish hand-written XML.
              </p>
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFormatXml}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-navy text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
                title="Format & indent XML code"
              >
                <Wand2 className="w-3.5 h-3.5 text-blue" /> Format XML
              </button>

              <button
                type="button"
                onClick={handleResetToGeneratedXml}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
                title="Revert to auto-generated dynamic sitemap"
              >
                <Undo2 className="w-3.5 h-3.5 text-slate-500" /> Reset to Dynamic
              </button>

              <button
                type="button"
                onClick={() => {
                  fetchDynamicPreview(!useRawOverride);
                  checkLivePublic(livePublic?.expected ?? null);
                }}
                disabled={xmlLoading}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-navy text-xs font-bold rounded-xl transition-all flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${xmlLoading ? "animate-spin" : ""}`} />
                Refresh
              </button>

              <button
                type="button"
                onClick={handleCopyXml}
                disabled={!xmlContent}
                className="px-3 py-1.5 bg-blue text-white text-xs font-bold rounded-xl hover:bg-blue-600 transition-all flex items-center gap-1.5 shadow-sm shadow-blue/10"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied!" : "Copy XML"}
              </button>
            </div>
          </div>

          {/* Mode Switch Card */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-amber-50/80 border border-amber-200/70 rounded-2xl gap-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                id="raw_override_toggle"
                checked={useRawOverride}
                onChange={(e) => {
                  if (e.target.checked) {
                    const ok = window.confirm(
                      "Publish hand-written XML?\n\nWhile this is on, the sitemap is frozen to the XML in this editor: your toggles, custom URLs and exclusions are ignored, and new pages, posts and destinations are NOT added automatically.\n\nOnly continue if you really need full manual control."
                    );
                    if (!ok) return;
                    setUseRawOverride(true);
                  } else {
                    setUseRawOverride(false);
                    editorDirty.current = false;
                    if (dynamicXml) setXmlContent(dynamicXml);
                    fetchDynamicPreview(true);
                  }
                }}
                className="mt-1 w-4 h-4 accent-amber-600 rounded cursor-pointer"
              />
              <div>
                <label htmlFor="raw_override_toggle" className="text-xs font-bold text-amber-950 cursor-pointer flex items-center gap-1.5">
                  Publish Custom Raw XML Override to live `/sitemap.xml`
                </label>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Leave OFF for normal use (new pages and posts then appear automatically). When ON, the XML in this editor is served as-is and nothing is added automatically.
                </p>
              </div>
            </div>

            <div className="shrink-0 flex items-center gap-2">
              {xmlStatus.valid ? (
                <span className="px-3 py-1 bg-green-100 text-green-700 font-bold text-[11px] rounded-xl flex items-center gap-1 border border-green-300">
                  <CheckCircle className="w-3.5 h-3.5" /> Valid XML
                </span>
              ) : (
                <span className="px-3 py-1 bg-red-100 text-red-700 font-bold text-[11px] rounded-xl flex items-center gap-1 border border-red-300">
                  <AlertTriangle className="w-3.5 h-3.5" /> {xmlStatus.error}
                </span>
              )}
            </div>
          </div>

          {/* Per-section diagnostics from the last preview fetch - makes a query
              that failed (e.g. destinations) visibly different from a section
              that is just empty or disabled, instead of both looking the same. */}
          {previewError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <span>Could not build the preview: {previewError}</span>
            </div>
          )}
          {diagnostics?.settingsError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
              <span>
                Could not read the saved sitemap settings from the database ({diagnostics.settingsError}). The preview may be ignoring your
                saved toggles, custom URLs and exclusions.
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-[11px] font-bold">
            {livePublic ? (
              <span
                className={
                  livePublic.expected != null && livePublic.urls !== livePublic.expected
                    ? "text-amber-700"
                    : "text-green-700"
                }
              >
                Public /sitemap.xml serves {livePublic.urls} URLs
                {livePublic.generatedAt ? ` (generated ${new Date(livePublic.generatedAt).toLocaleString()})` : ""}
                {livePublic.expected != null && livePublic.urls !== livePublic.expected
                  ? ` - expected ${livePublic.expected}. It is cached and catches up within about 5 minutes; use Re-check.`
                  : ""}
              </span>
            ) : (
              <span className="text-slate-400">Public /sitemap.xml status not checked yet</span>
            )}
            <button
              type="button"
              onClick={() => checkLivePublic(livePublic?.expected ?? null)}
              disabled={checkingLive}
              className="text-blue underline disabled:text-slate-400"
            >
              {checkingLive ? "Checking..." : "Re-check"}
            </button>
          </div>

          {diagnostics && (
            <p className="px-1 text-[11px] font-bold text-slate-500">
              Automatic generation from the current settings finds {diagnostics.totalUrls} URLs:
            </p>
          )}
          {diagnostics && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {Object.entries(diagnostics.sections).map(([key, section]) => (
                <div
                  key={key}
                  className={`rounded-xl border p-2.5 text-[11px] font-bold ${
                    section.error
                      ? "bg-red-50 border-red-200 text-red-700"
                      : !section.enabled
                      ? "bg-slate-50 border-slate-200 text-slate-400"
                      : "bg-green-50 border-green-200 text-green-700"
                  }`}
                  title={section.error || undefined}
                >
                  <div className="capitalize">{key}</div>
                  <div className="text-sm font-black">{section.count} URL{section.count === 1 ? "" : "s"}</div>
                  {section.error ? (
                    <div className="text-[10px] font-medium mt-0.5 line-clamp-2">Query failed: {section.error}</div>
                  ) : !section.enabled ? (
                    <div className="text-[10px] font-medium mt-0.5">Disabled</div>
                  ) : null}
                </div>
              ))}
            </div>
          )}

          {/* CODE EDITOR WINDOW */}
          {xmlLoading ? (
            <div className="py-20 text-center text-slate-400 text-xs font-bold flex flex-col items-center justify-center space-y-2 bg-slate-900 rounded-2xl">
              <Loader2 className="w-6 h-6 animate-spin text-blue" />
              <span>Fetching live sitemap.xml output...</span>
            </div>
          ) : (
            <div className="relative rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden flex font-mono text-[12px] leading-relaxed">
              {/* Line Numbers Sidebar */}
              <div
                ref={lineNumbersRef}
                className="w-12 bg-slate-900/90 text-slate-600 text-right pr-3 py-4 select-none border-r border-slate-800 overflow-hidden font-bold text-[11px]"
              >
                {Array.from({ length: linesCount }, (_, i) => (
                  <div key={i + 1}>{i + 1}</div>
                ))}
              </div>

              {/* Editable Textarea */}
              <textarea
                ref={textareaRef}
                value={xmlContent}
                onChange={handleEditorChange}
                onScroll={handleScrollSync}
                spellCheck={false}
                placeholder="Paste or write your custom sitemap XML here..."
                className="flex-1 bg-transparent text-emerald-400 caret-white p-4 h-[520px] outline-none resize-none font-mono text-[12px] leading-relaxed tracking-wide overflow-y-auto overflow-x-auto whitespace-pre"
              />
            </div>
          )}

          {/* Editor Footer Summary */}
          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 pt-1 px-1 font-bold gap-2">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-blue" />
              <span>Lines: {linesCount} | Characters: {xmlContent.length.toLocaleString()}</span>
            </div>
            <p className="text-[11px] text-slate-400">
              Click <strong className="text-navy">Save & Sync Sitemap</strong> at top right to save and publish your changes.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
