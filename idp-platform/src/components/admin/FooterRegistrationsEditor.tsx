"use client";

import {
  FOOTER_BUSINESS_NAME_KEY,
  FOOTER_BUSINESS_LOCATION_KEY,
  FOOTER_REGISTRATIONS_KEY,
  parseChips,
} from "@/lib/footerRegistrations";

const inputCls =
  "w-full p-2.5 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue bg-white";
const labelCls = "text-[11px] font-bold text-slate-500";

interface Props {
  values: Record<string, string>;
  onChange: (key: string, value: string) => void;
}

export function FooterRegistrationsEditor({ values, onChange }: Props) {
  const chips = parseChips(values[FOOTER_REGISTRATIONS_KEY] ?? "");
  return (
    <div className="space-y-4">
      <h3 className="font-sora font-black text-navy text-sm border-b border-slate-100 pb-2">
        Footer — Registered Business &amp; Organizational Registrations
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className={labelCls}>Registered business name</label>
          <input
            className={inputCls}
            value={values[FOOTER_BUSINESS_NAME_KEY] ?? ""}
            onChange={(e) => onChange(FOOTER_BUSINESS_NAME_KEY, e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className={labelCls}>Location</label>
          <input
            className={inputCls}
            value={values[FOOTER_BUSINESS_LOCATION_KEY] ?? ""}
            onChange={(e) => onChange(FOOTER_BUSINESS_LOCATION_KEY, e.target.value)}
          />
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label className={labelCls}>Registrations (comma-separated — each becomes a badge; leave empty to hide the row)</label>
        <textarea
          rows={2}
          className={inputCls}
          value={values[FOOTER_REGISTRATIONS_KEY] ?? ""}
          onChange={(e) => onChange(FOOTER_REGISTRATIONS_KEY, e.target.value)}
        />
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {chips.map((c) => (
              <span key={c} className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                {c}
              </span>
            ))}
          </div>
        )}
      </div>
      <p className="text-[11px] text-slate-500">
        The card links to <code className="font-mono bg-slate-100 px-1 rounded">/registered-business</code> and
        “View Registration Details” links to{" "}
        <code className="font-mono bg-slate-100 px-1 rounded">/organization-registration</code> — create those pages in
        Admin → Pages.
      </p>
    </div>
  );
}
