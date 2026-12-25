import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: false,

  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@heroui/react',
      'framer-motion',
      'embla-carousel-react',
    ],
  },

  async headers() {
    const isolationHeaders = [
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
      { key: 'Cross-Origin-Embedder-Policy', value: 'credentialless' },
    ];
    return [
      {
        source: '/website',
        headers: isolationHeaders,
      },
      {
        source: '/website-preview',
        headers: isolationHeaders,
      },
      {
        source: '/website-preview/:path*',
        headers: isolationHeaders,
      },
    ];
  },

  // Image Optimization configuration for CMS Platform
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 3600,
    remotePatterns: [
      // S3 & Cloud Storage
      {
        protocol: 'https',
        hostname: 'owntheshop.s3.ap-southeast-2.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '**.amazonaws.com',
      },
      {
        protocol: 'https',
        hostname: '**.r2.cloudflarestorage.com',
      },
      // Cloudinary & CDNs
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: '**.imgix.net',
      },
      {
        protocol: 'https',
        hostname: 'd3np7brhs8m17p.cloudfront.net',
      },
      {
        protocol: 'https',
        hostname: '**.cloudfront.net',
      },
      // Local development
      {
        protocol: 'http',
        hostname: 'localhost',
      },
      {
        protocol: 'http',
        hostname: '127.0.0.1',
      },
      {
        protocol: 'https',
        hostname: 'localhost',
      },
      {
        protocol: 'https',
        hostname: '127.0.0.1',
      },
      // Permissive wildcard fallback for merchant-uploaded dynamic product images
      {
        protocol: 'https',
        hostname: '**',
      },
      {
        protocol: 'http',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
