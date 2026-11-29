import { cache } from "react";
import { normalizeCmsDescription, normalizeCmsTitle } from "@/lib/cmsText";
import { Metadata } from "next";
import { prisma } from "@/lib/prisma";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://drivinginternationalassociation.com";

export const DEFAULT_METADATA: Record<string, { title: string; description: string }> = {
  home: {
    title: "International Driving Permit",
    description: "Apply for your International Driving Permit online. Accepted in 189+ countries. Fast digital delivery in 2–4 hours. 100% money-back guarantee.",
  },
  about: {
    title: "About Us — Driving International Association",
    description: "Driving International Association is a private international organisation dedicated to making global driving accessibility a reality.",
  },
  pricing: {
    title: "Simple, Fair Pricing — Driving International Association",
    description: "No hidden fees. No renewal subscriptions. Pay once, drive internationally.",
  },
  faqs: {
    title: "International Driving Permit FAQs — All Your IDP Questions Answered",
    description: "Complete FAQ guide for International Driving Permit (IDP). 20 expert answers covering Dubai, USA, Thailand, application process, pricing, documents, and more.",
  },
  contact: {
    title: "Contact Us — Driving International Association",
    description: "Questions about your IDP, application status, or documentation? Our team responds within 2 hours, every day of the week.",
  },
  terms: {
    title: "Terms & Conditions — Driving International Association",
    description: "Driving International Association's terms of service and membership rules.",
  },
  privacy: {
    title: "Privacy Policy — Driving International Association",
    description: "Driving International Association's privacy and personal data protection policy.",
  },
  refunds: {
    title: "Refund Policy & Guarantees — Driving International Association",
    description: "Driving International Association's refund policy, support rules, and service guarantees.",
  },
};

/** Map an SEO pageKey to its actual live URL path (most keys match; a few, like "faqs", live at a different path). */
const PAGE_PATH_MAP: Record<string, string> = {
  home: '',
  faqs: 'faq',
};

function getPagePath(pageKey: string): string {
  return PAGE_PATH_MAP[pageKey] ?? pageKey;
}

// Share metadata/JSON-LD reads within a request without caching private state.
export const getSeoRecord = cache((pageKey: string) => prisma.seoMeta.findUnique({ where: { pageKey } }));

export async function getSeoMetadata(pageKey: string): Promise<Metadata> {
  const defaults = DEFAULT_METADATA[pageKey] || DEFAULT_METADATA.home;
  
  try {
    const seo = await getSeoRecord(pageKey);

    if (seo) {
      const title = normalizeCmsTitle(seo.title || defaults.title);
      const description = normalizeCmsDescription(seo.description || "") || defaults.description;
      const ogTitle = normalizeCmsTitle(seo.ogTitle || title);
      const ogDescription = normalizeCmsDescription(seo.ogDescription || "") || description;
      const ogImg = seo.ogImage || `${APP_URL}/og-home.jpg`;
      const canonical = seo.canonicalUrl || `${APP_URL}/${getPagePath(pageKey)}`;

      return {
        title: {
          absolute: title,
        },
        description,
        alternates: {
          canonical,
        },
        openGraph: {
          type: "website",
          title: ogTitle,
          description: ogDescription,
          url: canonical,
          siteName: "Driving International Association",
          images: [{ url: ogImg, width: 1200, height: 630 }],
        },
        twitter: {
          card: (seo.twitterCard || "summary_large_image") as any,
          title: ogTitle,
          description: ogDescription,
          images: [ogImg],
        },
      };
    }
  } catch (err) {
    console.error(`Failed to fetch SEO metadata for ${pageKey}:`, err);
  }

  // Fallback metadata
  const canonical = `${APP_URL}/${getPagePath(pageKey)}`;
  return {
    title: {
      absolute: defaults.title,
    },
    description: defaults.description,
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      title: defaults.title,
      description: defaults.description,
      url: canonical,
      siteName: "Driving International Association",
      images: [{ url: `${APP_URL}/og-home.jpg`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: defaults.title,
      description: defaults.description,
      images: [`${APP_URL}/og-home.jpg`],
    },
  };
}
