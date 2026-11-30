// JSON-LD structured data helpers for SEO

const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://drivinginternationalassociation.com";

export function OrganizationJsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Driving International Association",
    url: APP_URL,
    logo: `${APP_URL}/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: "+66934531077",
      contactType: "customer service",
      availableLanguage: ["English", "Arabic", "French", "Spanish"],
    },
    sameAs: [],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function ProductJsonLd() {
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: "International Driving Permit — Digital",
      description:
        "Digital PDF IDP emailed in 2–4 hours. Accepted in 189+ countries.",
      brand: { "@type": "Brand", name: "Driving International Association" },
      offers: {
        "@type": "AggregateOffer",
        lowPrice: "21.00",
        highPrice: "32.00",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: "International Driving Permit — NFC Smart Kit",
      description:
        "Physical IDP booklet + NFC card shipped worldwide within 24 hours.",
      brand: { "@type": "Brand", name: "Driving International Association" },
      offers: {
        "@type": "AggregateOffer",
        lowPrice: "32.00",
        highPrice: "42.00",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
    },
  ];

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function FaqJsonLd({
  faqs,
}: {
  faqs: { question: string; answer: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function CountryBreadcrumbJsonLd({
  countryName,
  countrySlug,
}: {
  countryName: string;
  countrySlug: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: APP_URL },
      {
        "@type": "ListItem",
        position: 2,
        name: "Countries",
        item: `${APP_URL}/countries`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: `IDP for ${countryName}`,
        item: `${APP_URL}/country/${countrySlug}`,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function WebPageJsonLd({
  name,
  description,
  urlPath,
  dateModified,
}: {
  name: string;
  description: string;
  urlPath: string;
  dateModified?: string;
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url: `${APP_URL}${urlPath}`,
    publisher: {
      "@type": "Organization",
      name: "Driving International Association",
      url: APP_URL,
    },
    ...(dateModified ? { dateModified } : {}),
    inLanguage: "en-US",
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

function withoutFaqSchema(value: any): any {
  if (Array.isArray(value))
    return value.map(withoutFaqSchema).filter((item) => item !== undefined);
  if (!value || typeof value !== "object") return value;
  if (value["@type"] === "FAQPage") return undefined;
  const mixedFaq =
    Array.isArray(value["@type"]) && value["@type"].includes("FAQPage");
  const entries = Object.entries(value)
    .filter(([key]) => !(mixedFaq && key === "mainEntity"))
    .map(([key, item]) => [
      key,
      key === "@type" && mixedFaq
        ? (item as string[]).filter((type) => type !== "FAQPage")
        : withoutFaqSchema(item),
    ])
    .filter(([, item]) => item !== undefined);
  const result = Object.fromEntries(entries);
  if (
    Array.isArray(result["@graph"]) &&
    result["@graph"].length === 0 &&
    Object.keys(result).every((key) => ["@graph", "@context"].includes(key))
  )
    return undefined;
  return result;
}

export function CustomStructuredData({
  data,
  excludeFaq = false,
}: {
  data: string;
  excludeFaq?: boolean;
}) {
  if (!data) return null;

  // Step 1: Strip ALL HTML tags (e.g. <div>, <script>, <p> etc.)
  let cleaned = data.replace(/<[^>]+>/gi, "").trim();

  // Step 2: Decode common HTML entities that may have been stored
  cleaned = cleaned
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'");

  // Step 3: Validate that it is parseable JSON before injecting.
  // If not valid JSON, bail out to avoid corrupting the page.
  try {
    const parsed = excludeFaq
      ? withoutFaqSchema(JSON.parse(cleaned))
      : JSON.parse(cleaned);
    if (parsed === undefined) return null;
    const safe = JSON.stringify(parsed).replace(/</g, "\\u003c");
    return (
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safe }}
      />
    );
  } catch {
    // Stored value is not valid JSON — skip injection silently.
    return null;
  }
}
