import type { MetadataRoute } from "next";

export type SitemapPagePolicy = { published: boolean; robots?: string | null; canonicalUrl?: string | null };

/** Application, account and issued-document URLs are not search landing pages. */
export function isSearchLandingPath(pathname: string): boolean {
  return !["/apply", "/legal-idp-facilitation-india"].includes(pathname) && !/^\/(?:admin|dashboard|partner|api|sign-in|sign-up|verify|card|booklet)(?:\/|$)/i.test(pathname)
    && !pathname.startsWith("/apply/");
}

export function filterSitemapEntries(
  entries: MetadataRoute.Sitemap,
  baseUrl: string,
  policies: ReadonlyMap<string, SitemapPagePolicy> = new Map(),
  redirects: ReadonlyMap<string, string> = new Map(),
): MetadataRoute.Sitemap {
  const base = new URL(baseUrl);
  const seen = new Set<string>();
  return entries.flatMap(entry => {
    let url: URL;
    try { url = new URL(entry.url, base); } catch { return []; }
    if (!/^https?:$/.test(url.protocol) || url.origin !== base.origin || url.search) return [];
    url.hash = "";
    url.pathname = url.pathname.replace(/\/$/, "") || "/";
    if (url.pathname === "/apply-now.php") url.pathname = "/apply-now";
    const target = redirects.get(url.pathname);
    if (target) {
      try { url = new URL(target, base); } catch { return []; }
      if (url.origin !== base.origin || url.search) return [];
      url.hash = "";
      url.pathname = url.pathname.replace(/\/$/, "") || "/";
    }
    if (!isSearchLandingPath(url.pathname)) return [];
    const policy = policies.get(url.pathname);
    if (policy) {
      if (!policy.published || /(?:^|[\s,])(?:noindex|none)(?:$|[\s,])/i.test(policy.robots || "")) return [];
      if (policy.canonicalUrl) {
        try {
          const canonical = new URL(policy.canonicalUrl, base);
          canonical.hash = "";
          canonical.pathname = canonical.pathname.replace(/\/$/, "") || "/";
          if (canonical.href !== url.href) return [];
        } catch { return []; }
      }
    }
    if (seen.has(url.href)) return [];
    seen.add(url.href);
    return [{ ...entry, url: url.href }];
  });
}
