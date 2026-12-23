/**
 * Cuts the logo (cupped hands holding the tricolour flower) out of its black-background original
 * and exports the transparent artwork the site uses:
 *
 *   brand/hothur-logo-source.png           the whole mark, trimmed: input for `pnpm logo`
 *   public/brand/logo-flower.webp          the flower        ┐ all on the same canvas, so they
 *   public/brand/logo-hand-left.webp       the left hand     │ stack exactly; the preloader
 *   public/brand/logo-hand-right.webp      the right hand    ┘ animates them apart
 *   public/brand/logo-flower-mark.webp     the flower alone, square, centred on its core
 *   src/components/brand/logo-layout.json   canvas aspect and the flower core's position
 *
 * Usage:
 *   pnpm logo:extract                                  # from brand/hothur-logo-original.png
 *   pnpm logo:extract --source path/to/original.png
 *   pnpm logo                                          # then rebuild the icons from the source
 *
 * The black is keyed out by brightness, and edge colours are un-premultiplied so no dark fringe is
 * left on light backgrounds. The flower and hands never touch: the flower is the connected shape
 * around its core, the hands are everything else, split where the palms meet.
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { parseArgs } from 'node:util';

import sharp from 'sharp';

const ROOT = resolve(import.meta.dirname, '..');
const TRANSPARENT = { r: 0, g: 0, b: 0, alpha: 0 };

/** Upscale before keying, so the edges are smooth at preloader size. */
const SCALE = 3;
/** Brightness (max channel, 0–255) below which a pixel is background, and above which it is art. */
const KEY_LOW = 30;
const KEY_HIGH = 72;
/** Pixels (at SCALE) shaved off the edge. */
const ERODE = 3;
/** A point inside the flower's violet core, as fractions of the trimmed mark's width. */
const FLOWER_SEED = { x: 0.535, y: 0.33 } as const;
/**
 * In the original the flower sits high and a little right of the hands. It is moved down into the
 * cup by this fraction of the height (its petal tips just reach the fingers), and across so its
 * visual weight is centred between the hands.
 */
const FLOWER_DROP = 0.085;

const { values } = parseArgs({
  options: { source: { type: 'string', default: 'brand/hothur-logo-original.png' } },
});

function out(relative: string) {
  const file = resolve(ROOT, relative);
  mkdirSync(dirname(file), { recursive: true });
  return file;
}

async function main() {
  const source = resolve(ROOT, values.source);
  if (!existsSync(source)) {
    console.error(`✗ Original not found: ${source}`);
    process.exit(1);
  }

  // Trim the black border, then upscale.
  const trimmed = await sharp(source).removeAlpha().trim({ background: '#000', threshold: 40 });
  const meta = await trimmed.clone().toBuffer({ resolveWithObject: true });
  const width = meta.info.width * SCALE;
  const height = meta.info.height * SCALE;
  const rgb = await sharp(meta.data)
    .resize(width, height, { kernel: 'lanczos3' })
    .removeAlpha()
    .raw()
    .toBuffer();

  const count = width * height;
  const alphas = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const brightness = Math.max(rgb[i * 3] ?? 0, rgb[i * 3 + 1] ?? 0, rgb[i * 3 + 2] ?? 0);
    const t = Math.min(1, Math.max(0, (brightness - KEY_LOW) / (KEY_HIGH - KEY_LOW)));
    alphas[i] = t * t * (3 - 2 * t);
  }
  // Shave the original's dark anti-aliased rim (it shows as an outline on light backgrounds).
  for (let pass = 0; pass < ERODE; pass++) {
    const prev = alphas.slice();
    for (let i = 0; i < count; i++) {
      const x = i % width;
      alphas[i] = Math.min(
        prev[i] ?? 0,
        x > 0 ? (prev[i - 1] ?? 0) : 0,
        x < width - 1 ? (prev[i + 1] ?? 0) : 0,
        prev[i - width] ?? 0,
        prev[i + width] ?? 0,
      );
    }
  }

  // Flood-fill the flower from its core.
  const inFlower = new Uint8Array(count);
  const seed = Math.round(FLOWER_SEED.y * width) * width + Math.round(FLOWER_SEED.x * width);
  const stack = [seed];
  inFlower[seed] = 1;
  while (stack.length) {
    const i = stack.pop() as number;
    const x = i % width;
    for (const j of [i - 1, i + 1, i - width, i + width]) {
      if (j < 0 || j >= count || inFlower[j] || (alphas[j] ?? 0) === 0) continue;
      if ((j === i - 1 && x === 0) || (j === i + 1 && x === width - 1)) continue;
      inFlower[j] = 1;
      stack.push(j);
    }
  }

  const whole = Buffer.alloc(count * 4);
  const hands = Buffer.alloc(count * 4);
  const original = Buffer.alloc(count * 4);

  for (let i = 0; i < count; i++) {
    const alpha = alphas[i] ?? 0;
    if (alpha === 0) continue;
    // Un-premultiply from black: the original edge pixel is colour × alpha.
    const px = [0, 1, 2].map((c) =>
      Math.min(255, Math.round((rgb[i * 3 + c] ?? 0) / Math.max(alpha, 0.2))),
    );
    const pixel = [...px, Math.round(alpha * 255)];
    (inFlower[i] ? original : hands).set(pixel, i * 4);
  }

  // Centre the flower in the hands: horizontally by visual weight, then down into the cup.
  const massX = (layer: Buffer) => {
    let sum = 0;
    let weight = 0;
    for (let i = 0; i < count; i++) {
      const a = layer[i * 4 + 3] ?? 0;
      sum += (i % width) * a;
      weight += a;
    }
    return sum / weight;
  };
  let handsLeft = width;
  let handsRight = 0;
  for (let i = 0; i < count; i++) {
    if ((hands[i * 4 + 3] ?? 0) < 128) continue;
    handsLeft = Math.min(handsLeft, i % width);
    handsRight = Math.max(handsRight, i % width);
  }
  const shiftX = Math.round((handsLeft + handsRight) / 2 - massX(original));
  const shiftY = Math.round(FLOWER_DROP * height);
  const flower = Buffer.alloc(count * 4);
  for (let i = 0; i < count; i++) {
    const x = (i % width) + shiftX;
    const y = Math.floor(i / width) + shiftY;
    if (x < 0 || y < 0 || x >= width || y >= height) continue;
    original.copy(flower, (y * width + x) * 4, i * 4, i * 4 + 4);
  }

  // The whole mark: the flower over the hands (its petal tips overlap the fingers).
  for (let i = 0; i < count; i++) {
    const fa = (flower[i * 4 + 3] ?? 0) / 255;
    const ha = (hands[i * 4 + 3] ?? 0) / 255;
    const a = fa + ha * (1 - fa);
    if (a === 0) continue;
    for (let c = 0; c < 3; c++) {
      const value = ((flower[i * 4 + c] ?? 0) * fa + (hands[i * 4 + c] ?? 0) * ha * (1 - fa)) / a;
      whole[i * 4 + c] = Math.round(value);
    }
    whole[i * 4 + 3] = Math.round(a * 255);
  }

  // Where the palms meet: the column in the middle band with the least hand in it.
  let split = 0;
  let least = Infinity;
  for (let x = Math.round(width * 0.4); x < width * 0.6; x++) {
    let sum = 0;
    for (let y = 0; y < height; y++) sum += hands[(y * width + x) * 4 + 3] ?? 0;
    if (sum < least) [least, split] = [sum, x];
  }
  const handLeft = Buffer.alloc(count * 4);
  const handRight = Buffer.alloc(count * 4);
  for (let i = 0; i < count; i++) {
    const target = i % width < split ? handLeft : handRight;
    hands.copy(target, i * 4, i * 4, i * 4 + 4);
  }

  // The flower's violet core: its centre is where the ring is drawn and the exit reveal opens.
  let sumX = 0;
  let sumY = 0;
  let n = 0;
  for (let i = 0; i < count; i++) {
    const [r = 0, g = 0, b = 0, a = 0] = flower.subarray(i * 4, i * 4 + 4);
    if (a > 200 && b > r + 15 && b > g + 25) {
      sumX += i % width;
      sumY += Math.floor(i / width);
      n++;
    }
  }

  const raw = { raw: { width, height, channels: 4 as const } };
  const webp = (data: Buffer, file: string) =>
    sharp(data, raw).webp({ quality: 90, alphaQuality: 100, effort: 6 }).toFile(out(file));
  await sharp(whole, raw).png({ compressionLevel: 9 }).toFile(out('brand/hothur-logo-source.png'));
  await webp(flower, 'public/brand/logo-flower.webp');
  await webp(handLeft, 'public/brand/logo-hand-left.webp');
  await webp(handRight, 'public/brand/logo-hand-right.webp');

  // The flower alone, square and centred on its core: for spinners, separators and small marks.
  const coreX = sumX / n;
  const coreY = sumY / n;
  let reach = 0;
  for (let i = 0; i < count; i++) {
    if ((flower[i * 4 + 3] ?? 0) < 32) continue;
    reach = Math.max(reach, Math.hypot((i % width) - coreX, Math.floor(i / width) - coreY));
  }
  const side = Math.ceil(reach * 2) + 4;
  const left = Math.round(coreX - side / 2);
  const top = Math.round(coreY - side / 2);
  // Pad first (sharp crops before it pads within one pipeline), so the square may overhang.
  const padded = await sharp(flower, raw)
    .extend({ top: side, bottom: side, left: side, right: side, background: TRANSPARENT })
    .png()
    .toBuffer();
  await sharp(padded)
    .extract({ left: left + side, top: top + side, width: side, height: side })
    .resize(384, 384)
    .webp({ quality: 90, alphaQuality: 100, effort: 6 })
    .toFile(out('public/brand/logo-flower-mark.webp'));
  const layout = {
    width,
    height,
    core: { x: +(sumX / n / width).toFixed(4), y: +(sumY / n / height).toFixed(4) },
  };
  writeFileSync(
    out('src/components/brand/logo-layout.json'),
    `${JSON.stringify(layout, null, 2)}\n`,
  );
  console.log(
    `✓ ${width}×${height}, core at ${layout.core.x} × ${layout.core.y}, palms split at x=${split}, ` +
      `flower moved ${shiftX}, ${shiftY}`,
  );
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
