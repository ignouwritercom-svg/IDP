/**
 * Footer "Registered Business" card + "Organizational Registrations" chips.
 * Edited in Admin → Site Edit → About Page → Footer registrations.
 * (site_edit:* keys are served to every page through the CMS provider.)
 */
export const FOOTER_BUSINESS_NAME_KEY = "site_edit:footer:business_name";
export const FOOTER_BUSINESS_LOCATION_KEY = "site_edit:footer:business_location";
export const FOOTER_REGISTRATIONS_KEY = "site_edit:footer:registrations";

export const DEFAULT_FOOTER_BUSINESS_NAME = "Driving International Association LLC";
export const DEFAULT_FOOTER_BUSINESS_LOCATION = "Wyoming, USA";
export const DEFAULT_FOOTER_REGISTRATIONS = "SAM.gov, D-U-N-S, EU PIC, UNGM, ADB, World Bank, IAOTH";

/** Comma- or newline-separated text → trimmed, de-duplicated list. */
export function parseChips(raw: string): string[] {
  const seen = new Set<string>();
  return raw
    .split(/[,\n]/)
    .map((x) => x.trim())
    .filter((x) => x && !seen.has(x) && (seen.add(x), true));
}
