import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://drivinginternationalassociation.com';

/**
 * This app connects straight to RDS with no pooler (no RDS Proxy / PgBouncer)
 * in front of it, and each PrismaClient instance is capped to a single
 * connection to keep the total connection count across serverless instances
 * under control (see src/lib/prisma.ts). That makes any individual query here
 * vulnerable to a short pool-timeout under concurrent traffic. This retries
 * once before giving up, and always reports the final failure (both to the
 * server console and to the caller via SitemapSection.error) instead of
 * silently dropping that whole content section.
 */
async function withRetry<T>(fn: () => Promise<T>, label: string, retries = 2): Promise<{ data: T | null; error: string | null }> {
  let lastErr: unknown = null;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const data = await fn();
      return { data, error: null };
    } catch (err) {
      lastErr = err;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
      }
    }
  }
  const message = lastErr instanceof Error ? lastErr.message : String(lastErr);
  console.error(`sitemap: ${label} failed after ${retries} attempt(s):`, lastErr);
  return { data: null, error: message };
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

export interface SitemapSection {
  entries: MetadataRoute.Sitemap;
  count: number;
  enabled: boolean;
  error: string | null;
}

export interface SitemapDraftSettings {
  customEntries?: any[];
  excludedUrls?: string[];
  includeCountries?: boolean;
  includeBlogs?: boolean;
  includePages?: boolean;
  includeDestinations?: boolean;
}

export interface BuildSitemapOptions {
  /** Use these (unsaved) admin settings instead of the saved ones - for live preview while editing. */
  draft?: SitemapDraftSettings;
  /** Skip the saved raw-XML override and show what dynamic generation produces. */
  ignoreRawOverride?: boolean;
}

export interface SitemapBuildResult {
  entries: MetadataRoute.Sitemap;
  /** True when this result came from the saved raw-XML override instead of dynamic generation. */
  usedRawOverride: boolean;
  /** True when a raw-XML override is saved + enabled on the server (what the live site serves), regardless of ignoreRawOverride. */
  savedRawOverrideActive: boolean;
  /** Set when the settings query itself failed, so admin settings may not have been applied. */
  settingsError: string | null;
  sections: {
    static: SitemapSection;
    countries: SitemapSection;
    blogs: SitemapSection;
    pages: SitemapSection;
    destinations: SitemapSection;
    custom: SitemapSection;
  };
}

function emptySection(enabled: boolean): SitemapSection {
  return { entries: [], count: 0, enabled, error: null };
}

/**
 * Builds the full sitemap entry list from admin settings + live content, with
 * per-section diagnostics (count + any query error) attached. Shared by the
 * public, cached /sitemap.xml route and the admin-only, always-fresh preview
 * endpoint - so what the admin previews after Save is guaranteed to be built
 * from the exact same logic the public sitemap uses, just without the ISR
 * cache sitting in between.
 */
export async function buildSitemap(options: BuildSitemapOptions = {}): Promise<SitemapBuildResult> {
  const now = new Date();

  const settingsResult = await withRetry(
    () => prisma.setting.findMany({ where: { key: { in: SITEMAP_SETTING_KEYS } } }),
    'setting.findMany (sitemap config)'
  );

  const settingsMap: Record<string, string> = {};
  (settingsResult.data || []).forEach((s) => {
    settingsMap[s.key] = s.value;
  });

  const settingsError = settingsResult.error;
  const draft = options.draft;

  // A raw override is only "live" if it is enabled AND actually contains at least one <url><loc>.
  const savedRawOverrideActive =
    settingsMap['sitemap_use_raw_override'] === 'true' &&
    /<url>[\s\S]*?<loc>/i.test(settingsMap['sitemap_raw_xml_override'] || '');

  // Raw XML override short-circuit (skipped for dynamic previews)
  if (!options.ignoreRawOverride && savedRawOverrideActive) {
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
        return {
          entries: parsedEntries,
          usedRawOverride: true,
          savedRawOverrideActive: true,
          settingsError,
          sections: {
            static: emptySection(false),
            countries: emptySection(false),
            blogs: emptySection(false),
            pages: emptySection(false),
            destinations: emptySection(false),
            custom: { entries: parsedEntries, count: parsedEntries.length, enabled: true, error: null },
          },
        };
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

  if (draft?.customEntries) customEntries = draft.customEntries as typeof customEntries;
  if (draft?.excludedUrls) excludedUrls = draft.excludedUrls;

  const includeCountries = draft?.includeCountries ?? settingsMap['sitemap_include_countries'] !== 'false';
  const includeBlogs = draft?.includeBlogs ?? settingsMap['sitemap_include_blogs'] !== 'false';
  const includePages = draft?.includePages ?? settingsMap['sitemap_include_pages'] !== 'false';
  const includeDestinations = draft?.includeDestinations ?? settingsMap['sitemap_include_destinations'] !== 'false';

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
  const staticEntries: MetadataRoute.Sitemap = [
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
  const staticSection: SitemapSection = { entries: staticEntries, count: staticEntries.length, enabled: true, error: null };

  // Country pages
  const countriesSection: SitemapSection = emptySection(includeCountries);
  if (includeCountries) {
    const result = await withRetry(
      () => prisma.country.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      'country.findMany'
    );
    countriesSection.error = result.error;
    if (result.data) {
      countriesSection.entries = result.data.map((c) => ({
        url: `${APP_URL}/countries/${c.slug}`,
        lastModified: c.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.8,
      }));
      countriesSection.count = countriesSection.entries.length;
    }
  }

  // Blog posts (published only)
  const blogsSection: SitemapSection = emptySection(includeBlogs);
  if (includeBlogs) {
    const result = await withRetry(
      () =>
        prisma.blog.findMany({
          where: { status: 'PUBLISHED' }, // same rule the public /blog pages use
          select: { slug: true, updatedAt: true },
        }),
      'blog.findMany'
    );
    blogsSection.error = result.error;
    if (result.data) {
      blogsSection.entries = result.data.map((b) => ({
        url: `${APP_URL}/blog/${b.slug}`,
        lastModified: b.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
      blogsSection.count = blogsSection.entries.length;
    }
  }

  // CMS Pages (active/published only)
  const pagesSection: SitemapSection = emptySection(includePages);
  if (includePages) {
    const result = await withRetry(
      () => prisma.page.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
      'page.findMany'
    );
    pagesSection.error = result.error;
    if (result.data) {
      const staticSlugs = new Set(['terms', 'privacy', 'refunds', 'about', 'contact', 'faq', 'pricing']);
      pagesSection.entries = result.data
        .filter((p) => !staticSlugs.has(p.slug))
        .map((p) => ({
          url: `${APP_URL}/${p.slug}`,
          lastModified: p.updatedAt,
          changeFrequency: 'monthly' as const,
          priority: 0.5,
        }));
      pagesSection.count = pagesSection.entries.length;
    }
  }

  // Destination / IDP pages
  const destinationsSection: SitemapSection = emptySection(includeDestinations);
  if (includeDestinations) {
    const hubEntry: MetadataRoute.Sitemap[number] = {
      url: `${APP_URL}/idp`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    };
    const result = await withRetry(
      () =>
        prisma.destinationPage.findMany({
          where: { isActive: true },
          select: { slug: true, updatedAt: true, pageType: true },
        }),
      'destinationPage.findMany'
    );
    destinationsSection.error = result.error;
    destinationsSection.entries = [
      hubEntry,
      ...(result.data || []).map((d) => ({
        url: `${APP_URL}/idp/${d.slug}`,
        lastModified: d.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: d.pageType === 'HUB' ? 0.9 : 0.8,
      })),
    ];
    destinationsSection.count = destinationsSection.entries.length;
  }

  // Parse Admin Custom Entries
  const activeCustomEntries: MetadataRoute.Sitemap = customEntries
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
  const customSection: SitemapSection = {
    entries: activeCustomEntries,
    count: activeCustomEntries.length,
    enabled: true,
    error: null,
  };

  const allEntries = [
    ...staticSection.entries,
    ...countriesSection.entries,
    ...blogsSection.entries,
    ...pagesSection.entries,
    ...destinationsSection.entries,
    ...customSection.entries,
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

  return {
    entries: finalSitemap,
    usedRawOverride: false,
    savedRawOverrideActive,
    settingsError,
    sections: {
      static: staticSection,
      countries: countriesSection,
      blogs: blogsSection,
      pages: pagesSection,
      destinations: destinationsSection,
      custom: customSection,
    },
  };
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoString(date: Date | string | undefined): string {
  if (!date) return new Date().toISOString();
  const d = date instanceof Date ? date : new Date(date);
  return isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

/** Serialises sitemap entries to sitemap.xml text. Shared by the public route and the admin preview. */
export function sitemapEntriesToXml(entries: MetadataRoute.Sitemap): string {
  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries
      .map(
        (e) =>
          `<url>\n` +
          `<loc>${escapeXml(e.url)}</loc>\n` +
          `<lastmod>${toIsoString(e.lastModified as any)}</lastmod>\n` +
          `<changefreq>${e.changeFrequency || 'monthly'}</changefreq>\n` +
          `<priority>${e.priority ?? 0.7}</priority>\n` +
          `</url>`
      )
      .join('\n') +
    `\n</urlset>\n`
  );
}
