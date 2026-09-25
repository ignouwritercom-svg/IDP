import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

// ISR: sitemap regenerates at most once every 5 minutes instead of hitting the DB
// (6 Prisma queries) on every single crawler request. The admin Sitemap Manager
// also calls revalidatePath("/sitemap.xml") on save to push edits out sooner than
// that - but on-demand revalidation of Next.js's special metadata route files
// (sitemap.ts/robots.ts) isn't always reliable across Next/Vercel versions, so
// this window is the guaranteed worst case, not the expected case.
//
// This was 3600 (1hr), then dropped to 60 (1min) to make admin edits show up
// faster. That backfired: this app has no connection pooler in front of RDS
// and each Prisma client is capped to a single DB connection (see
// src/lib/prisma.ts), so regenerating every 60s under real traffic caused this
// route's queries to lose the race for that one connection often enough that
// whole sections (most visibly every /idp/* destination page) would silently
// vanish from the live sitemap for that cycle - see withRetry() below, which
// is the other half of this fix. 5 minutes is a middle ground: still ~12x
// more responsive than the original 1hr, without regenerating so often that
// it meaningfully adds to the connection contention.
export const revalidate = 300;

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://drivinginternationalassociation.com';

/**
 * This app connects straight to RDS with no pooler (no RDS Proxy / PgBouncer)
 * in front of it, and each PrismaClient instance is capped to a single
 * connection to keep the total connection count across serverless instances
 * under control (see src/lib/prisma.ts). That makes any individual query here
 * vulnerable to a short pool-timeout under concurrent traffic. Previously
 * that was swallowed silently (empty catch => that whole content section
 * just disappeared from the sitemap with no trace in the logs). This retries
 * once before giving up, and always logs the final failure so a real outage
 * shows up in Vercel logs instead of just quietly shrinking the sitemap.
 */
async function withRetry<T>(fn: () => Promise<T>, label: string, retries = 2): Promise<T | null> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      if (attempt === retries) {
        console.error(`sitemap.ts: ${label} failed after ${retries} attempt(s):`, err);
        return null;
      }
      await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
    }
  }
  return null;
}

const SITEMAP_SETTING_KEYS = [
  'sitemap_use_raw_override',
  'sitemap_raw_xml_override',
  'sitemap_custom_entries',
  'sitemap_excluded_urls',
  'sitemap_include_countries',
  'sitemap_include_blogs',
  'sitemap_include_pages',
  'sitemap_include_destinations',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // One round-trip for every sitemap-related admin setting (this used to be two
  // separate queries - one to check the raw-override flag, one for everything
  // else - which was an extra, avoidable connection acquisition on a client
  // that only has one to give out).
  const settingsRows = await withRetry(
    () => prisma.setting.findMany({ where: { key: { in: SITEMAP_SETTING_KEYS } } }),
    'setting.findMany (sitemap config)'
  );

  const settingsMap: Record<string, string> = {};
  (settingsRows || []).forEach((s) => {
    settingsMap[s.key] = s.value;
  });

  // Raw XML override short-circuit
  if (settingsMap['sitemap_use_raw_override'] === 'true' && settingsMap['sitemap_raw_xml_override']) {
    try {
      const rawXml = settingsMap['sitemap_raw_xml_override'];
      const parsedEntries: MetadataRoute.Sitemap = [];
      const urlRegex = /<url>([\s\S]*?)<\/url>/gi;
      let match;
      while ((match = urlRegex.exec(rawXml)) !== null) {
        const block = match[1];
        const locMatch = block.match(/<loc>(.*?)<\/loc>/i);
        const lastmodMatch = block.match(/<lastmod>(.*?)<\/lastmod>/i);
        const changefreqMatch = block.match(/<changefreq>(.*?)<\/changefreq>/i);
        const priorityMatch = block.match(/<priority>(.*?)<\/priority>/i);

        if (locMatch && locMatch[1]) {
          let parsedDate = now;
          if (lastmodMatch && lastmodMatch[1]) {
            const candidate = new Date(lastmodMatch[1].trim());
            if (!isNaN(candidate.getTime())) {
              parsedDate = candidate;
            }
          }
          parsedEntries.push({
            url: locMatch[1].trim(),
            lastModified: parsedDate,
            changeFrequency: (changefreqMatch?.[1]?.trim() as any) || 'monthly',
            priority: priorityMatch && priorityMatch[1] ? parseFloat(priorityMatch[1].trim()) : 0.7,
          });
        }
      }
      if (parsedEntries.length > 0) {
        return parsedEntries;
      }
    } catch (err) {
      console.warn('Error parsing raw sitemap override, falling back to dynamic generation:', err);
    }
  }

  // Load Admin Sitemap Settings
  let customEntries: Array<{
    url: string;
    lastModified?: string | Date;
    changeFrequency?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
    priority?: number;
    enabled?: boolean;
  }> = [];

  if (settingsMap['sitemap_custom_entries']) {
    try {
      customEntries = JSON.parse(settingsMap['sitemap_custom_entries']);
    } catch {
      customEntries = [];
    }
  }

  let excludedUrls: string[] = [];
  if (settingsMap['sitemap_excluded_urls']) {
    try {
      excludedUrls = JSON.parse(settingsMap['sitemap_excluded_urls']);
    } catch {
      excludedUrls = [];
    }
  }

  const includeCountries = settingsMap['sitemap_include_countries'] !== 'false';
  const includeBlogs = settingsMap['sitemap_include_blogs'] !== 'false';
  const includePages = settingsMap['sitemap_include_pages'] !== 'false';
  const includeDestinations = settingsMap['sitemap_include_destinations'] !== 'false';

  const excludedSet = new Set<string>();
  excludedUrls.forEach((u) => {
    const clean = u.trim().toLowerCase().replace(/\/$/, '');
    if (!clean) return;
    excludedSet.add(clean);
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      const pathWithSlash = clean.startsWith('/') ? clean : `/${clean}`;
      excludedSet.add(pathWithSlash);
      const fullUrl = `${APP_URL}${pathWithSlash}`.toLowerCase().replace(/\/$/, '');
      excludedSet.add(fullUrl);
    } else {
      try {
        const parsed = new URL(clean);
        excludedSet.add(parsed.pathname.toLowerCase().replace(/\/$/, '') || '/');
      } catch {}
    }
  });

  // Core Static pages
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
  if (includeCountries) {
    const countries = await withRetry(
      () => prisma.country.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      'country.findMany'
    );
    if (countries) {
      countryPages = countries.map((c) => ({
        url: `${APP_URL}/countries/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      }));
    }
  }

  // Blog posts (published only)
  let blogPages: MetadataRoute.Sitemap = [];
  if (includeBlogs) {
    const blogs = await withRetry(
      () =>
        prisma.blog.findMany({
          where: { status: 'PUBLISHED', publishedAt: { not: null } },
          select: { slug: true, updatedAt: true },
        }),
      'blog.findMany'
    );
    if (blogs) {
      blogPages = blogs.map((b) => ({
        url: `${APP_URL}/blog/${b.slug}`,
        lastModified: b.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
    }
  }

  // CMS Pages (active/published only)
  let cmsPages: MetadataRoute.Sitemap = [];
  if (includePages) {
    const pages = await withRetry(
      () => prisma.page.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      'page.findMany'
    );
    if (pages) {
      const staticSlugs = new Set(['terms', 'privacy', 'refunds', 'about', 'contact', 'faq', 'pricing']);
      cmsPages = pages
        .filter((p) => !staticSlugs.has(p.slug))
        .map((p) => ({
          url: `${APP_URL}/${p.slug}`,
          lastModified: p.updatedAt,
          changeFrequency: 'monthly' as const,
          priority: 0.5,
        }));
    }
  }

  // Destination / IDP pages
  let destinationPages: MetadataRoute.Sitemap = [];
  if (includeDestinations) {
    destinationPages = [
      { url: `${APP_URL}/idp`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    ];
    const destinations = await withRetry(
      () =>
        prisma.destinationPage.findMany({
          where: { isActive: true },
          select: { slug: true, updatedAt: true, pageType: true },
        }),
      'destinationPage.findMany'
    );
    if (destinations) {
      destinationPages = [
        ...destinationPages,
        ...destinations.map((d) => ({
          url: `${APP_URL}/idp/${d.slug}`,
          lastModified: d.updatedAt,
          changeFrequency: 'monthly' as const,
          priority: d.pageType === 'HUB' ? 0.9 : 0.8,
        })),
      ];
    }
  }

  // Parse Admin Custom Entries
  const activeCustomPages: MetadataRoute.Sitemap = customEntries
    .filter((entry) => entry.enabled !== false && entry.url)
    .map((entry) => {
      let fullUrl = entry.url.trim();
      if (!fullUrl.startsWith('http://') && !fullUrl.startsWith('https://')) {
        fullUrl = `${APP_URL}${fullUrl.startsWith('/') ? '' : '/'}${fullUrl}`;
      }
      return {
        url: fullUrl,
        lastModified: entry.lastModified ? new Date(entry.lastModified) : now,
        changeFrequency: entry.changeFrequency || 'monthly',
        priority: typeof entry.priority === 'number' ? entry.priority : 0.7,
      };
    });

  const allEntries = [
    ...staticPages,
    ...countryPages,
    ...blogPages,
    ...cmsPages,
    ...destinationPages,
    ...activeCustomPages,
  ];

  // Deduplicate and filter excluded URLs
  const seenUrls = new Set<string>();
  const finalSitemap: MetadataRoute.Sitemap = [];

  for (const entry of allEntries) {
    const normalized = entry.url.trim().toLowerCase().replace(/\/$/, '');
    let pathname = '';
    try {
      pathname = new URL(entry.url).pathname.toLowerCase().replace(/\/$/, '') || '/';
    } catch {
      pathname = normalized;
    }

    if (excludedSet.has(normalized) || excludedSet.has(pathname)) continue;
    if (seenUrls.has(normalized)) continue;
    seenUrls.add(normalized);
    finalSitemap.push(entry);
  }

  return finalSitemap;
}
