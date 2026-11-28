"use client";

import React from "react";
import Link from "next/link";
import { CountryExplorer } from "../country-explorer/CountryExplorer";
import { ArrowRight } from "lucide-react";
import { useCMS } from "@/components/CMSProvider";

// Text saved in the admin before the destination pages were removed would keep
// showing the old wording; map those exact legacy values to the new wording.
const LEGACY_TEXT: Record<string, string> = {
  "DESTINATION GUIDE": "COUNTRY GUIDES",
  "View All 189+ Countries": "View All Country Guides",
};
const legacy = (v: string) => LEGACY_TEXT[v] ?? v;

export function CountryGuide() {
  const { getCmsText } = useCMS();

  const popularCountries = [
    { code: "TH", name: "Thailand", slug: "idp-thailand-complete-guide" },
    { code: "ID", name: "Indonesia", slug: "idp-indonesia-complete-guide" },
    { code: "MY", name: "Malaysia", slug: "idp-malaysia-complete-guide" },
    { code: "SG", name: "Singapore", slug: "idp-singapore-complete-guide" },
    { code: "VN", name: "Vietnam", slug: "idp-vietnam-complete-guide" },
    { code: "PH", name: "Philippines", slug: "idp-philippines-complete-guide" },
    { code: "KH", name: "Cambodia", slug: "idp-cambodia-complete-guide" },
    { code: "BN", name: "Brunei", slug: "idp-brunei-complete-guide" }
  ];

  return (
    <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50 w-full">
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-4">
          <span className="eyebrow-pill">
            {legacy(getCmsText("site_edit:home:country_eyebrow", "COUNTRY GUIDES"))}
          </span>
          <h2 className="font-sora text-3xl font-black text-navy">
            {getCmsText("site_edit:home:country_title", "Where Your IDP is Recognised")}
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            {getCmsText("site_edit:home:country_subtitle", "Your International Driving Permit is recognised in over 189 countries. Open a country guide for its IDP requirements and driving rules.")}
          </p>
        </div>

        <CountryExplorer featured guides={popularCountries.map(c=>({slug:c.slug,name:c.name,description:`Issuing authorities, accepted IDP formats and driving essentials for ${c.name}.`}))}/>

        <div className="text-center pt-10">
          <Link href="/country-guides" className="text-blue font-extrabold text-sm hover:underline inline-flex items-center gap-1">
            {legacy(getCmsText("site_edit:home:country_btn", "View All Country Guides"))} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
