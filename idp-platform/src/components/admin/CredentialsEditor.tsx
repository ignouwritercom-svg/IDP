"use client";

import { Plus, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import {
  CREDENTIAL_ICONS,
  parseCredentials,
  safeUrl,
  type CredentialsData,
  type CorporateItem,
  type InstitutionalItem,
  type AccreditationItem,
} from "@/lib/credentials";

const inputCls =
  "w-full p-2.5 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:border-blue bg-white";
const labelCls = "text-[11px] font-bold text-slate-500";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <label className={labelCls}>{label}</label>
      {children}
    </div>
  );
}

function UrlWarning({ url }: { url: string }) {
  if (!url.trim() || safeUrl(url)) return null;
  return <p className="text-[11px] text-red-600 font-medium">Not a valid link. Use https://… or a /path. It will not be shown.</p>;
}

function RowControls({
  index,
  count,
  onMove,
  onRemove,
}: {
  index: number;
  count: number;
  onMove: (dir: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-1 shrink-0">
      <button
        type="button"
        onClick={() => onMove(-1)}
        disabled={index === 0}
        aria-label="Move up"
        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
      >
        <ArrowUp className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={() => onMove(1)}
        disabled={index === count - 1}
        aria-label="Move down"
        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30"
      >
        <ArrowDown className="w-4 h-4" />
      </button>
      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove"
        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}

function moveItem<T>(list: T[], i: number, dir: -1 | 1): T[] {
  const j = i + dir;
  if (j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function CredentialsEditor({ value, onChange }: { value: string; onChange: (json: string) => void }) {
  const data = parseCredentials(value);
  const update = (patch: Partial<CredentialsData>) => onChange(JSON.stringify({ ...data, ...patch }));

  const patchAt = <T,>(list: T[], i: number, p: Partial<T>): T[] => list.map((x, k) => (k === i ? { ...x, ...p } : x));

  return (
    <div className="space-y-8">
      <div className="bg-blue/5 border border-blue/20 rounded-2xl p-4 text-xs text-navy font-medium">
        Edits the &ldquo;Registrations &amp; Credentials&rdquo; block on the About page. Add a verification link to each
        item; the link text (e.g. &ldquo;Verify UEI&rdquo;) only appears on the site once its link is filled in. Click{" "}
        <strong>Save Changes</strong> at the top to publish.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <label className="flex items-center gap-3 md:col-span-2 text-xs font-bold text-navy cursor-pointer">
          <input
            type="checkbox"
            checked={data.enabled}
            onChange={(e) => update({ enabled: e.target.checked })}
            className="w-4 h-4 accent-blue"
          />
          Show this section on the About page
        </label>
        <Field label="Section heading">
          <input className={inputCls} value={data.heading} onChange={(e) => update({ heading: e.target.value })} />
        </Field>
      </div>

      {/* A. Corporate */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
          <input
            className="font-sora font-black text-navy text-sm bg-transparent outline-none flex-1 min-w-0"
            value={data.corporateTitle}
            onChange={(e) => update({ corporateTitle: e.target.value })}
            aria-label="Group A title"
          />
          <button
            type="button"
            onClick={() =>
              update({
                corporate: [
                  ...data.corporate,
                  { icon: "building", title: "", subtitle: "", linkLabel: "", url: "" } as CorporateItem,
                ],
              })
            }
            className="flex items-center gap-1 text-xs font-bold text-blue hover:underline shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Add item
          </button>
        </div>
        {data.corporate.map((c, i) => (
          <div key={i} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 flex gap-3 items-start">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 min-w-0">
              <Field label="Name">
                <input
                  className={inputCls}
                  value={c.title}
                  onChange={(e) => update({ corporate: patchAt(data.corporate, i, { title: e.target.value }) })}
                />
              </Field>
              <Field label="Icon">
                <select
                  className={inputCls}
                  value={c.icon}
                  onChange={(e) =>
                    update({ corporate: patchAt(data.corporate, i, { icon: e.target.value as CorporateItem["icon"] }) })
                  }
                >
                  {CREDENTIAL_ICONS.map((ic) => (
                    <option key={ic} value={ic}>
                      {ic}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Description">
                <input
                  className={inputCls}
                  value={c.subtitle}
                  onChange={(e) => update({ corporate: patchAt(data.corporate, i, { subtitle: e.target.value }) })}
                />
              </Field>
              <Field label="Link text (shown only when a link is set)">
                <input
                  className={inputCls}
                  value={c.linkLabel}
                  onChange={(e) => update({ corporate: patchAt(data.corporate, i, { linkLabel: e.target.value }) })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Verification link (https://…)">
                  <input
                    className={inputCls}
                    value={c.url}
                    placeholder="https://"
                    onChange={(e) => update({ corporate: patchAt(data.corporate, i, { url: e.target.value }) })}
                  />
                </Field>
                <UrlWarning url={c.url} />
              </div>
            </div>
            <RowControls
              index={i}
              count={data.corporate.length}
              onMove={(d) => update({ corporate: moveItem(data.corporate, i, d) })}
              onRemove={() => update({ corporate: data.corporate.filter((_, k) => k !== i) })}
            />
          </div>
        ))}
      </div>

      {/* B. Institutional */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
          <input
            className="font-sora font-black text-navy text-sm bg-transparent outline-none flex-1 min-w-0"
            value={data.institutionalTitle}
            onChange={(e) => update({ institutionalTitle: e.target.value })}
            aria-label="Group B title"
          />
          <button
            type="button"
            onClick={() =>
              update({
                institutional: [
                  ...data.institutional,
                  { name: "", label: "Organization profile", url: "" } as InstitutionalItem,
                ],
              })
            }
            className="flex items-center gap-1 text-xs font-bold text-blue hover:underline shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Add item
          </button>
        </div>
        {data.institutional.map((c, i) => (
          <div key={i} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 flex gap-3 items-start">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 min-w-0">
              <Field label="Name">
                <input
                  className={inputCls}
                  value={c.name}
                  onChange={(e) => update({ institutional: patchAt(data.institutional, i, { name: e.target.value }) })}
                />
              </Field>
              <Field label="Small text under the name">
                <input
                  className={inputCls}
                  value={c.label}
                  onChange={(e) => update({ institutional: patchAt(data.institutional, i, { label: e.target.value }) })}
                />
              </Field>
              <div>
                <Field label="Profile link (https://…)">
                  <input
                    className={inputCls}
                    value={c.url}
                    placeholder="https://"
                    onChange={(e) => update({ institutional: patchAt(data.institutional, i, { url: e.target.value }) })}
                  />
                </Field>
                <UrlWarning url={c.url} />
              </div>
            </div>
            <RowControls
              index={i}
              count={data.institutional.length}
              onMove={(d) => update({ institutional: moveItem(data.institutional, i, d) })}
              onRemove={() => update({ institutional: data.institutional.filter((_, k) => k !== i) })}
            />
          </div>
        ))}
      </div>

      {/* C. Accreditation */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
          <input
            className="font-sora font-black text-navy text-sm bg-transparent outline-none flex-1 min-w-0"
            value={data.accreditationTitle}
            onChange={(e) => update({ accreditationTitle: e.target.value })}
            aria-label="Group C title"
          />
          <button
            type="button"
            onClick={() =>
              update({
                accreditation: [...data.accreditation, { name: "", description: "", url: "" } as AccreditationItem],
              })
            }
            className="flex items-center gap-1 text-xs font-bold text-blue hover:underline shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Add item
          </button>
        </div>
        {data.accreditation.map((c, i) => (
          <div key={i} className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 flex gap-3 items-start">
            <div className="grid grid-cols-1 gap-3 flex-1 min-w-0">
              <Field label="Name">
                <input
                  className={inputCls}
                  value={c.name}
                  onChange={(e) => update({ accreditation: patchAt(data.accreditation, i, { name: e.target.value }) })}
                />
              </Field>
              <Field label="Description">
                <textarea
                  rows={2}
                  className={`${inputCls} resize-none`}
                  value={c.description}
                  onChange={(e) =>
                    update({ accreditation: patchAt(data.accreditation, i, { description: e.target.value }) })
                  }
                />
              </Field>
              <div>
                <Field label="Verification link (https://…)">
                  <input
                    className={inputCls}
                    value={c.url}
                    placeholder="https://"
                    onChange={(e) => update({ accreditation: patchAt(data.accreditation, i, { url: e.target.value }) })}
                  />
                </Field>
                <UrlWarning url={c.url} />
              </div>
            </div>
            <RowControls
              index={i}
              count={data.accreditation.length}
              onMove={(d) => update({ accreditation: moveItem(data.accreditation, i, d) })}
              onRemove={() => update({ accreditation: data.accreditation.filter((_, k) => k !== i) })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
