import type { NextConfig } from 'next';

import { causes } from './src/content/causes';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    // 90 is used by the full-screen hero photos (see HERO_QUALITY).
    qualities: [75, 90],
    remotePatterns: [
      { protocol: 'https', hostname: 'static.wixstatic.com' },
      { protocol: 'https', hostname: 'cdn.sanity.io' },
    ],
  },
  async redirects() {
    // Permanent (308) redirects from the legacy Wix pages to the pages that replace them, read
    // from the content (`legacyPath`), so they always match. Other legacy URLs (§12.2) follow as
    // their pages are built.
    return causes.map((cause) => ({
      source: cause.legacyPath,
      destination: `/causes/${cause.slug}`,
      permanent: true,
    }));
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
