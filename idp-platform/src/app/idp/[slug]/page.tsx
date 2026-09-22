import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { prisma } from '@/lib/prisma';
import { getTravelGuideRedirectUrlForCountry } from '@/lib/countryGuideRedirect';
import { DestinationPageTemplate } from '@/components/destination/DestinationPageTemplate';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CustomStructuredData } from '@/components/JsonLd';

export const revalidate = 86400; // 24 hours ISR

interface Props {
  params: Promise<{ slug: string }>;
}

// Pre-render all 46 pages at build time
export async function generateStaticParams() {
  try {
    const pages = await prisma.destinationPage.findMany({
      where: { isActive: true },
      select: { slug: true },
    });
    // Vercel sets VERCEL="1" (not "true") in its build environment — the old
    // check here never matched on an actual Vercel build, so only the first
    // 5 of ~46 destination pages were ever statically pre-rendered in
    // production, same bug as in src/app/[slug]/page.tsx.
    const isCloudBuild = process.env.NETLIFY === 'true' || !!process.env.VERCEL;
    if (!isCloudBuild) {
      return pages.slice(0, 5).map((p) => ({ slug: p.slug }));
    }
    return pages.map((p) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

// Per-page dynamic metadata
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://drivinginternationalassociation.com';

  try {
    const page = await prisma.destinationPage.findUnique({ where: { slug } });
    if (!page) return { title: 'IDP Destination Guide | Driving International Association' };

    return {
      title: page.metaTitle,
      description: page.metaDescription,
      openGraph: {
        title: page.metaTitle,
        description: page.metaDescription,
        url: page.canonicalUrl || `${APP_URL}/idp/${page.slug}`,
        type: 'article',
        siteName: 'Driving International Association',
      },
      twitter: {
        card: 'summary_large_image',
        title: page.metaTitle,
        description: page.metaDescription,
      },
      alternates: {
        canonical: page.canonicalUrl || `${APP_URL}/idp/${page.slug}`,
      },
    };
  } catch {
    return { title: 'IDP Destination Guide | Driving International Association' };
  }
}

function generateStructuredData(page: {
  h1: string;
  metaDescription: string;
  slug: string;
}) {
  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://drivinginternationalassociation.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.h1,
    description: page.metaDescription,
    author: {
      '@type': 'Organization',
      name: 'Driving International Association',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Driving International Association',
      url: APP_URL,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${APP_URL}/idp/${page.slug}`,
    },
  };
}

export default async function DestinationPageRoute({ params }: Props) {
  const { slug } = await params;

  // IMPORTANT: every Prisma call below is now try/catch-guarded. This page
  // is statically pre-rendered at build time (see generateStaticParams
  // above) for ~46 destination slugs. Previously an unguarded call here
  // (e.g. prisma.destinationPage.findUnique for /idp/idp-russia) threw
  // during `next build`'s prerender step whenever the DB connection dropped
  // mid-build (e.g. an RDS reboot happening while Vercel is building), which
  // failed the ENTIRE production build/deploy — not just one page. A build
  // failure here is far worse than a single-page runtime error, since it
  // means Vercel keeps serving the previous (possibly broken) deployment
  // instead of picking up any of the fixes in this commit.
  let page: Awaited<ReturnType<typeof prisma.destinationPage.findUnique>> = null;
  try {
    page = await prisma.destinationPage.findUnique({
      where: { slug, isActive: true },
    });
  } catch (err) {
    console.error(`Failed to fetch destination page for slug ${slug}:`, err);
  }

  if (!page) notFound();

  // Redirect to manual target or matching Know More Travel Guide if it exists for this country/slug
  try {
    const redirectUrl = await getTravelGuideRedirectUrlForCountry(slug, page.country || page.cityName);
    if (redirectUrl) {
      redirect(redirectUrl);
    }
  } catch (err) {
    // NEXT_REDIRECT throws internally by design — rethrow it so the redirect
    // actually happens; only swallow genuine (e.g. DB) errors.
    if (err && typeof err === 'object' && 'digest' in err && String((err as { digest?: unknown }).digest).startsWith('NEXT_REDIRECT')) {
      throw err;
    }
    console.error(`Failed to resolve travel guide redirect for slug ${slug}:`, err);
  }

  // Parse JSON-stored internal links
  let linkSlugs: string[] = [];
  try {
    const parsed = JSON.parse(page.internalLinks || '[]');
    linkSlugs = (parsed as string[]).map((l: string) => l.replace('/', ''));
  } catch { /* empty */ }

  // Fetch related pages
  let relatedPages: { slug: string; urlPath: string; cityName: string; country: string; metaTitle: string; pageType: string }[] = [];
  try {
    relatedPages = linkSlugs.length
      ? await prisma.destinationPage.findMany({
          where: { slug: { in: linkSlugs }, isActive: true },
          select: { slug: true, urlPath: true, cityName: true, country: true, metaTitle: true, pageType: true },
        })
      : [];
  } catch (err) {
    console.error(`Failed to fetch related pages for slug ${slug}:`, err);
  }

  // Fetch hub page for city pages
  let hubPage: { slug: string; urlPath: string; cityName: string } | null = null;
  try {
    hubPage =
      page.pageType === 'CITY'
        ? await prisma.destinationPage.findFirst({
            where: { country: page.country, pageType: 'HUB', isActive: true },
            select: { slug: true, urlPath: true, cityName: true },
          })
        : null;
  } catch (err) {
    console.error(`Failed to fetch hub page for slug ${slug}:`, err);
  }

  // Fetch country data for Quick Facts Bar
  let countryData: { drivingSide: string; requiresPhysical: boolean; maxValidity: number; convention: string } | null = null;
  try {
    countryData = await prisma.country.findFirst({
      where: { name: { contains: page.country } },
      select: { drivingSide: true, requiresPhysical: true, maxValidity: true, convention: true },
    });
  } catch (err) {
    console.error(`Failed to fetch country data for slug ${slug}:`, err);
  }

  return (
    <>
      {page.structuredData ? (
        <CustomStructuredData data={page.structuredData} />
      ) : (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(generateStructuredData(page)) }}
        />
      )}
      <Header />
      <DestinationPageTemplate
        page={page}
        relatedPages={relatedPages}
        hubPage={hubPage}
        countryData={countryData}
      />
      <Footer />
    </>
  );
}
