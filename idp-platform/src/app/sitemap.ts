import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://drivinginternationalassociation.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${APP_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/legal-idp-facilitation-india`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/pricing`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${APP_URL}/countries`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${APP_URL}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${APP_URL}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${APP_URL}/apply`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${APP_URL}/apply-now`, lastModified: now, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${APP_URL}/apply-now.php`, lastModified: now, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${APP_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${APP_URL}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${APP_URL}/refunds`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Country pages
  let countryPages: MetadataRoute.Sitemap = [];
  try {
    const countries = await prisma.country.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    countryPages = countries.map((c) => ({
      url: `${APP_URL}/countries/${c.slug}`,
      lastModified: c.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    }));
  } catch { /* DB not available during build, skip */ }

  // Blog posts (published only)
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const blogs = await prisma.blog.findMany({
      where: { status: 'PUBLISHED', publishedAt: { not: null } },
      select: { slug: true, updatedAt: true },
    });
    blogPages = blogs.map((b) => ({
      url: `${APP_URL}/blog/${b.slug}`,
      lastModified: b.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    }));
  } catch { /* DB not available during build, skip */ }

  // CMS Pages (active/published only)
  let cmsPages: MetadataRoute.Sitemap = [];
  try {
    const pages = await prisma.page.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    // Exclude slugs that already have hardcoded routes above
    const staticSlugs = new Set(['terms', 'privacy', 'refunds', 'about', 'contact', 'faq', 'pricing']);
    cmsPages = pages
      .filter((p) => !staticSlugs.has(p.slug))
      .map((p) => ({
        url: `${APP_URL}/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.5,
      }));
  } catch { /* DB not available during build, skip */ }

  // Destination / IDP pages
  let destinationPages: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/idp`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.85 },
  ];
  try {
    const destinations = await prisma.destinationPage.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true, pageType: true },
    });
    destinationPages = [
      ...destinationPages,
      ...destinations.map((d) => ({
        url: `${APP_URL}/idp/${d.slug}`,
        lastModified: d.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: d.pageType === 'HUB' ? 0.9 : 0.8,
      })),
    ];
  } catch { /* DB not available during build, skip */ }

  return [
    ...staticPages,
    ...countryPages,
    ...blogPages,
    ...cmsPages,
    ...destinationPages,
  ];
}
