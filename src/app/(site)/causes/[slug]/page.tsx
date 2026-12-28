import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { alt as ogAlt, contentType as ogType, size as ogSize } from '@/app/opengraph-image';

import { CausePage } from '@/components/causes/CausePage';
import { loadCauseStory } from '@/components/causes/registry';
import { causeHref, causePageTitle } from '@/components/causes/registry-data';
import { withBlur } from '@/lib/blur';
import { getAraLumiere, getCauses, getInitiatives, getSiteSettings } from '@/lib/content';
import { defaultMetadata } from '@/lib/seo';
import { causeBreadcrumbs, jsonLd } from '@/lib/structured-data';

/** The five cause pages are built ahead of time. Any other slug is a 404 (with Cache Components,
 * `dynamicParams` is not available: unknown slugs reach the page, which calls notFound()). */
export async function generateStaticParams() {
  const causes = await getCauses();
  return causes.map((cause) => ({ slug: cause.slug }));
}

async function findCause(slug: string) {
  const causes = await getCauses();
  return { causes, cause: causes.find((c) => c.slug === slug) };
}

export async function generateMetadata({ params }: PageProps<'/causes/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const { cause } = await findCause(slug);
  if (!cause) return {};
  const title = causePageTitle(cause);
  const url = causeHref(cause);
  return {
    title,
    description: cause.blurb,
    alternates: { canonical: url },
    // The share image is the site's (app/opengraph-image): cause photos are not all cleared for
    // reuse, and one is a stand-in.
    openGraph: {
      ...defaultMetadata.openGraph,
      type: 'article',
      url,
      title,
      description: cause.blurb,
      // Named explicitly: replacing `openGraph` here drops the inherited file-based image.
      images: [{ url: '/opengraph-image', ...ogSize, alt: ogAlt, type: ogType }],
    },
  };
}

/** One cause: /causes/crime-against-women, /causes/acid-attack, … */
export default async function CauseRoute({ params }: PageProps<'/causes/[slug]'>) {
  const { slug } = await params;
  const [{ causes, cause }, site, araLumiere, initiatives] = await Promise.all([
    findCause(slug),
    getSiteSettings(),
    getAraLumiere(),
    getInitiatives(),
  ]);
  if (!cause) notFound();
  const Story = await loadCauseStory(cause.slug);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(causeBreadcrumbs(cause)) }}
      />
      <CausePage
        cause={withBlur(cause)}
        causes={withBlur(causes)}
        site={site}
        araLumiere={araLumiere}
        initiatives={initiatives}
        Story={Story}
      />
    </>
  );
}
