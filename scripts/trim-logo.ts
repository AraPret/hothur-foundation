/**
 * One-off logo pipeline. Trims the transparent padding from the source logo and exports:
 *
 *   public/brand/hothur-logo.png   512×512, transparent (used by <Logo>)
 *   src/app/icon.png               512×512, transparent
 *   src/app/apple-icon.png         180×180, on Ink-Navy (iOS ignores transparency)
 *   src/app/favicon.ico            16, 32 and 48 px PNG-in-ICO
 *
 * Usage:
 *   pnpm logo                                  # from brand/hothur-logo-source.png
 *   pnpm logo --source path/to/logo.png
 *   pnpm logo --placeholder                    # chakra-flower stand-in until the real logo exists
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import sharp from 'sharp';

import { chakraFlowerSvg } from '../src/components/brand/chakra-geometry.ts';

const ROOT = resolve(import.meta.dirname, '..');
const NAVY = '#070B1F';
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

const { values } = parseArgs({
  options: {
    source: { type: 'string', default: 'brand/hothur-logo-source.png' },
    placeholder: { type: 'boolean', default: false },
  },
});

async function loadTrimmed(): Promise<Buffer> {
  if (values.placeholder) {
    console.warn('⚠ Generating PLACEHOLDER brand assets from the chakra flower. Replace with:');
    console.warn('    pnpm logo --source brand/hothur-logo-source.png');
    return sharp(Buffer.from(chakraFlowerSvg(1024)))
      .png()
      .toBuffer();
  }
  const source = resolve(ROOT, values.source);
  if (!existsSync(source)) {
    console.error(`✗ Logo source not found: ${source}`);
    console.error('  Add the original logo there, or run with --placeholder.');
    process.exit(1);
  }
  // trim() removes the border that matches the top-left pixel, i.e. the transparent padding.
  return sharp(source).trim({ threshold: 1 }).png().toBuffer();
}

function square(input: Buffer, size: number, padding = 0, background = TRANSPARENT) {
  const inner = Math.round(size * (1 - padding * 2));
  return sharp(input)
    .resize(inner, inner, { fit: 'contain', background: TRANSPARENT })
    .extend({
      top: Math.floor((size - inner) / 2),
      bottom: Math.ceil((size - inner) / 2),
      left: Math.floor((size - inner) / 2),
      right: Math.ceil((size - inner) / 2),
      background: TRANSPARENT,
    })
    .flatten(background === TRANSPARENT ? false : { background })
    .png({ compressionLevel: 9 })
    .toBuffer();
}

/** Pack PNG images into an ICO container (supported by every current browser). */
function toIco(images: Array<{ size: number; png: Buffer }>): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette colours
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...images.map((i) => i.png)]);
}

function write(relative: string, data: Buffer) {
  const file = resolve(ROOT, relative);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, data);
  console.log(`  ✓ ${relative}  (${(data.length / 1024).toFixed(1)} KB)`);
}

async function main() {
  const trimmed = await loadTrimmed();

  write('public/brand/hothur-logo.png', await square(trimmed, 512));
  write('src/app/icon.png', await square(trimmed, 512));
  write(
    'src/app/apple-icon.png',
    await square(trimmed, 180, 0.12, { r: 7, g: 11, b: 31, alpha: 1 }),
  );
  write(
    'src/app/favicon.ico',
    toIco(
      await Promise.all(
        [16, 32, 48].map(async (size) => ({ size, png: await square(trimmed, size) })),
      ),
    ),
  );
  console.log(`Done. Apple icon background: ${NAVY}.`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
