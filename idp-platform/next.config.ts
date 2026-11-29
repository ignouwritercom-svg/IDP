import type { NextConfig } from 'next';

/**
 * The old "destination pages" feature (/idp and /idp/<slug>) was removed. Google still has
 * those URLs indexed, so they are permanently redirected instead of returning 404:
 *   /idp/idp-<country>   -> /idp-<country>-complete-guide   (the matching country guide)
 *   /idp                -> /country-guides                  (the new hub)
 * Unknown destination URLs retain a real not-found response.
 * Slugs below are the country guides that existed when the redirect was written.
 */
const GUIDE_COUNTRIES = [
  'canada', 'germany', 'south-korea', 'france', 'philippines', 'vietnam', 'uae', 'malaysia',
  'indonesia', 'new-zealand', 'japan', 'india', 'singapore', 'mexico', 'spain', 'italy', 'brazil',
  'netherlands', 'turkey', 'ireland', 'saudi-arabia', 'switzerland', 'czech-republic', 'portugal',
  'poland', 'austria', 'greece', 'south-africa', 'egypt', 'croatia', 'qatar', 'belarus',
  'cambodia', 'dominican-republic', 'taiwan', 'macau', 'colombia', 'argentina', 'sri-lanka',
  'norway', 'ukraine', 'peru', 'chile', 'albania', 'usa', 'hong-kong', 'laos', 'iceland',
  'timor-leste', 'brunei', 'myanmar', 'north-korea', 'thailand', 'belgium', 'romania', 'china',
  'finland', 'denmark', 'sweden', 'bosnia-and-herzegovina', 'serbia', 'bulgaria', 'slovakia',
  'hungary', 'slovenia', 'venezuela', 'armenia', 'australia', 'uk', 'cyprus', 'malta',
  'north-macedonia', 'montenegro', 'latvia', 'estonia', 'bangladesh', 'morocco', 'san-marino',
  'monaco', 'kuwait', 'jordan', 'israel', 'panama', 'costa-rica', 'oman', 'lithuania', 'ecuador',
  'bahrain', 'kosovo', 'tunisia', 'moldova', 'liechtenstein', 'andorra', 'luxembourg',
  'vatican-city', 'russia', 'georgia', 'kyrgyzstan', 'kazakhstan', 'azerbaijan', 'mongolia',
  'turkmenistan', 'tajikistan', 'syria', 'lebanon', 'iraq', 'nepal', 'pakistan', 'yemen',
  'palestine', 'iran', 'uzbekistan', 'faroe-islands',
];

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
    remotePatterns: [
      { protocol: 'https', hostname: '*.cloudfront.net' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '*.s3.amazonaws.com' },
      { protocol: 'https', hostname: '*.s3.ap-south-1.amazonaws.com' },
      { protocol: 'https', hostname: 'files.drivinginternationalassociation.com' },
      { protocol: 'https', hostname: 'flagcdn.com' },
    ],
  },
  async redirects() {
    return [
      { source: '/apply-now.php', destination: '/apply-now', permanent: true },
      ...GUIDE_COUNTRIES.map((c) => ({
        source: `/idp/idp-${c}`,
        destination: `/idp-${c}-complete-guide`,
        permanent: true,
      })),
      { source: '/idp', destination: '/country-guides', permanent: true },
    ];
  },
  async headers() {
    return [
      ...['/apply', '/apply/:path*', '/admin/:path*', '/dashboard/:path*', '/partner/:path*',
        '/sign-in/:path*', '/sign-up/:path*', '/verify/:path*', '/card/:path*', '/booklet/:path*'].map(source => ({
        source, headers: [{ key: 'X-Robots-Tag', value: 'noindex, follow' }],
      })),
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-XSS-Protection', value: '1; mode=block' },
        ],
      },
      {
        // Long-lived cache for static assets
        source: '/images/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ];
  },
  experimental: {
    cpus: 1,
    staticGenerationMaxConcurrency: 2,
    serverActions: {
      allowedOrigins: [
        process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
        'localhost:3000',
        'internationaldriverpermit.org',
        'www.internationaldriverpermit.org',
        'drivinginternationalassociation.com',
        'www.drivinginternationalassociation.com',
      ],
    },
  },
};

export default nextConfig;
