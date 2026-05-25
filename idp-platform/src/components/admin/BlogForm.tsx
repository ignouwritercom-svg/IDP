"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "./RichTextEditor";
import { ArrowLeft, Loader2, Save, Upload, Image as ImageIcon } from "lucide-react";
import Link from "next/link";

interface BlogFormProps {
  initialData?: any;
}

export function BlogForm({ initialData }: BlogFormProps) {
  const router = useRouter();
  const isEdit = !!initialData;

  const [title, setTitle] = useState(initialData?.title || "");
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || "");
  const [content, setContent] = useState(initialData?.content || "");
  const [featuredImageUrl, setFeaturedImageUrl] = useState(initialData?.featuredImageUrl || "");
  const [category, setCategory] = useState(initialData?.category || "Driving Guides");
  const [tags, setTags] = useState(initialData?.tags || "");
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || "");
  const [seoDescription, setSeoDescription] = useState(initialData?.seoDescription || "");
  const [status, setStatus] = useState(initialData?.status || "DRAFT");

  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const key = `uploads/blog-${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
      const presignResponse = await fetch("/api/upload/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, mimeType: file.type }),
      });

      if (!presignResponse.ok) throw new Error("Failed to get presigned URL");
      const { uploadUrl, cloudFrontUrl } = await presignResponse.json();

      const uploadResult = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!uploadResult.ok) throw new Error("Upload to S3 failed");
      setFeaturedImageUrl(cloudFrontUrl);
    } catch (err: any) {
      alert(`Image upload failed: ${err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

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
        excerpt,
        content,
        featuredImageUrl,
        category,
        tags,
        seoTitle: seoTitle || title.slice(0, 60),
        seoDescription: seoDescription || excerpt.slice(0, 160),
        status,
      };

      const response = await fetch("/api/admin/blogs", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Failed to save post");
      alert("Blog post saved successfully!");
      router.push("/admin/blogs");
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
            href="/admin/blogs"
            className="p-2 border border-border-custom bg-white hover:bg-bg-custom rounded-xl transition-all"
          >
            <ArrowLeft className="w-4.5 h-4.5 text-navy" />
          </Link>
          <div>
            <h1 className="font-sora font-black text-navy text-xl">
              {isEdit ? "Edit Post" : "Create New Post"}
            </h1>
            <p className="text-muted text-[10px]">Author article logs, featured highlights and indexing settings.</p>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="btn-primary py-2.5 px-6 font-black flex items-center gap-1.5 shadow-md shadow-blue/10"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isEdit ? "Save Updates" : "Publish Post"}
        </button>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Side: Rich text & excerpts */}
        <div className="md:col-span-2 space-y-6">
          <div className="space-y-2">
            <label className="text-muted">Post Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="How to Get an International Driving Permit in 2026..."
              className="w-full border border-border-custom bg-white rounded-xl px-4 py-3 outline-none focus:border-blue text-sm font-black"
            />
          </div>

          <div className="space-y-2">
            <label className="text-muted">Excerpt (Summary)</label>
            <textarea
              rows={3}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="A brief summary of your post for catalog grids (max 160 characters)..."
              maxLength={160}
              className="w-full border border-border-custom bg-white rounded-xl p-3 outline-none focus:border-blue resize-none font-bold"
            />
          </div>

          <div className="space-y-2">
            <label className="text-muted">Content Body</label>
            <RichTextEditor content={content} onChange={(val) => setContent(val)} />
          </div>
        </div>

        {/* Right Side: Options, Featured Image, SEO */}
        <div className="space-y-6">
          {/* Status & Options */}
          <div className="bg-white border border-border-custom rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-xs uppercase tracking-wider border-b border-border-custom pb-2">
              Publish Options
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

            <div className="space-y-2">
              <label className="text-muted">Category</label>
              <input
                type="text"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Driving Guides"
                className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold"
              />
            </div>

            <div className="space-y-2">
              <label className="text-muted">Tags (Comma-separated)</label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="permit, road-trip, rental"
                className="w-full border border-border-custom bg-bg-custom rounded-xl px-3 py-2.5 outline-none focus:border-blue font-bold"
              />
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white border border-border-custom rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-xs uppercase tracking-wider border-b border-border-custom pb-2">
              Featured Image
            </h3>
            {featuredImageUrl ? (
              <div className="relative aspect-video rounded-2xl overflow-hidden border border-border-custom bg-bg-custom">
                <img src={featuredImageUrl} alt="Featured" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFeaturedImageUrl("")}
                  className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 text-white font-black px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider transition-all"
                >
                  Remove
                </button>
              </div>
            ) : (
              <label className="border-2 border-dashed border-border-custom hover:border-blue bg-bg-custom/40 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all">
                {isUploading ? (
                  <Loader2 className="w-8 h-8 text-blue animate-spin mb-2" />
                ) : (
                  <Upload className="w-8 h-8 text-muted mb-2" />
                )}
                <span className="font-bold text-navy">Click to upload featured image</span>
                <span className="text-[10px] text-muted mt-1">PNG, JPG or WEBP (Max 10MB)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* SEO Options */}
          <div className="bg-white border border-border-custom rounded-3xl p-5 shadow-sm space-y-4">
            <h3 className="font-sora font-black text-navy text-xs uppercase tracking-wider border-b border-border-custom pb-2">
              Search Indexing (SEO)
            </h3>

            <div className="space-y-2">
              <label className="text-muted">SEO Title (Max 60 chars)</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                maxLength={60}
                placeholder="How to Get an IDP..."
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
                placeholder="Apply online for your permit in minutes..."
                className="w-full border border-border-custom bg-bg-custom rounded-xl p-3 outline-none focus:border-blue font-bold resize-none"
              />
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
