import type { MetadataRoute } from 'next';

import { getSiteUrl } from '@/lib/seo';

/** Only pages that exist. Add each page here as it is built. */
const PAGES = ['/'];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({ url: new URL(path, getSiteUrl()).href }));
}
