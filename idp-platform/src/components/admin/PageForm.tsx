"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "./RichTextEditor";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import Link from "next/link";

interface PageFormProps {
  initialData?: any;
}

export function PageForm({ initialData }: PageFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;

  const [title, setTitle] = useState(initialData?.title || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || "");
  const [status, setStatus] = useState(initialData?.status || "DRAFT");

  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("Title and content are required!");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        id: initialData?.id,
        title,
        content,
        seoTitle: seoTitle || title.slice(0, 60),
        seoDescription: seoDescription || content.slice(0, 160),
        status,
      };

      const response = await fetch("/api/admin/pages", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to save page");
      alert("Page saved successfully!");
      router.push("/admin/pages");
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-4xl text-xs font-bold text-navy">
      <div className="flex items-center justify-between border-b border-border-custom pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/pages"
            className="p-2 border border-border-custom bg-white hover:bg-bg-custom rounded-xl transition-all"
          >
            <ArrowLeft className="w-4.5 h-4.5 text-navy" />
          </Link>
          <div>
            <h1 className="font-sora font-black text-navy text-xl">
              {isEdit ? "Edit CMS Page" : "Create CMS Page"}
            </h1>
            <p className="text-muted text-[10px]">Create standalone terms, information resources and regulatory document catalogs.</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="btn-primary py-2.5 px-6 font-black flex items-center gap-1.5 shadow-md shadow-blue/10"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isEdit ? "Save Updates" : "Publish Page"}
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Side: Rich text & content */}
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-2">
            <label className="text-muted">Page Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Terms and Conditions..."
              className="w-full border border-border-custom bg-white rounded-xl px-4 py-3 outline-none focus:border-blue text-sm font-black"
            />
          </div>

          <div className="space-y-2">
            <label className="text-muted">Page Body Content</label>
            <RichTextEditor content={content} onChange={(val) => setContent(val)} />
          </div>
        </div>

        {/* Right Side: Options & SEO */}
        <div className="space-y-6">
          {/* Status & Options */}
          <div className="bg-white border border-border-custom rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-xs uppercase tracking-wider border-b border-border-custom pb-2">
              Configuration
            </h3>
            
            <div className="space-y-2">
              <label className="text-muted">Publish Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold"
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
              </select>
            </div>
          </div>

          {/* SEO Options */}
          <div className="bg-white border border-border-custom rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-xs uppercase tracking-wider border-b border-border-custom pb-2">
              SEO Parameters
            </h3>

            <div className="space-y-2">
              <label className="text-muted">SEO Title (Max 60 chars)</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={60}
                placeholder="Terms and Conditions | Driving International..."
                className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="text-muted">SEO Description (Max 160 chars)</label>
              <textarea
                rows={3}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                maxLength={160}
                placeholder="Review the standard terms and guidelines..."
                className="w-full border border-border-custom bg-bg-custom rounded-xl p-3 outline-none focus:border-blue font-bold resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
