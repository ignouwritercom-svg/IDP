"use client";

import { normalizeCmsEntry } from "@/lib/cmsText";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Search, X, BookOpen } from "lucide-react";

interface ResourcePage {
  id: string;
  title: string;
  slug: string;
  category: string;
  updatedAt: string | Date;
}

interface KnowMoreClientPageProps {
  initialPages: ResourcePage[];
}

const CATEGORY_META: Record<string, { icon: string; color: string; desc: string }> = {
  "Transport & Licensing": {
    icon: "🚗",
    color: "bg-blue/10 border-blue/20 text-blue",
    desc: "Guides on driving licenses, permits, and transport regulations worldwide.",
  },
  "Road Safety": {
    icon: "🛡️",
    color: "bg-green-50 border-green-200 text-green-700",
    desc: "Best practices, regulations, and tips for safe driving abroad.",
  },
  "Travel Guides": {
    icon: "✈️",
    color: "bg-purple-50 border-purple-200 text-purple-700",
    desc: "Country-specific travel advice, car rental tips, and road trip planning.",
  },
  "Legal & Compliance": {
    icon: "⚖️",
    color: "bg-amber-50 border-amber-200 text-amber-700",
    desc: "Legal frameworks, compliance requirements, and policy documents.",
  },
  "IDP Resources": {
    icon: "📋",
    color: "bg-navy/5 border-navy/20 text-navy",
    desc: "Everything about International Driving Permits — eligibility, process, and FAQs.",
  },
  "General": {
    icon: "🌐",
    color: "bg-slate-50 border-slate-200 text-slate-700",
    desc: "General information and updates from Driving International Association.",
  },
};

export function KnowMoreClientPage({ initialPages: rawEntries }: KnowMoreClientPageProps) {
  const initialPages = useMemo(() => rawEntries.map(normalizeCmsEntry), [rawEntries]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  // Distinct list of categories found in the pages data
  const categories = useMemo(() => {
    const cats = Array.from(new Set(initialPages.map((p) => p.category || "General")));
    return ["All", ...cats.sort()];
  }, [initialPages]);

  // Calculate count of pages in each category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: initialPages.length };
    initialPages.forEach((p) => {
      const cat = p.category || "General";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [initialPages]);

  // Filtered pages based on search query
  const filteredPages = useMemo(() => {
    return initialPages.filter((page) => {
      const matchesSearch =
        !searchQuery.trim() ||
        page.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        page.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });
  }, [initialPages, searchQuery]);

  // Group filtered pages by category
  const groupedPages = useMemo(() => {
    const grouped: Record<string, ResourcePage[]> = {};
    filteredPages.forEach((page) => {
      const cat = page.category || "General";
      if (activeCategory === "All" || cat === activeCategory) {
        if (!grouped[cat]) grouped[cat] = [];
        grouped[cat].push(page);
      }
    });
    return grouped;
  }, [filteredPages, activeCategory]);

  const activeCategoriesToShow = useMemo(() => {
    return Object.keys(groupedPages).sort();
  }, [groupedPages]);

  const totalFilteredCount = filteredPages.length;

  return (
    <div className="max-w-6xl mx-auto w-full px-4 py-12 space-y-10">
      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-slate-50 p-6 rounded-3xl border border-slate-200/60 shadow-sm">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
            <Search className="w-5 h-5" />
          </span>
          <input
            type="text"
            placeholder="Search resources, compliance guides..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-10 py-3 bg-white border border-slate-200 rounded-2xl text-sm font-medium text-navy placeholder-slate-400 outline-none focus:border-blue focus:ring-4 focus:ring-blue/5 transition-all shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 hover:text-navy transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Categories Horizontal Scroll */}
        <div className="w-full md:w-auto overflow-x-auto scrollbar-none flex gap-2 pb-1 md:pb-0 justify-start md:justify-end">
          {categories.map((cat) => {
            const count = categoryCounts[cat] || 0;
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  isActive
                    ? "bg-blue text-white shadow-md shadow-blue/10"
                    : "bg-white hover:bg-slate-100 text-slate-600 hover:text-navy border border-slate-200/50"
                }`}
              >
                {cat}
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* No results fallback */}
      {activeCategoriesToShow.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border border-dashed border-slate-200 max-w-md mx-auto">
          <BookOpen className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h2 className="font-sora font-black text-navy text-xl mb-2">No Matching Resources</h2>
          <p className="text-sm text-slate-500 mb-6">
            We couldn't find any resources matching your search. Try resetting your filter criteria.
          </p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveCategory("All");
            }}
            className="px-6 py-3 bg-blue text-white text-xs font-black rounded-xl hover:bg-blue-600 transition-colors shadow-md"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        /* Categories List */
        <div className="space-y-12">
          {activeCategoriesToShow.map((cat) => {
            const meta = CATEGORY_META[cat] || {
              icon: "📄",
              color: "bg-slate-50 border-slate-200 text-slate-700",
              desc: "",
            };
            const catPages = groupedPages[cat] || [];

            return (
              <section key={cat} id={encodeURIComponent(cat.toLowerCase().replace(/\s+/g, "-"))}>
                {/* Category header */}
                <div className={`flex items-start gap-4 p-5 rounded-2xl border ${meta.color} mb-6`}>
                  <span className="text-3xl">{meta.icon}</span>
                  <div>
                    <h2 className="font-sora font-black text-xl text-navy">{cat}</h2>
                    {meta.desc && <p className="text-sm font-bold opacity-70 mt-0.5">{meta.desc}</p>}
                    <p className="text-xs font-black opacity-50 mt-1 uppercase tracking-wider">
                      {catPages.length} article{catPages.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>

                {/* Pages grid */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {catPages.map((page) => (
                    <Link
                      key={page.id}
                      href={`/${page.slug}`}
                      className="group border border-border-custom bg-white hover:border-blue hover:shadow-lg hover:shadow-blue/5 rounded-2xl p-5 transition-all duration-200"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-sora font-black text-navy text-sm group-hover:text-blue transition-colors leading-snug flex-1">
                          {page.title}
                        </h3>
                        <span className="text-blue opacity-0 group-hover:opacity-100 transition-opacity shrink-0 mt-0.5">
                          →
                        </span>
                      </div>
                      <p className="text-[10px] text-muted font-bold mt-2 uppercase tracking-wider">
                        Updated{" "}
                        {new Date(page.updatedAt).toLocaleDateString("en-US", {
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
