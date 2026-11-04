"use client";

import { useState } from "react";
import { Code2, Download, Trash2, ExternalLink } from "lucide-react";
import { CREDENTIALS_TOKEN } from "@/lib/pageHtmlKeys";

const CREDENTIALS_HEADING_ID = "credentials-heading";

interface Props {
  html: string;
  enabled: boolean;
  onHtmlChange: (value: string) => void;
  onEnabledChange: (value: boolean) => void;
}

/**
 * Admin editor for the About page's raw HTML body.
 * When enabled, the About page renders this HTML instead of its built-in sections.
 */
export function AboutHtmlEditor({ html, enabled, onHtmlChange, onEnabledChange }: Props) {
  const [loading, setLoading] = useState(false);
  const [note, setNote] = useState("");

  const hasToken = html.includes(CREDENTIALS_TOKEN);

  const loadCurrent = async () => {
    if (html.trim() && !window.confirm("This replaces the HTML currently in the editor. Continue?")) return;
    setLoading(true);
    setNote("");
    try {
      const res = await fetch("/about", { cache: "no-store" });
      if (!res.ok) throw new Error(`Could not load /about (${res.status})`);
      const doc = new DOMParser().parseFromString(await res.text(), "text/html");

      // Prefer the page's own custom block when custom HTML is already live.
      const custom = doc.querySelector("[data-custom-about]");
      if (custom && custom.parentElement) {
        setNote("The live page is already using custom HTML — loading the built-in layout is not possible. Edit the HTML below directly.");
        return;
      }

      const sections = Array.from(doc.querySelectorAll("main > section"));
      if (sections.length === 0) throw new Error("Could not find the page sections to load.");

      const parts = sections.map((s) => {
        if (s.getAttribute("aria-labelledby") === CREDENTIALS_HEADING_ID) return CREDENTIALS_TOKEN;
        return s.outerHTML;
      });
      onHtmlChange(parts.join("\n\n"));
      setNote("Loaded the current About page. Review it, tick “Use custom HTML”, then Save.");
    } catch (e: any) {
      setNote(e?.message || "Failed to load the current page.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-2">
        <h3 className="font-sora font-black text-navy text-sm flex items-center gap-2">
          <Code2 className="w-4 h-4" /> About Page — HTML Editor
        </h3>
        <a
          href="/about"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-bold text-blue inline-flex items-center gap-1 hover:underline"
        >
          View /about <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
        <input
          type="checkbox"
          className="mt-0.5 w-4 h-4 accent-blue"
          checked={enabled}
          onChange={(e) => onEnabledChange(e.target.checked)}
        />
        <span className="text-xs text-slate-700 leading-relaxed">
          <span className="font-bold text-navy">Use custom HTML for the About page</span>
          <br />
          When on (and the box below is not empty), the About page body shows this HTML instead of the built-in
          layout. Turn it off any time to go back to the built-in layout. The header and footer are unchanged.
        </span>
      </label>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={loadCurrent}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-navy text-white text-[11px] font-bold disabled:opacity-60 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> {loading ? "Loading…" : "Load current About page as HTML"}
        </button>
        <button
          type="button"
          onClick={() => {
            if (!html.trim() || window.confirm("Clear all HTML from the editor?")) {
              onHtmlChange("");
              setNote("");
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-[11px] font-bold hover:bg-slate-50 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      {note && <p className="text-[11px] font-medium text-slate-600">{note}</p>}

      <textarea
        value={html}
        onChange={(e) => onHtmlChange(e.target.value)}
        spellCheck={false}
        rows={28}
        placeholder={`<section class="py-16 px-4">\n  <h1>Your content</h1>\n</section>\n\n${CREDENTIALS_TOKEN}`}
        className="w-full p-3 border border-slate-200 rounded-xl text-[12px] leading-relaxed font-mono outline-none focus:border-blue bg-white"
      />

      <ul className="text-[11px] text-slate-500 leading-relaxed list-disc pl-5 space-y-1">
        <li>
          Put <code className="font-mono bg-slate-100 px-1 rounded">{CREDENTIALS_TOKEN}</code> where the
          “Registrations &amp; Credentials” section should appear (edited in the same tab-set). If you leave it out,
          that section is added at the end.
          {enabled && html.trim() && !hasToken && (
            <span className="text-amber-600 font-bold"> The token is missing — the section will be appended at the bottom.</span>
          )}
        </li>
        <li>
          Tailwind classes only work if they are already used somewhere in the site (they are compiled at build time).
          For anything else use inline <code className="font-mono bg-slate-100 px-1 rounded">style=""</code>.
        </li>
        <li>
          <code className="font-mono bg-slate-100 px-1 rounded">&lt;script&gt;</code> tags do not run. Use plain
          HTML/CSS; internal links should be <code className="font-mono bg-slate-100 px-1 rounded">/path</code> form.
        </li>
        <li>Changes go live after Save (the page cache is refreshed automatically).</li>
      </ul>
    </div>
  );
}
