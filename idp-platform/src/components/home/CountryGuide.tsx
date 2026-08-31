"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useCMS } from "@/components/CMSProvider";

export function CountryGuide() {
  const { getCmsText } = useCMS();

  const popularCountries = [
    { code: "TH", name: "Thailand", slug: "idp-thailand" },
    { code: "ID", name: "Indonesia", slug: "idp-indonesia" },
    { code: "MY", name: "Malaysia", slug: "idp-malaysia" },
    { code: "SG", name: "Singapore", slug: "idp-singapore" },
    { code: "VN", name: "Vietnam", slug: "idp-vietnam" },
    { code: "PH", name: "Philippines", slug: "idp-philippines" },
    { code: "KH", name: "Cambodia", slug: "idp-cambodia" },
    { code: "BN", name: "Brunei", slug: "idp-brunei" }
  ];

  return (
    <section className="py-20 px-4 bg-slate-50 border-y border-slate-200/50 w-full">
      <div className="max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-4">
          <span className="eyebrow-pill">
            {getCmsText("site_edit:home:country_eyebrow", "DESTINATION GUIDE")}
          </span>
          <h2 className="font-sora text-3xl font-black text-navy">
            {getCmsText("site_edit:home:country_title", "Where Your IDP is Recognised")}
          </h2>
          <p className="text-slate-500 text-sm leading-relaxed">
            {getCmsText("site_edit:home:country_subtitle", "Your International Driving Permit is recognised in over 189 countries. Here are the most popular travel destinations for DIA permit holders.")}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {popularCountries.map((c, idx) => (
            <Link
              key={idx}
              href={`/idp/${c.slug}`}
              className="bg-white border border-slate-200 rounded-2xl p-5 text-center flex flex-col items-center justify-center gap-2.5 shadow-sm hover:border-blue/50 hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center transition-transform group-hover:scale-110 duration-200 border border-slate-200/60 shadow-sm bg-white shrink-0 relative">
                <Image
                  src={`https://flagcdn.com/w80/${c.code.toLowerCase()}.png`}
                  alt={`${c.name} flag`}
                  fill
                  className="object-cover"
                  loading="lazy"
                  sizes="48px"
                />
              </div>
              <h4 className="font-sora text-sm font-black text-navy leading-tight group-hover:text-blue transition-all">{c.name}</h4>
            </Link>
          ))}
        </div>

        <div className="text-center pt-10">
          <Link href="/idp" className="text-blue font-extrabold text-sm hover:underline inline-flex items-center gap-1">
            {getCmsText("site_edit:home:country_btn", "View All 189+ Countries")} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
