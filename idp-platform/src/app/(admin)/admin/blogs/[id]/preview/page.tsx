import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/dbRetry";
import { normalizeCmsEntry } from "@/lib/cmsText";
import { renderTiptapJsonToHtml } from "@/lib/blogContent";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Blog preview",
  robots: { index: false, follow: false },
};

export default async function BlogPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireRole("ADMIN");
  const { id } = await params;
  const record = await withDbRetry(
    () => prisma.blog.findUnique({ where: { id } }),
    `blog preview ${id}`,
  );
  if (!record) notFound();
  const post = normalizeCmsEntry(record);

  return (
    <main className="mx-auto w-full max-w-4xl space-y-8">
      <div role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <strong>{post.status === "PUBLISHED" ? "Published article preview" : "Draft preview"}</strong>
        <p className="mt-1">This preview shows the saved article. Save edits before refreshing it.</p>
      </div>
      <div className="flex flex-wrap gap-5 text-sm font-bold text-blue">
        <Link href={`/admin/blogs/${post.id}/edit`}>Back to editor</Link>
        {post.status === "PUBLISHED" && <Link href={`/blog/${post.slug}`}>View public article</Link>}
      </div>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 md:p-10">
        <header className="mb-8 space-y-4">
          {post.category && <p className="text-xs font-bold uppercase text-blue">{post.category}</p>}
          <h1 className="font-sora text-3xl font-black leading-tight text-navy md:text-5xl">{post.title}</h1>
          {post.excerpt && <p className="text-lg leading-relaxed text-muted">{post.excerpt}</p>}
        </header>
        {post.featuredImageUrl && <Image src={post.featuredImageUrl} alt={post.title} width={1280} height={720} className="mb-8 h-auto w-full rounded-xl" />}
        <div className="prose-container mx-auto">
          <div className="rich-text-content leading-relaxed text-text-custom" dangerouslySetInnerHTML={{ __html: renderTiptapJsonToHtml(post.content) }} />
        </div>
      </article>
    </main>
  );
}
