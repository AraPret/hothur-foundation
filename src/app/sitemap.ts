import type { MetadataRoute } from 'next';

import { causeHref } from '@/components/causes/registry-data';
import { getCauses } from '@/lib/content';
import { getSiteUrl } from '@/lib/seo';

/** Only pages that exist. Add each page here as it is built. */
const PAGES = ['/'];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const causes = await getCauses();
  return [...PAGES, ...causes.map(causeHref)].map((path) => ({
    url: new URL(path, getSiteUrl()).href,
  }));
}
