/**
 * Prepares the leadership portraits (assets/leaders/*.webp, as supplied) for the site:
 * trims the white frames some of them were saved with, upscales 2× with Lanczos and a light
 * sharpen (the originals are only ~243 px wide), and writes public/images/leaders/<id>.webp.
 *
 * Usage: pnpm photos:leaders   (then pnpm blur, to refresh their blurred previews)
 *
 * A larger original always beats this: drop it into assets/leaders/ under the same name and rerun.
 */
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

import sharp from 'sharp';

const ROOT = resolve(import.meta.dirname, '..');

/** Pixels to cut from each edge of the original (white frames, rounded corners). */
const TRIM: Record<string, { left: number; top: number; right: number; bottom: number }> = {
  'hothur-abdul-wahab': { left: 1, top: 3, right: 5, bottom: 2 },
  'hothur-shadab-wahab': { left: 0, top: 0, right: 0, bottom: 0 },
  'kulsum-shadab-wahab': { left: 2, top: 5, right: 8, bottom: 5 },
};
const SCALE = 2;

mkdirSync(resolve(ROOT, 'public/images/leaders'), { recursive: true });

for (const [id, trim] of Object.entries(TRIM)) {
  const source = resolve(ROOT, `assets/leaders/${id}.webp`);
  const { width = 0, height = 0 } = await sharp(source).metadata();
  const cropWidth = width - trim.left - trim.right;
  const cropHeight = height - trim.top - trim.bottom;
  const file = `public/images/leaders/${id}.webp`;
  const info = await sharp(source)
    .extract({ left: trim.left, top: trim.top, width: cropWidth, height: cropHeight })
    .resize(cropWidth * SCALE, cropHeight * SCALE, { kernel: 'lanczos3' })
    .sharpen({ sigma: 0.9, m1: 0.6, m2: 1.2 })
    .webp({ quality: 92, smartSubsample: true, effort: 6 })
    .toFile(resolve(ROOT, file));
  console.log(`✓ ${file}  ${info.width}×${info.height}`);
}
