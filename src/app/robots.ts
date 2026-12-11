import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/design-system' },
    sitemap: new URL('/sitemap.xml', getSiteUrl()).href,
  };
}
