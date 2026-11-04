/**
 * Client-safe constants for the admin-editable About page HTML.
 * (Kept separate from pageHtml.ts, which imports Prisma and is server-only.)
 *
 * Stored under "page_html:*" keys on purpose (NOT "site_edit:*"): site_edit values are sent to
 * every visitor on every page through the CMS provider, and a full page of HTML would bloat that.
 */
export const ABOUT_HTML_KEY = "page_html:about";
export const ABOUT_HTML_ENABLED_KEY = "page_html_enabled:about";
/** Put this token in the HTML where the "Registrations & Credentials" section should appear. */
export const CREDENTIALS_TOKEN = "[[credentials]]";
