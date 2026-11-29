// Editorial dates must be identical in server HTML and every visitor's timezone.
// Local-time formatting caused hydration errors for posts published near midnight.
const formatters = {
  day: new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "2-digit", month: "short", year: "numeric" }),
  month: new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", year: "numeric" }),
};

export function formatContentDate(value: string | Date, precision: keyof typeof formatters = "day"): string {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : formatters[precision].format(date);
}
