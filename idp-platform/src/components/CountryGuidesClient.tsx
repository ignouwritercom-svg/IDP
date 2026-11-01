"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X, ArrowRight } from "lucide-react";
import type { CountryGuideItem } from "@/lib/countryGuides";

export function CountryGuidesClient({ guides }: { guides: CountryGuideItem[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return guides;
    return guides.filter((g) => g.name.toLowerCase().includes(q));
  }, [query, guides]);

  return (
    <section className="py-12 px-4 max-w-6xl mx-auto w-full">
      <div className="relative max-w-xl mx-auto mb-10">
        <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a country (e.g. Thailand)"
          aria-label="Search country guides"
          className="w-full pl-11 pr-10 py-3.5 rounded-2xl border border-slate-200 bg-white text-sm shadow-sm focus:outline-none focus:border-blue focus:ring-2 focus:ring-blue/20"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-slate-500 text-sm py-12">
          No country guide found for &ldquo;{query}&rdquo;. Try a different spelling.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((g) => (
            <Link
              key={g.slug}
              href={`/${g.slug}`}
              className="group bg-white border border-slate-200 rounded-2xl p-5 flex flex-col gap-2 shadow-sm hover:border-blue/50 hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <span className="text-3xl leading-none" aria-hidden="true">{g.flag}</span>
                <h2 className="font-sora text-base font-black text-navy leading-tight group-hover:text-blue transition-colors">
                  {g.name}
                </h2>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{g.description}</p>
              <span className="mt-auto pt-2 text-xs font-extrabold text-blue inline-flex items-center gap-1">
                Read the guide <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
