"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Settings,
  Save,
  Loader2,
  Check,
  ShieldCheck,
  Mail,
  DollarSign,
  Globe,
  Search,
  ArrowRightLeft,
  Filter,
  RotateCcw,
  Sparkles,
  Link as LinkIcon,
  CheckCircle,
  AlertCircle,
  ExternalLink,
} from "lucide-react";

import { getApiErrorMessage } from "@/lib/utils";

interface CountryItem {
  id: string;
  name: string;
  slug: string;
  flag?: string | null;
}

interface GuideItem {
  slug: string;
  title: string;
  category?: string | null;
}

interface SettingsClientProps {
  settings: any[];
  countries?: CountryItem[];
  travelGuides?: GuideItem[];
  autoGuideMap?: Record<string, string>;
}

export function SettingsClient({
  settings,
  countries = [],
  travelGuides = [],
  autoGuideMap = {},
}: SettingsClientProps) {
  const router = useRouter();

  // Helper to find initial key values or defaults
  const findValue = (key: string, defaultValue: string = "") => {
    const item = settings.find((s) => s.key === key);
    return item ? item.value : defaultValue;
  };

  const [siteName, setSiteName] = useState(findValue("siteName", "Driving International Association"));
  const [supportEmail, setSupportEmail] = useState(findValue("supportEmail", "support@drivinginternational.com"));
  const [digitalPrice, setDigitalPrice] = useState(findValue("digitalPrice", "21.00"));
  const [physicalKitPrice, setPhysicalKitPrice] = useState(findValue("physicalKitPrice", "32.00"));
  const [shipGlobalSandbox, setShipGlobalSandbox] = useState(findValue("shipGlobalSandbox", "true"));

  // Country Redirects State: Record<countrySlug, targetUrl>
  const [countryRedirectsMap, setCountryRedirectsMap] = useState<Record<string, string>>(() => {
    try {
      const raw = findValue("country_redirects_map", "{}");
      return JSON.parse(raw);
    } catch {
      return {};
    }
  });

  const [activeTab, setActiveTab] = useState<"general" | "pricing" | "api" | "redirects">("general");
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Search & Filter for Country Redirects Tab
  const [redirectSearch, setRedirectSearch] = useState("");
  const [filterMode, setFilterMode] = useState<"all" | "overridden" | "auto" | "default">("all");

  const handleRedirectChange = (countrySlug: string, target: string) => {
    setCountryRedirectsMap((prev) => {
      const copy = { ...prev };
      if (!target || target === "auto") {
        delete copy[countrySlug.toLowerCase()];
      } else {
        copy[countrySlug.toLowerCase()] = target.trim();
      }
      return copy;
    });
  };

  const handleClearAllOverrides = () => {
    if (confirm("Are you sure you want to clear all manual country redirects and revert to auto-detection?")) {
      setCountryRedirectsMap({});
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      const payload = [
        { key: "siteName", value: siteName },
        { key: "supportEmail", value: supportEmail },
        { key: "digitalPrice", value: digitalPrice },
        { key: "physicalKitPrice", value: physicalKitPrice },
        { key: "shipGlobalSandbox", value: shipGlobalSandbox },
        { key: "country_redirects_map", value: JSON.stringify(countryRedirectsMap) },
      ];

      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorMsg = await getApiErrorMessage(response);
        throw new Error(errorMsg);
      }

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
      router.refresh();
    } catch (err: any) {
      alert(err.message || "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  // Filtered country list
  const filteredCountries = useMemo(() => {
    return countries.filter((c) => {
      const matchesSearch =
        c.name.toLowerCase().includes(redirectSearch.toLowerCase()) ||
        c.slug.toLowerCase().includes(redirectSearch.toLowerCase());

      if (!matchesSearch) return false;

      const manualVal = countryRedirectsMap[c.slug.toLowerCase()];
      const autoSlug = autoGuideMap[c.slug.toLowerCase()] || autoGuideMap[c.name.toLowerCase()];

      if (filterMode === "overridden") return Boolean(manualVal);
      if (filterMode === "auto") return !manualVal && Boolean(autoSlug);
      if (filterMode === "default") return !manualVal && !autoSlug;
      return true;
    });
  }, [countries, redirectSearch, filterMode, countryRedirectsMap, autoGuideMap]);

  // Statistics
  const overriddenCount = Object.keys(countryRedirectsMap).length;
  const autoMatchedCount = countries.filter(
    (c) => !countryRedirectsMap[c.slug.toLowerCase()] && (autoGuideMap[c.slug.toLowerCase()] || autoGuideMap[c.name.toLowerCase()])
  ).length;

  return (
    <div className="space-y-6 max-w-5xl text-xs font-bold text-navy">
      <div>
        <h1 className="font-sora font-black text-navy text-2xl font-black">App Configurations</h1>
        <p className="text-slate-500 text-[11px] mt-0.5">
          Configure global prices, support channels, APIs, and country page redirects.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Settings Navigation Sidebar */}
        <div className="bg-white border border-border-custom rounded-3xl p-4 shadow-sm h-fit space-y-1">
          <h3 className="text-[10px] text-slate-400 uppercase font-black tracking-widest pl-2 mb-2">
            Categories
          </h3>

          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === "general" ? "bg-navy text-white shadow-sm" : "text-navy hover:bg-slate-50"
            }`}
          >
            <ShieldCheck className="w-4 h-4" /> General Parameters
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pricing")}
            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === "pricing" ? "bg-navy text-white shadow-sm" : "text-navy hover:bg-slate-50"
            }`}
          >
            <DollarSign className="w-4 h-4" /> Pricing & Validity
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("api")}
            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center gap-2 ${
              activeTab === "api" ? "bg-navy text-white shadow-sm" : "text-navy hover:bg-slate-50"
            }`}
          >
            <Settings className="w-4 h-4" /> APIs & Webhooks
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("redirects")}
            className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center justify-between ${
              activeTab === "redirects" ? "bg-navy text-white shadow-sm" : "text-navy hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-blue" />
              <span>Country Redirects</span>
            </div>
            {overriddenCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-blue text-white font-black">
                {overriddenCount}
              </span>
            )}
          </button>
        </div>

        {/* Configurations Fields Form */}
        <form
          onSubmit={handleSave}
          className="md:col-span-3 bg-white border border-border-custom rounded-3xl p-6 shadow-sm space-y-6"
        >
          {/* TAB 1: General */}
          {activeTab === "general" && (
            <div className="space-y-4">
              <h3 className="font-sora font-black text-navy text-sm border-b border-border-custom pb-3">
                General Parameters
              </h3>

              <div className="space-y-2">
                <label className="text-slate-500">Platform Title / Name</label>
                <input
                  type="text"
                  required
                  value={siteName}
                  onChange={(e) => setSiteName(e.target.value)}
                  className="w-full border border-border-custom bg-bg-custom rounded-xl px-4 py-2.5 outline-none focus:border-blue font-bold text-navy"
                />
              </div>

              <div className="space-y-2">
                <label className="text-slate-500 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-blue" /> Customer Support Email
                </label>
                <input
                  type="email"
                  required
                  value={supportEmail}
                  onChange={(e) => setSupportEmail(e.target.value)}
                  className="w-full border border-border-custom bg-bg-custom rounded-xl px-4 py-2.5 outline-none focus:border-blue font-bold text-navy"
                />
              </div>
            </div>
          )}

          {/* TAB 2: Pricing */}
          {activeTab === "pricing" && (
            <div className="space-y-4">
              <h3 className="font-sora font-black text-navy text-sm border-b border-border-custom pb-3">
                Pricing & Validity Settings
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-slate-500">Digital Translation Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1.00"
                    required
                    value={digitalPrice}
                    onChange={(e) => setDigitalPrice(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-4 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-slate-500">NFC physical Smart Kit ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="1.00"
                    required
                    value={physicalKitPrice}
                    onChange={(e) => setPhysicalKitPrice(e.target.value)}
                    className="w-full border border-border-custom bg-bg-custom rounded-xl px-4 py-2.5 outline-none focus:border-blue font-bold text-navy"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: API & Webhooks */}
          {activeTab === "api" && (
            <div className="space-y-4">
              <h3 className="font-sora font-black text-navy text-sm border-b border-border-custom pb-3">
                APIs & Webhooks
              </h3>

              <div className="space-y-2">
                <label className="text-slate-500">ShipGlobal Sandbox Mode</label>
                <select
                  value={shipGlobalSandbox}
                  onChange={(e) => setShipGlobalSandbox(e.target.value)}
                  className="w-full border border-border-custom bg-bg-custom rounded-xl px-4 py-2.5 outline-none focus:border-blue font-bold text-navy"
                >
                  <option value="true">Active (Simulation Sandbox)</option>
                  <option value="false">Inactive (Live Production APIs)</option>
                </select>
              </div>
            </div>
          )}

          {/* TAB 4: Country Redirects */}
          {activeTab === "redirects" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-sora font-black text-navy text-sm flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue" />
                    Country Page Redirect Manager
                  </h3>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    Redirect any `/countries/[slug]` or `/idp/[slug]` link to a custom destination or Know More Travel Guide.
                  </p>
                </div>

                {overriddenCount > 0 && (
                  <button
                    type="button"
                    onClick={handleClearAllOverrides}
                    className="px-3 py-1.5 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 rounded-xl font-bold text-[11px] transition-all flex items-center gap-1.5 shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Reset All Overrides
                  </button>
                )}
              </div>

              {/* Stat Badges */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl text-center">
                  <div className="text-navy font-black text-lg">{countries.length}</div>
                  <div className="text-slate-400 text-[10px] font-bold uppercase">Total Countries</div>
                </div>

                <div className="bg-green-50 border border-green-200 p-3 rounded-2xl text-center">
                  <div className="text-green-700 font-black text-lg">{autoMatchedCount}</div>
                  <div className="text-green-600 text-[10px] font-bold uppercase">Auto-Matched Guides</div>
                </div>

                <div className="bg-blue-50 border border-blue-200 p-3 rounded-2xl text-center">
                  <div className="text-blue font-black text-lg">{overriddenCount}</div>
                  <div className="text-blue text-[10px] font-bold uppercase">Manual Overrides</div>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search country name or slug..."
                    value={redirectSearch}
                    onChange={(e) => setRedirectSearch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs font-bold text-navy outline-none focus:border-blue"
                  />
                </div>

                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value as any)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-navy outline-none focus:border-blue shrink-0"
                >
                  <option value="all">All Countries ({countries.length})</option>
                  <option value="overridden">Manual Overrides ({overriddenCount})</option>
                  <option value="auto">Auto-Matched Guides ({autoMatchedCount})</option>
                  <option value="default">Default Template</option>
                </select>
              </div>

              {/* Country Redirect Table */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm bg-white">
                <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                  <table className="w-full text-left text-xs font-bold">
                    <thead className="sticky top-0 bg-slate-100 border-b border-slate-200 text-slate-500 uppercase text-[10px] z-10">
                      <tr>
                        <th className="py-3 px-4">Country Page</th>
                        <th className="py-3 px-4">Auto-Detected Target</th>
                        <th className="py-3 px-4">Redirect Destination</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCountries.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-400 text-xs font-bold">
                            No countries matched your search criteria.
                          </td>
                        </tr>
                      ) : (
                        filteredCountries.map((c) => {
                          const slugKey = c.slug.toLowerCase();
                          const manualTarget = countryRedirectsMap[slugKey] || "";
                          const autoGuideSlug = autoGuideMap[slugKey] || autoGuideMap[c.name.toLowerCase()];
                          const hasManual = Boolean(manualTarget);

                          return (
                            <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                              {/* Country Info */}
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-xl shrink-0">{c.flag || "🌐"}</span>
                                  <div>
                                    <div className="text-navy font-bold">{c.name}</div>
                                    <div className="text-[10px] text-slate-400 font-mono font-medium">
                                      /countries/{c.slug}
                                    </div>
                                  </div>
                                </div>
                              </td>

                              {/* Auto-Detected Target */}
                              <td className="py-3 px-4">
                                {autoGuideSlug ? (
                                  <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-50 text-green-700 border border-green-200 rounded-lg text-[10px] font-mono">
                                    <Sparkles className="w-3 h-3 text-green-500 shrink-0" />
                                    <span className="truncate max-w-[160px]">/{autoGuideSlug}</span>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-400 font-medium">
                                    None (Default Template)
                                  </span>
                                )}
                              </td>

                              {/* Redirect Destination Selector */}
                              <td className="py-3 px-4">
                                <div className="space-y-1.5">
                                  <select
                                    value={manualTarget}
                                    onChange={(e) => handleRedirectChange(c.slug, e.target.value)}
                                    className={`w-full border rounded-xl px-3 py-1.5 text-xs font-mono font-bold outline-none transition-all ${
                                      hasManual
                                        ? "bg-blue/5 border-blue text-blue"
                                        : "bg-slate-50 border-slate-200 text-slate-700 focus:border-blue"
                                    }`}
                                  >
                                    <option value="">⚡ Auto-Detect (Default Rule)</option>
                                    <option value="none">🚫 Disable Redirect (Stay on Country Page)</option>

                                    <optgroup label="Know More Travel Guides & CMS Pages">
                                      {travelGuides.map((guide) => (
                                        <option key={guide.slug} value={`/${guide.slug}`}>
                                          /{guide.slug} ({guide.title})
                                        </option>
                                      ))}
                                    </optgroup>
                                  </select>
                                </div>
                              </td>

                              {/* Status Badge */}
                              <td className="py-3 px-4 text-right">
                                {hasManual ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue text-white rounded-lg text-[10px] font-black uppercase">
                                    <LinkIcon className="w-3 h-3" /> Custom Target
                                  </span>
                                ) : autoGuideSlug ? (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-green-100 text-green-800 rounded-lg text-[10px] font-black uppercase">
                                    <CheckCircle className="w-3 h-3 text-green-600" /> Auto Guide
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-500 rounded-lg text-[10px] font-black uppercase">
                                    Default
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button Bar */}
          <div className="flex justify-end border-t border-border-custom pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className={`btn-primary py-2.5 px-6 font-black flex items-center gap-1.5 ${
                isSaved ? "bg-green-500 hover:bg-green-600 border-green-500" : ""
              }`}
            >
              {isSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : isSaved ? (
                <Check className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isSaved ? "Settings Saved Successfully!" : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
