import type { ContentImage } from '@/content/types';

/** next/image props for the blurred preview, when the image has one (see src/lib/blur.ts). */
export function blurProps(image: ContentImage) {
  return image.blur ? ({ placeholder: 'blur', blurDataURL: image.blur } as const) : {};
}
