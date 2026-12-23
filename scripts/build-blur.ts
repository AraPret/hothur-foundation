/**
 * Builds src/content/blur.json: a tiny blurred preview of every image the homepage shows below the
 * hero. Run after changing those images: pnpm blur
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import sharp from 'sharp';

import { araLumiere } from '../src/content/araLumiere.ts';
import { causes } from '../src/content/causes.ts';
import { initiatives } from '../src/content/initiatives.ts';
import { leaders } from '../src/content/leaders.ts';
import { wixFit } from '../src/content/media.ts';
import { programmes } from '../src/content/programmes.ts';

const sources = new Set([
  araLumiere.image.src,
  ...causes.map((c) => c.image.src),
  ...initiatives.map((i) => i.image.src),
  ...leaders.map((l) => l.photo.src),
  ...programmes.slice(0, 8).flatMap((p) => (p.images[0] ? [p.images[0].src] : [])),
]);

const previews: Record<string, string> = {};
for (const src of sources) {
  // Local files (under public/) are read from disk; the rest come from the Wix CDN.
  let original: Buffer;
  if (src.startsWith('/')) {
    original = readFileSync(join(import.meta.dirname, '../public', src));
  } else {
    const response = await fetch(wixFit(src, 64));
    if (!response.ok) throw new Error(`${src}: ${response.status}`);
    original = Buffer.from(await response.arrayBuffer());
  }
  const tiny = await sharp(original)
    .resize(12, 12, { fit: 'inside' })
    .webp({ quality: 40 })
    .toBuffer();
  previews[src.split('/').pop()!] = `data:image/webp;base64,${tiny.toString('base64')}`;
}

const json = JSON.stringify(previews, null, 2);
writeFileSync(join(import.meta.dirname, '../src/content/blur.json'), `${json}\n`);
console.log(`${sources.size} previews, ${(json.length / 1024).toFixed(1)} KB`);
