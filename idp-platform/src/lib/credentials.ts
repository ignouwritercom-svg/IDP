/**
 * "Registrations & credentials" block on the About page.
 * Stored as one JSON string in the Setting table under CREDENTIALS_KEY and edited in
 * Admin → Site Edit → About Page.
 */
export const CREDENTIALS_KEY = "site_edit:about:credentials";

export const CREDENTIAL_ICONS = ["building", "landmark", "fingerprint", "globe", "shield", "award", "badge"] as const;
export type CredentialIcon = (typeof CREDENTIAL_ICONS)[number];

export interface CorporateItem {
  icon: CredentialIcon;
  title: string;
  subtitle: string;
  linkLabel: string;
  url: string;
}
export interface InstitutionalItem {
  name: string;
  label: string;
  url: string;
}
export interface AccreditationItem {
  name: string;
  description: string;
  url: string;
}
export interface CredentialsData {
  enabled: boolean;
  heading: string;
  corporateTitle: string;
  institutionalTitle: string;
  accreditationTitle: string;
  corporate: CorporateItem[];
  institutional: InstitutionalItem[];
  accreditation: AccreditationItem[];
}

export const DEFAULT_CREDENTIALS: CredentialsData = {
  enabled: true,
  heading: "Registrations & Credentials",
  corporateTitle: "A. Corporate registration",
  institutionalTitle: "B. International institutional profiles",
  accreditationTitle: "C. Professional accreditation",
  corporate: [
    { icon: "building", title: "Wyoming LLC", subtitle: "Legal entity registration", linkLabel: "View registration", url: "" },
    { icon: "landmark", title: "SAM.gov", subtitle: "Federal registration profile", linkLabel: "Verify UEI", url: "" },
    { icon: "fingerprint", title: "D-U-N-S", subtitle: "Business identification", linkLabel: "Verify registration", url: "" },
    { icon: "globe", title: "EU PIC", subtitle: "Participant identification", linkLabel: "View organization profile", url: "" },
  ],
  institutional: [
    { name: "UNGM", label: "Organization profile", url: "" },
    { name: "ADB", label: "Organization profile", url: "" },
    { name: "World Bank", label: "Organization profile", url: "" },
    { name: "UN DESA", label: "Organization profile", url: "" },
    { name: "EU Register", label: "Organization profile", url: "" },
    { name: "Candid", label: "Organization profile", url: "" },
  ],
  accreditation: [
    {
      name: "IAOTH — UK",
      description: "Professional accreditation. Show certificate scope, status and verification reference.",
      url: "",
    },
  ],
};

/** Only http(s) and site-relative links are allowed (blocks javascript: and similar). */
export function safeUrl(raw: unknown): string {
  const v = typeof raw === "string" ? raw.trim() : "";
  if (!v) return "";
  if (v.startsWith("/") && !v.startsWith("//")) return v;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : "";
  } catch {
    return "";
  }
}

const str = (v: unknown, fallback = ""): string => (typeof v === "string" ? v : fallback);
const asArray = <T,>(v: unknown, map: (x: Record<string, unknown>) => T): T[] =>
  Array.isArray(v) ? v.filter((x) => x && typeof x === "object").map((x) => map(x as Record<string, unknown>)) : [];

/** Parse the stored JSON; anything missing or invalid falls back to the defaults. */
export function parseCredentials(raw: string | undefined | null): CredentialsData {
  if (!raw) return DEFAULT_CREDENTIALS;
  try {
    const p = JSON.parse(raw) as Record<string, unknown>;
    const d = DEFAULT_CREDENTIALS;
    return {
      enabled: p.enabled !== false,
      heading: str(p.heading, d.heading),
      corporateTitle: str(p.corporateTitle, d.corporateTitle),
      institutionalTitle: str(p.institutionalTitle, d.institutionalTitle),
      accreditationTitle: str(p.accreditationTitle, d.accreditationTitle),
      corporate: asArray(p.corporate, (x) => ({
        icon: (CREDENTIAL_ICONS as readonly string[]).includes(str(x.icon)) ? (x.icon as CredentialIcon) : "building",
        title: str(x.title),
        subtitle: str(x.subtitle),
        linkLabel: str(x.linkLabel),
        url: str(x.url),
      })),
      institutional: asArray(p.institutional, (x) => ({ name: str(x.name), label: str(x.label), url: str(x.url) })),
      accreditation: asArray(p.accreditation, (x) => ({ name: str(x.name), description: str(x.description), url: str(x.url) })),
    };
  } catch {
    return DEFAULT_CREDENTIALS;
  }
}
