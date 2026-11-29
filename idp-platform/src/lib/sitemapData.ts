import type { MetadataRoute } from 'next';
import { prisma } from '@/lib/prisma';
import { filterSitemapEntries, type SitemapPagePolicy } from '@/lib/sitemapPolicy';
import { resolveCountryGuideRedirect } from '@/lib/countryGuideMatching';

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
  'country_redirects_map',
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

  // Read publication/SEO policy even for manual XML: overrides must not advertise
  // drafts, noindex pages, checkout screens or non-canonical aliases.
  const pagePolicyResult = await withRetry(() => prisma.page.findMany({
    select: { slug: true, title: true, category: true, updatedAt: true, isActive: true, robots: true, canonicalUrl: true },
  }), 'page.findMany (sitemap policy)');
  const blogPolicyResult = await withRetry(() => prisma.blog.findMany({
    select: { slug: true, updatedAt: true, status: true, robots: true, canonicalUrl: true },
  }), 'blog.findMany (sitemap policy)');
  const countryPolicyResult = await withRetry(() => prisma.country.findMany({
    where: { isActive: true }, select: { slug: true, name: true, updatedAt: true },
  }), 'country.findMany (sitemap policy)');
  const staticPaths = new Set(['/', '/about', '/pricing', '/country-guides', '/faq', '/blog', '/know-more', '/apply-now', '/contact', '/terms', '/privacy', '/cookie-policy', '/refunds', '/author-daniel-carter']);
  const policies = new Map<string, SitemapPagePolicy>();
  for (const page of pagePolicyResult.data || []) {
    if (!staticPaths.has(`/${page.slug}`)) policies.set(`/${page.slug}`, {
      published: page.isActive, robots: page.robots, canonicalUrl: page.canonicalUrl,
    });
  }
  for (const blog of blogPolicyResult.data || []) policies.set(`/blog/${blog.slug}`, {
    published: blog.status === 'PUBLISHED', robots: blog.robots, canonicalUrl: blog.canonicalUrl,
  });
  let redirectOverrides: Record<string, string> = {};
  try {
    const parsed = JSON.parse(settingsMap['country_redirects_map'] || '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) redirectOverrides = parsed;
  } catch { /* Preserve automatic guide matching when the saved map is malformed. */ }
  const travelGuides = (pagePolicyResult.data || []).filter(p => p.isActive && p.category === 'Travel Guides');
  const redirects = new Map<string, string>();
  for (const country of countryPolicyResult.data || []) {
    const target = resolveCountryGuideRedirect(country.slug, country.name, travelGuides, redirectOverrides);
    if (target) redirects.set(`/countries/${country.slug}`, target);
  }
  const normalizeEntries = (entries: MetadataRoute.Sitemap) => filterSitemapEntries(entries, APP_URL, policies, redirects);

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
          let parsedDate: Date | undefined;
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
        const normalizedEntries = normalizeEntries(parsedEntries);
        return {
          entries: normalizedEntries,
          usedRawOverride: true,
          savedRawOverrideActive: true,
          settingsError,
          sections: {
            static: emptySection(false),
            countries: { ...emptySection(false), error: countryPolicyResult.error },
            blogs: { ...emptySection(false), error: blogPolicyResult.error },
            pages: { ...emptySection(false), error: pagePolicyResult.error },
            custom: { entries: normalizedEntries, count: normalizedEntries.length, enabled: true, error: null },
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

  // Core Static pages. Only indexable, self-canonical, 200-OK URLs belong here
  // (no duplicates like /apply-now.php or /legal-idp-facilitation-india, and no
  // /countries since it has no index page).
  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${APP_URL}/`, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${APP_URL}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/pricing`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${APP_URL}/country-guides`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${APP_URL}/faq`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${APP_URL}/blog`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${APP_URL}/know-more`, changeFrequency: 'weekly', priority: 0.6 },
    { url: `${APP_URL}/author-daniel-carter`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${APP_URL}/apply-now`, changeFrequency: 'monthly', priority: 0.95 },
    { url: `${APP_URL}/contact`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${APP_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${APP_URL}/privacy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${APP_URL}/cookie-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${APP_URL}/refunds`, changeFrequency: 'yearly', priority: 0.3 },
  ];
  const staticSection: SitemapSection = { entries: staticEntries, count: staticEntries.length, enabled: true, error: null };

  // Country pages
  const countriesSection: SitemapSection = { ...emptySection(includeCountries), error: countryPolicyResult.error };
  if (includeCountries) {
    const result = countryPolicyResult;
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
  const blogsSection: SitemapSection = { ...emptySection(includeBlogs), error: blogPolicyResult.error };
  if (includeBlogs) {
    const result = blogPolicyResult;
    blogsSection.error = result.error;
    if (result.data) {
      blogsSection.entries = result.data.filter(b => b.status === 'PUBLISHED').map((b) => ({
        url: `${APP_URL}/blog/${b.slug}`,
        lastModified: b.updatedAt,
        changeFrequency: 'monthly' as const,
        priority: 0.6,
      }));
      blogsSection.count = blogsSection.entries.length;
    }
  }

  // CMS Pages (active/published only)
  const pagesSection: SitemapSection = { ...emptySection(includePages), error: pagePolicyResult.error };
  if (includePages) {
    const result = pagePolicyResult;
    pagesSection.error = result.error;
    if (result.data) {
      const staticSlugs = new Set(['terms', 'privacy', 'refunds', 'about', 'contact', 'faq', 'pricing']);
      pagesSection.entries = result.data
        .filter((p) => p.isActive && !staticPaths.has(`/${p.slug}`) && !staticSlugs.has(p.slug))
        .map((p) => ({
          url: `${APP_URL}/${p.slug}`,
          lastModified: p.updatedAt,
          changeFrequency: 'monthly' as const,
          priority: 0.5,
        }));
      pagesSection.count = pagesSection.entries.length;
    }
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
        lastModified: entry.lastModified ? new Date(entry.lastModified) : undefined,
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
    entries: normalizeEntries(finalSitemap).filter(entry => {
      const path = new URL(entry.url).pathname.replace(/\/$/, '') || '/';
      return !excludedSet.has(path.toLowerCase()) && !excludedSet.has(entry.url.toLowerCase().replace(/\/$/, ''));
    }),
    usedRawOverride: false,
    savedRawOverrideActive,
    settingsError,
    sections: {
      static: staticSection,
      countries: countriesSection,
      blogs: blogsSection,
      pages: pagesSection,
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

function toIsoString(date: Date | string | undefined): string | null {
  if (!date) return null;
  const d = date instanceof Date ? date : new Date(date);
  return isNaN(d.getTime()) ? null : d.toISOString();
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
          (toIsoString(e.lastModified as any) ? `<lastmod>${toIsoString(e.lastModified as any)}</lastmod>\n` : '') +
          `<changefreq>${e.changeFrequency || 'monthly'}</changefreq>\n` +
          `<priority>${e.priority ?? 0.7}</priority>\n` +
          `</url>`
      )
      .join('\n') +
    `\n</urlset>\n`
  );
}
