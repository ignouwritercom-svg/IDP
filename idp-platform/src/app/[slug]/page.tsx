import { cache } from "react";
import { decodeCmsText, normalizeCmsEntry, normalizeCmsHeadingText } from "@/lib/cmsText";
import { getCountrySeoTitle } from "@/lib/countrySeoTitles";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/dbRetry";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Script from "next/script";
import Image from "next/image";
import { CustomStructuredData } from "@/components/JsonLd";
import { auth } from "@clerk/nextjs/server";
import { AlertTriangle } from "lucide-react";
import { ApplyCTACard } from "@/components/ApplyCTACard";
import { CountryDetailEnhancements } from "@/components/country-explorer/CountryExplorer";
import { getCountryProfile } from "@/components/country-explorer/profiles";

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

// Metadata and body share one database read during the same server request.
const getPageBySlug = cache((slug: string) => withDbRetry(
  () => prisma.page.findUnique({ where: { slug } }), `page ${slug}`,
));

interface Props {
  params: Promise<{ slug: string }>;
}

function getDestinationName(title: string): string {
  const match = title.match(/^([A-Za-z\s]+?)\s+(?:Complete|International|Driving|IDP|Guide|202\d|:|-|—)/i);
  if (match && match[1] && match[1].trim().length > 2) {
    return match[1].trim();
  }
  return (
    title
      .replace(/&amp;/g, "&")
      .replace(/Complete Driving & IDP Guide: Everything You Need Before You Get Behind the Wheel/gi, "")
      .replace(/International Driving Permit & Complete Driving Guide 202\d/gi, "")
      .replace(/Driving & IDP Guide 202\d: Essential Information for Necessary Travel/gi, "")
      .replace(/Guide: Everything You Need Before You Get Behind the Wheel/gi, "")
      .trim() || "Destination"
  );
}

// ─── Tiptap JSON → clean HTML ─────────────────────────────────────────────
function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderNodes(nodes: any[], inHeading = false): string {
  if (!Array.isArray(nodes)) return "";
  return nodes.map((node) => renderNode(node, inHeading)).join("");
}

function renderNode(node: any, inHeading = false): string {
  if (!node) return "";
  if (node.type === "text") {
    let text = escapeHtml(inHeading ? decodeCmsText(node.text || "") : node.text || "");
    if (Array.isArray(node.marks)) {
      for (const mark of node.marks) {
        if (mark.type === "bold") text = `<strong>${text}</strong>`;
        else if (mark.type === "italic") text = `<em>${text}</em>`;
        else if (mark.type === "underline") text = `<u>${text}</u>`;
        else if (mark.type === "strike") text = `<s>${text}</s>`;
        else if (mark.type === "code") text = `<code>${text}</code>`;
        else if (mark.type === "link") {
          const href = mark.attrs?.href || "#";
          const target = mark.attrs?.target || "_blank";
          text = `<a href="${escapeHtml(href)}" target="${escapeHtml(target)}" rel="noopener noreferrer">${text}</a>`;
        }
      }
    }
    return text;
  }

  const isHeading = node.type === "heading";
  const children = isHeading && Array.isArray(node.content)
    ? node.content.map((child: any, index: number) => index === 0 && child.type === "text"
      ? { ...child, text: normalizeCmsHeadingText(child.text || "") }
      : child)
    : node.content;
  const childHtml = renderNodes(children, inHeading || isHeading);
  switch (node.type) {
    case "paragraph": return `<p>${childHtml || "&nbsp;"}</p>`;
    case "heading": {
      const level = node.attrs?.level || 2;
      return `<h${level}>${childHtml}</h${level}>`;
    }
    case "bulletList": return `<ul>${childHtml}</ul>`;
    case "orderedList": return `<ol>${childHtml}</ol>`;
    case "listItem": return `<li>${childHtml}</li>`;
    case "blockquote": return `<blockquote>${childHtml}</blockquote>`;
    case "horizontalRule": return "<hr />";
    case "hardBreak": return "<br />";
    case "image": {
      const src = node.attrs?.src || "";
      const alt = node.attrs?.alt || "";
      return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy" class="my-6 max-w-full rounded-xl border border-border-custom shadow-md" />`;
    }
    default: return childHtml;
  }
}

function renderTiptapJsonToHtml(jsonString: string): string {
  if (!jsonString) return "";
  if (!jsonString.trim().startsWith("{")) return jsonString;
  try {
    const doc = JSON.parse(jsonString);
    if (!doc || doc.type !== "doc" || !Array.isArray(doc.content)) return jsonString;
    return renderNodes(doc.content);
  } catch {
    return jsonString;
  }
}

// ─── SEO Metadata ─────────────────────────────────────────────────────────
// NOTE: No auth() here intentionally — metadata is always public.
// Admin preview check is done in the page render only.
// Keeping auth() out of generateMetadata allows Next.js to resolve metadata
// before flushing <head>, preventing title/canonical from appearing outside <head>.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  // A DB failure must throw (never look like "page not found") so ISR does not cache a false 404/noindex.
  const storedPage = await getPageBySlug(slug);
  const page = storedPage && normalizeCmsEntry(storedPage);

  if (!page) notFound();

  // Draft pages get noindex metadata (admin can still see the page via page render)
  if (!page.isActive) {
    return {
      title: page.seoTitle || page.title,
      robots: { index: false, follow: false },
    };
  }

  const seoTitle = page.seoTitle || page.title;
  const approvedCountryTitle = getCountrySeoTitle(slug, seoTitle);
  const countryProfile = getCountryProfile(slug);
  const seoDesc = page.seoDescription || (countryProfile?.name
    ? `International Driving Permit requirements, driving documents and local driving guidance for ${countryProfile.name}.`
    : `${page.title} — Driving International Association`);
  const canonical = page.canonicalUrl || `${APP_URL}/${page.slug}`;
  const ogImg = page.ogImage || `${APP_URL}/og-home.jpg`;
  const robotsDirective = (page.robots || "index, follow").toLowerCase();
  const isNoIndex = robotsDirective.includes("noindex") || robotsDirective.includes("none");

  return {
    title: approvedCountryTitle ? { absolute: approvedCountryTitle } : seoTitle,
    description: seoDesc,
    alternates: { canonical },
    robots: {
      index: !isNoIndex,
      follow: !robotsDirective.includes("nofollow") && !robotsDirective.includes("none"),
      googleBot: { index: !isNoIndex, follow: !robotsDirective.includes("nofollow") && !robotsDirective.includes("none") },
    },
    openGraph: {
      type: "website",
      title: seoTitle,
      description: seoDesc,
      url: canonical,
      siteName: "Driving International Association",
      images: [{ url: ogImg, width: 1200, height: 630, alt: page.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: seoTitle,
      description: seoDesc,
      images: [ogImg],
    },
  };
}

// Static params for known published pages
export async function generateStaticParams() {
  try {
    const pages = await prisma.page.findMany({
      where: { isActive: true },
      select: { slug: true },
    });
    // Vercel sets VERCEL="1" (not "true") in its build environment — the old
    // check here never matched on an actual Vercel build, so only the first
    // 5 pages were ever statically pre-rendered in production. Every other
    // "complete guide" page had to be rendered on-demand at request time,
    // which is fine on its own (Next.js ISR falls back to that automatically)
    // but meant far more pages were hitting the database per request than
    // intended.
    const isCloudBuild = process.env.NETLIFY === 'true' || !!process.env.VERCEL;
    if (!isCloudBuild) {
      return pages.slice(0, 5).map((p) => ({ slug: p.slug }));
    }
    return pages.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

export const revalidate = 60;
// NOTE: Removed force-dynamic — it conflicts with generateStaticParams/revalidate
// and caused metadata to be flushed via RSC stream (after </head>) instead of
// being included in the initial <head>, which Screaming Frog reports as tags
// outside <head>. ISR with revalidate=60 handles freshness correctly.

// ─── Page Renderer ─────────────────────────────────────────────────────────
export default async function CmsPage({ params }: Props) {
  const { slug } = await params;

  // A DB failure must throw (never look like "page not found") so ISR does not cache a false 404.
  const storedPage = await getPageBySlug(slug);
  const page = storedPage && normalizeCmsEntry(storedPage);

  if (!page) notFound();

  // IMPORTANT: the Clerk auth() check below only runs for DRAFT pages now,
  // not on every request. Calling auth() (or any dynamic API that reads
  // headers/cookies) unconditionally here was forcing Next.js to render
  // this ENTIRE route dynamically on every request, for every slug -
  // bypassing generateStaticParams/ISR completely regardless of how it was
  // configured. That's what caused metadata (title/canonical/robots) to be
  // streamed in after </head> instead of being in the static <head>: Next
  // only inlines metadata into the initial HTML <head> for a page it can
  // render statically/via ISR. Published pages (the overwhelming majority,
  // and the only ones that matter for SEO) no longer touch auth() at all,
  // so they can be fully static again. Only the rare admin-preview-a-draft
  // case still needs the dynamic, per-request admin check.
  if (!page.isActive) {
    let isAdmin = false;
    if (process.env.NODE_ENV === "development") {
      isAdmin = true;
    } else {
      try {
        const { userId } = await auth();
        if (userId) {
          const dbUser = await prisma.user.findUnique({
            where: { clerkId: userId },
            select: { role: true },
          });
          isAdmin = dbUser?.role === "ADMIN";
        }
      } catch (err) {
        console.error("Clerk auth check error:", err);
      }
    }
    // 404 for unpublished pages unless the viewer is an admin previewing it
    if (!isAdmin) notFound();
  }

  const countryProfile = getCountryProfile(slug);
  // The country-page shell owns the H1; preserve other CMS pages unchanged.
  const contentHtml = renderTiptapJsonToHtml(page.content);
  const parsedHtml = countryProfile ? contentHtml.replace(/<(\/?)h1(?=[\s>])/gi, '<$1h2') : contentHtml;
  const destinationName = getDestinationName(page.title);

  let requiresPhysical = false;
  try {
    const countryRecord = await prisma.country.findFirst({
      where: { name: { equals: destinationName, mode: "insensitive" } },
      select: { requiresPhysical: true },
    });
    if (countryRecord) {
      requiresPhysical = countryRecord.requiresPhysical;
    }
  } catch { /* empty */ }

  const webPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: page.seoDescription || page.title,
    url: page.canonicalUrl || `${APP_URL}/${page.slug}`,
    publisher: {
      "@type": "Organization",
      name: "Driving International Association",
      url: APP_URL,
    },
    dateModified: page.updatedAt.toISOString(),
    inLanguage: "en-US",
  };

  return (
    <main className="flex-1 flex flex-col bg-white">
      {page.structuredData ? (
        <CustomStructuredData data={page.structuredData} />
      ) : (
        <Script
          id={`cms-page-jsonld-${page.id}`}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageJsonLd).replace(/</g, "\\u003c") }}
          strategy="beforeInteractive"
        />
      )}
      <Header />

      {/* Admin Preview Mode Warning Bar */}
      {!page.isActive && (
        <div className="bg-amber-50 border-b border-amber-200 py-3 px-4 flex items-center justify-center gap-2 text-xs font-bold text-amber-800">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>PREVIEW MODE: This is a Draft page. Public visitors will see a 404 page, but you are authorized to view it.</span>
        </div>
      )}

      {/* Hero Bar */}
      <div className="bg-gradient-to-r from-navy to-blue py-10 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h1 className="font-sora text-2xl md:text-4xl font-black text-white leading-tight">
            {page.title}
          </h1>
          <p className="text-white/60 text-xs mt-2 font-bold uppercase tracking-wider">
            Last updated: {new Date(page.updatedAt).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
      </div>

      {countryProfile && <CountryDetailEnhancements profile={countryProfile} />}

      {/* Cover Image */}
      {page.featuredImageUrl && (
        <div className="max-w-6xl mx-auto px-4 mt-10">
          <div className="relative aspect-[21/9] w-full rounded-2xl overflow-hidden shadow-md border border-border-custom bg-bg-custom">
            <Image
              src={page.featuredImageUrl}
              alt={page.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 1200px"
              className="object-cover"
            />
          </div>
        </div>
      )}

      {/* Content Layout with Main Article & Sticky Sidebar CTA */}
      <section id="country-guide-article" className="py-12 md:py-16 px-4 max-w-6xl mx-auto w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Article Content + End of Travel Guide CTA */}
          <article className="lg:col-span-7 xl:col-span-8 min-w-0">
            <div
              className="rich-text-content leading-relaxed text-text-custom"
              dangerouslySetInnerHTML={{ __html: parsedHtml }}
            />

            {/* CTA at the End of Each Travel Guide */}
            <div className="mt-12 pt-10 border-t border-slate-200">
              <ApplyCTACard
                cityName={destinationName}
                country={destinationName}
                requiresPhysical={requiresPhysical}
              />
            </div>
          </article>

          {/* RIGHT: Sticky Sidebar CTA */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 w-full">
            <ApplyCTACard
              cityName={destinationName}
              country={destinationName}
              requiresPhysical={requiresPhysical}
            />
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  );
}
