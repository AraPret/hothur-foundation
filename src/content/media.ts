import type { ContentImage } from './types.ts';

/** Images are still served from the legacy Wix CDN until they are migrated to Sanity. */
export const WIX_MEDIA = 'https://static.wixstatic.com/media/';

/**
 * A copy of a Wix image resized by Wix to fit `max` × `max` px. Some originals are 16 MB, which is
 * slow for our own image optimizer to fetch. Other URLs are returned unchanged.
 */
export function wixFit(src: string, max: number): string {
  if (!src.startsWith(WIX_MEDIA) || src.includes('/v1/')) return src;
  const extension = src.split('.').pop();
  return `${src}/v1/fit/w_${max},h_${max},q_85/image.${extension}`;
}

/**
 * Builds a ContentImage for a Wix media ID. Width and height are the original pixel sizes,
 * read from the files on 2026-12-09.
 */
export function wix(
  id: string,
  alt: string,
  size: readonly [width: number, height: number],
  consent?: boolean,
): ContentImage {
  return {
    src: `${WIX_MEDIA}${id}`,
    alt,
    width: size[0],
    height: size[1],
    ...(consent === undefined ? {} : { consent }),
  };
}
