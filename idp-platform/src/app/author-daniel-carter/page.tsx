import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Award, BookOpen, Calendar, ChevronRight, Mail, MapPin, ShieldCheck, User } from "lucide-react";
import { format } from "date-fns";
import type { Metadata } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const metadata: Metadata = {
  title: "Daniel Carter - International Driving & Travel Documentation Specialist",
  description: "Daniel Carter is an expert with 8+ years of experience researching international driving documentation, IDP requirements, and country-specific road regulations.",
  alternates: {
    canonical: `${APP_URL}/author-daniel-carter`
  },
  openGraph: {
    title: "Daniel Carter - International Driving & Travel Documentation Specialist",
    description: "Read international driving permit guides and country road regulation advice authored by Daniel Carter.",
    url: `${APP_URL}/author-daniel-carter`,
    images: [{ url: `${APP_URL}/images/daniel-carter.png` }]
  }
};

export default async function AuthorProfilePage() {
  // Fetch published blog posts
  let posts: any[] = [];
  try {
    posts = await prisma.blog.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 9
    });
  } catch { /* DB offline fallback */ }

  return (
    <div className="min-h-screen flex flex-col bg-white text-navy font-sans antialiased">
      <Header />

      <main className="flex-1 pb-20">
        {/* Author Header Banner */}
        <section className="bg-slate-50 border-b border-slate-200/80 py-16 px-4">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
              {/* Headshot */}
              <div className="relative w-36 h-36 md:w-44 md:h-44 rounded-3xl overflow-hidden shrink-0 border-2 border-white shadow-lg bg-white">
                <Image
                  src="/images/daniel-carter.png"
                  alt="Daniel Carter"
                  fill
                  className="object-cover object-top"
                  priority
                  sizes="176px"
                />
              </div>

              {/* Bio Details */}
              <div className="space-y-4 text-center md:text-left flex-1">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue/10 text-blue text-xs font-bold uppercase tracking-wider">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified Documentation Specialist
                  </div>
                  <h1 className="font-sora text-3xl md:text-4xl font-black text-navy pt-1">
                    Daniel Carter
                  </h1>
                  <p className="text-sm md:text-base font-bold text-blue">
                    International Driving & Travel Documentation Specialist
                  </p>
                </div>

                <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">
                  Daniel Carter has 8+ years of experience researching international driving documentation, IDP requirements, and country-specific road regulations. He provides well-researched, practical guidance to help international travellers understand overseas driving requirements with confidence.
                </p>

                <div className="pt-2 flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-semibold text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-blue" />
                    <strong>Expertise:</strong> International Driving Permits • Road Regulations • Travel Documentation
                  </span>
                </div>

                <div className="pt-3 flex items-center justify-center md:justify-start gap-3">
                  <a
                    href="https://www.linkedin.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-blue hover:text-blue transition-all shadow-xs"
                  >
                    <svg className="w-4 h-4 fill-blue" viewBox="0 0 24 24">
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.7a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26Z" />
                    </svg>
                    <span>Connect on LinkedIn</span>
                  </a>
                  <a
                    href="https://twitter.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:border-blue hover:text-blue transition-all shadow-xs"
                  >
                    <svg className="w-4 h-4 fill-sky-500" viewBox="0 0 24 24">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                    <span>Follow on Twitter</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Articles by Author Section */}
        <section className="max-w-6xl mx-auto px-4 pt-16">
          <div className="mb-10 space-y-2 text-center md:text-left">
            <h2 className="font-sora text-2xl md:text-3xl font-black text-navy">
              Articles & Guides by Daniel Carter
            </h2>
            <p className="text-slate-500 text-sm">
              Comprehensive breakdowns of international driving laws, permit requirements, and travel road tips.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((p) => (
              <article
                key={p.id}
                className="group flex flex-col bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md hover:border-blue/30 transition-all duration-300"
              >
                <div className="relative aspect-video">
                  {p.featuredImageUrl ? (
                    <Image
                      src={p.featuredImageUrl}
                      alt={p.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-navy/10 flex items-center justify-center text-navy">
                      <BookOpen className="w-10 h-10 opacity-30" />
                    </div>
                  )}
                  {p.category && (
                    <span className="absolute top-3 left-3 bg-navy text-white text-[9px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs">
                      {p.category}
                    </span>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      <Calendar className="w-3 h-3" />
                      {format(new Date(p.publishedAt || p.createdAt), "dd MMM yyyy")}
                    </div>
                    <h3 className="font-sora font-black text-navy text-base leading-snug group-hover:text-blue transition-colors line-clamp-2">
                      <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                    </h3>
                  </div>

                  <div>
                    <Link
                      href={`/blog/${p.slug}`}
                      className="text-xs font-black text-blue hover:text-navy transition-colors inline-flex items-center gap-1"
                    >
                      Read Guide <ChevronRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
