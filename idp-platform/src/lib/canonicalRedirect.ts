export const CANONICAL_ORIGIN =
  "https://www.drivinginternationalassociation.com";
const PUBLIC_HOSTS = new Set([
  "drivinginternationalassociation.com",
  "www.drivinginternationalassociation.com",
]);

/** Canonicalise browser navigation without changing POST bodies or local previews. */
export function canonicalRedirectTarget(
  request: Pick<Request, "url" | "headers" | "method">,
): string | null {
  if (request.method !== "GET" && request.method !== "HEAD") return null;
  const url = new URL(request.url);
  const host = (request.headers.get("host") || url.host)
    .toLowerCase()
    .replace(/:\d+$/, "");
  if (!PUBLIC_HOSTS.has(host)) return null;
  let scheme = "";
  try {
    const visitor = JSON.parse(request.headers.get("cf-visitor") || "{}");
    if (visitor.scheme === "https" || visitor.scheme === "http")
      scheme = visitor.scheme;
  } catch {
    /* Fall back to the proxy protocol when Cloudflare's header is absent. */
  }
  if (!scheme) {
    const forwarded = request.headers
      .get("x-forwarded-proto")
      ?.split(",")[0]
      .trim();
    scheme =
      forwarded === "http" || forwarded === "https"
        ? forwarded
        : url.protocol.replace(":", "");
  }
  if (host === "www.drivinginternationalassociation.com" && scheme === "https")
    return null;
  return `${CANONICAL_ORIGIN}${url.pathname}${url.search}`;
}
