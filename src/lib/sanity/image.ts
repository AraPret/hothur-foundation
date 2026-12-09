import { createImageUrlBuilder, type SanityImageSource } from '@sanity/image-url';

import { sanityDataset, sanityProjectId } from './env';

const builder = createImageUrlBuilder({ projectId: sanityProjectId, dataset: sanityDataset });

/**
 * Image URL builder for Sanity assets, e.g. `urlFor(image).width(800).auto('format').url()`.
 * Content queries already return a plain `src`; use this for crops and responsive sizes.
 */
export function urlFor(source: SanityImageSource) {
  return builder.image(source);
}
