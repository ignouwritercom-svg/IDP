import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '*.cloudfront.net' },
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: '*.s3.amazonaws.com' },
      { protocol: 'https', hostname: '*.s3.ap-south-1.amazonaws.com' },
    ],
  },
  experimental: {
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
  async redirects() {
    return [
      {
        source: '/ADMIN',
        destination: '/admin',
        permanent: true,
      },
      {
        source: '/ADMIN/:path*',
        destination: '/admin/:path*',
        permanent: true,
      },
      {
        source: '/Admin',
        destination: '/admin',
        permanent: true,
      },
      {
        source: '/Admin/:path*',
        destination: '/admin/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
