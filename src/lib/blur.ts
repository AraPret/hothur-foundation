import previews from '@/content/blur.json';

/*
 * Server only: blur.json holds a tiny preview of every homepage image, built by
 * scripts/build-blur.ts. (Sanity images bring their own, as metadata.lqip.)
 */

/** Adds a blurred preview to every image found in `value`. */
export function withBlur<T>(value: T): T {
  if (Array.isArray(value)) return value.map((item) => withBlur(item)) as T;
  if (!value || typeof value !== 'object') return value;
  const copy: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value)) copy[key] = withBlur(child);
  if (typeof copy.src === 'string' && 'alt' in copy) {
    const blur = (previews as Record<string, string>)[copy.src.split('/').pop() ?? ''];
    if (blur) copy.blur = blur;
  }
  return copy as T;
}
