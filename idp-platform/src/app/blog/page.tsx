import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Clock, ArrowRight, BookOpen, Search, Sparkles } from "lucide-react";
import { format } from "date-fns";

// Estimate reading time dynamically
function getReadTime(content: string): string {
  const wordsPerMinute = 225;
  const noOfWords = content.split(/\s+/).length;
  const minutes = Math.ceil(noOfWords / wordsPerMinute);
  return `${minutes} min read`;
}

export const revalidate = 3600; // Cache and revalidate every hour

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const metadata = {
  title: "Official Driving Guides & Travel Blogs | Driving International Association",
  description: "Stay updated with global driving regulations, international road rules, travel tips, and permit requirements from local experts.",
  alternates: {
    canonical: `${APP_URL}/blog`,
  },
  openGraph: {
    type: "website" as const,
    title: "International Driving Permit Guides & Blogs | DIA",
    description: "Expert advice on global driving laws, car rentals abroad, highway safety, and IDP permit requirements.",
    url: `${APP_URL}/blog`,
    siteName: "Driving International Association",
    images: [{ url: `${APP_URL}/og-home.jpg`, width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: "International Driving Permit Guides & Blogs | DIA",
    description: "Expert advice on global driving laws, car rentals abroad, highway safety and IDP requirements.",
    images: [`${APP_URL}/og-home.jpg`],
  },
  robots: { index: true, follow: true },
};

export default async function BlogFeedPage() {
  // Query all published blogs
  const blogs = await prisma.blog.findMany({
    where: {
      status: "PUBLISHED",
    },
    orderBy: {
      publishedAt: "desc",
    },
  });

  const featuredPost = blogs[0];
  const remainingPosts = blogs.slice(1);

  // Dynamically extract categories
  const categories = ["All", ...Array.from(new Set(blogs.map(b => b.category).filter(Boolean)))];

  return (
    <main className="flex-1 flex flex-col bg-white">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-navy to-blue py-16 px-4 overflow-hidden text-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,215,0,0.1),transparent_40%)]" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <span className="eyebrow-pill mb-4 bg-white/10 text-gold uppercase tracking-wider text-xs font-black">
            <Sparkles className="w-3.5 h-3.5 text-gold mr-1 animate-pulse" /> Official Guide & Knowledge Hub
          </span>
          <h1 className="font-sora text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
            International Driving <em className="text-gold not-italic">Permit Guides</em>
          </h1>
          <p className="text-white/80 text-base md:text-lg max-w-xl mx-auto">
            Get expert advice on global driving laws, car rentals abroad, highway safety, and travel compliance tips.
          </p>
        </div>
      </section>

      <div className="py-16 px-4 max-w-7xl mx-auto w-full">
        {blogs.length === 0 ? (
          <div className="text-center py-20 bg-bg-custom rounded-3xl border border-dashed border-border-custom max-w-md mx-auto">
            <BookOpen className="w-16 h-16 text-muted/60 mx-auto mb-4" />
            <h2 className="font-sora font-black text-navy text-xl mb-2">No Articles Published Yet</h2>
            <p className="text-sm text-muted mb-6">Our experts are currently writing helpful driving guides. Check back shortly!</p>
            <Link href="/" className="btn-primary px-6 py-3 text-sm">Return Home</Link>
          </div>
        ) : (
          <div className="space-y-16">
            {/* Featured Post */}
            {featuredPost && (
              <section className="group relative bg-white border border-border-custom rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 grid md:grid-cols-2 gap-0">
                <div className="relative min-h-[300px] md:min-h-[450px]">
                  {featuredPost.featuredImageUrl ? (
                    <Image
                      src={featuredPost.featuredImageUrl}
                      alt={featuredPost.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      priority
                    />
                  ) : (
                    <div className="absolute inset-0 bg-navy flex items-center justify-center text-white">
                      <BookOpen className="w-20 h-20 opacity-30" />
                    </div>
                  )}
                  {featuredPost.category && (
                    <span className="absolute top-4 left-4 bg-blue text-white text-xs font-black uppercase tracking-wider px-3 py-1 rounded-lg">
                      {featuredPost.category}
                    </span>
                  )}
                </div>
                
                <div className="p-8 md:p-12 flex flex-col justify-center space-y-4">
                  <div className="flex items-center gap-4 text-xs font-bold text-muted">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(new Date(featuredPost.publishedAt || featuredPost.createdAt), "dd MMM yyyy")}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {getReadTime(featuredPost.content)}
                    </span>
                  </div>

                  <h2 className="font-sora font-black text-navy text-2xl md:text-4xl leading-tight group-hover:text-blue transition-colors">
                    <Link href={`/blog/${featuredPost.slug}`}>
                      {featuredPost.title}
                    </Link>
                  </h2>

                  <p className="text-muted text-base leading-relaxed">
                    {featuredPost.excerpt || "Discover the full roadmap to planning your perfect driving trip abroad with complete peace of mind."}
                  </p>

                  <div className="pt-4">
                    <Link
                      href={`/blog/${featuredPost.slug}`}
                      className="inline-flex items-center gap-2 text-blue font-black hover:text-navy transition-colors group-hover:translate-x-1 duration-200"
                    >
                      Read Full Article <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </section>
            )}

            {/* Grid Feed */}
            {remainingPosts.length > 0 && (
              <section className="space-y-8">
                <h3 className="font-sora font-black text-navy text-2xl border-b border-border-custom pb-4">
                  Latest Driving Resources
                </h3>
                
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                  {remainingPosts.map((post) => (
                    <article
                      key={post.id}
                      className="group flex flex-col bg-white border border-border-custom rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300"
                    >
                      <div className="relative aspect-video">
                        {post.featuredImageUrl ? (
                          <Image
                            src={post.featuredImageUrl}
                            alt={post.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="absolute inset-0 bg-navy/10 flex items-center justify-center text-navy">
                            <BookOpen className="w-12 h-12 opacity-30" />
                          </div>
                        )}
                        {post.category && (
                          <span className="absolute top-3 left-3 bg-navy text-white text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded">
                            {post.category}
                          </span>
                        )}
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 text-[10px] font-bold text-muted uppercase">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3" />
                              {format(new Date(post.publishedAt || post.createdAt), "dd MMM yyyy")}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {getReadTime(post.content)}
                            </span>
                          </div>

                          <h4 className="font-sora font-black text-navy text-lg leading-snug group-hover:text-blue transition-colors">
                            <Link href={`/blog/${post.slug}`}>
                              {post.title}
                            </Link>
                          </h4>

                          <p className="text-muted text-xs leading-relaxed line-clamp-3">
                            {post.excerpt || "Read more about driving rules and safety tips to ensure you drive lawfully in international destinations."}
                          </p>
                        </div>

                        <div className="pt-2">
                          <Link
                            href={`/blog/${post.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-black text-blue hover:text-navy transition-colors group-hover:translate-x-1 duration-200"
                          >
                            Read Article <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>

      {/* Dynamic CTA Banner */}
      <section className="bg-bg-custom border-t border-border-custom py-16 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <span className="eyebrow-pill">Ready to drive abroad?</span>
          <h2 className="section-heading mb-2">Get Your International Driving Permit Today</h2>
          <p className="text-muted text-base max-w-lg mx-auto">
            Apply online in just 5 minutes. Valid in over 150+ countries with digital copies sent in 2 hours and rapid physical express shipping.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <Link href="/apply" className="btn-primary px-8 py-4 text-base shadow-lg shadow-green-500/20 w-full sm:w-auto">
              Start Application
            </Link>
            <Link href="/pricing" className="btn-secondary px-8 py-4 text-base w-full sm:w-auto">
              View Pricing
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
