import type { ContentImage } from './types.ts';

/** Images are still served from the legacy Wix CDN until they are migrated to Sanity. */
export const WIX_MEDIA = 'https://static.wixstatic.com/media/';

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
