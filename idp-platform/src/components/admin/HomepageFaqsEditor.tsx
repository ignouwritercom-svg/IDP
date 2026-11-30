"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { HOME_FAQS_KEY, validateHomeFaqs, type HomeFaq } from "@/lib/homeFaqs";

export function HomepageFaqsEditor({
  initialFaqs,
}: {
  initialFaqs: HomeFaq[];
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialFaqs);
  const [saved, setSaved] = useState(JSON.stringify(initialFaqs));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const dirty = JSON.stringify(items) !== saved;
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;

  useEffect(() => {
    if (!dirtyRef.current) {
      setItems(initialFaqs);
      setSaved(JSON.stringify(initialFaqs));
    }
  }, [initialFaqs]);

  function change(id: string, field: "question" | "answer", value: string) {
    setItems((rows) =>
      rows.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setMessage("");
  }

  function move(index: number, offset: number) {
    const next = [...items];
    [next[index], next[index + offset]] = [next[index + offset], next[index]];
    setItems(next);
    setMessage("");
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const cleaned = validateHomeFaqs(items);
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify([
          { key: HOME_FAQS_KEY, value: JSON.stringify(cleaned) },
        ]),
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Could not save homepage FAQs.");
      setItems(cleaned);
      setSaved(JSON.stringify(cleaned));
      setMessage("Homepage FAQs saved.");
      router.refresh();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Could not save homepage FAQs.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-4xl space-y-5 text-navy">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-black">Homepage FAQs</h1>
          <p className="mt-2 text-sm text-muted">
            Edit, add or reorder the questions shown on your homepage. Save to
            publish your changes.
          </p>
        </div>
        <button
          type="button"
          disabled={saving || items.length >= 100}
          className="btn-primary flex items-center gap-2 px-4 py-2.5 text-sm disabled:opacity-50"
          onClick={() => {
            setItems((rows) => [
              ...rows,
              { id: crypto.randomUUID(), question: "", answer: "" },
            ]);
            setMessage("");
          }}
        >
          <Plus size={17} />
          Add homepage FAQ
        </button>
      </div>
      {items.length === 0 && (
        <p className="rounded-2xl border border-dashed border-slate-300 p-6 text-sm">
          No homepage FAQs. Add a question to show this section again.
        </p>
      )}
      {items.map((item, index) => (
        <fieldset
          key={item.id}
          aria-labelledby={`home-faq-heading-${item.id}`}
          disabled={saving}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id={`home-faq-heading-${item.id}`} className="text-sm font-bold">FAQ {index + 1}</h2>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label={`Move FAQ ${index + 1} up`}
                disabled={index === 0}
                onClick={() => move(index, -1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                aria-label={`Move FAQ ${index + 1} down`}
                disabled={index === items.length - 1}
                onClick={() => move(index, 1)}
                className="rounded-lg border p-2 disabled:opacity-30"
              >
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                aria-label={`Delete FAQ ${index + 1}`}
                onClick={() =>
                  setItems((rows) => rows.filter((row) => row.id !== item.id))
                }
                className="rounded-lg border p-2 text-red-600"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
          <label
            className="block text-sm font-bold"
            htmlFor={`${item.id}-question`}
          >
            Question {index + 1}
          </label>
          <input
            id={`${item.id}-question`}
            required
            maxLength={500}
            value={item.question}
            onChange={(event) =>
              change(item.id, "question", event.target.value)
            }
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
          />
          <label
            className="block text-sm font-bold"
            htmlFor={`${item.id}-answer`}
          >
            Answer {index + 1}
          </label>
          <textarea
            id={`${item.id}-answer`}
            required
            maxLength={10000}
            rows={4}
            value={item.answer}
            onChange={(event) => change(item.id, "answer", event.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm leading-relaxed"
          />
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={!dirty || saving}
          className="btn-primary flex items-center gap-2 px-5 py-3 text-sm disabled:opacity-50"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}{" "}
          {saving ? "Saving…" : "Save homepage FAQs"}
        </button>
        {dirty && (
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              setItems(JSON.parse(saved));
              setError("");
              setMessage("");
            }}
            className="text-sm font-bold underline"
          >
            Reset unsaved changes
          </button>
        )}
        <p role="status" className="text-sm text-green-700">
          {message || (dirty ? "Unsaved changes" : "")}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}
