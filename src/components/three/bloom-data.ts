import { Color, SRGBColorSpace } from 'three';

import { LOGO_ASPECT, LOGO_CORE, LOGO_LAYERS, REACH_ART } from '@/components/brand/logo-art';
import { INDIA_MAP } from '@/content/indiaMap';

/* Particle targets for BloomScene, in "stage" units: the stage square spans -1..1. */

/** Map colours. Brighter than the flat brand colours: additive blending on navy swallows green. */
const BAND = {
  top: new Color('#FF9933'),
  middle: new Color('#FAF7F0'),
  bottom: new Color('#1FA813'),
};

/** The logo's canvas in stage units (see REACH_ART), and its flower core. */
const ART_HEIGHT = REACH_ART.height * 2;
const ART_WIDTH = ART_HEIGHT * LOGO_ASPECT;
const ART_LEFT = -ART_WIDTH / 2;
const ART_TOP = 1 - REACH_ART.top * 2;
/** Where the closed flower sits, in the hands. The shader opens it out around the stage centre. */
export const FLOWER_CENTRE = {
  x: ART_LEFT + LOGO_CORE.x * ART_WIDTH,
  y: ART_TOP - LOGO_CORE.y * ART_HEIGHT,
} as const;

/** Seeded, so every visit gets the same flower (and rendering stays pure). */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** Hand particles per flower particle: about as dense as the flower, over a larger area. */
const HAND_SHARE = 0.9;

export interface BloomData {
  /** Particles [0, flowerCount) are the flower, the rest the hands. */
  flowerCount: number;
  /** Positions: flower particles relative to its core, hand particles in stage units. */
  flower: Float32Array;
  flowerColor: Float32Array;
  map: Float32Array;
  mapColor: Float32Array;
  rand: Float32Array;
  /** 0 = flower (becomes the map), 1 = hand (fades away as the map forms). */
  kind: Float32Array;
  /** The map arrays hold the map (not yet a copy of the flower). */
  mapLoaded: boolean;
}

/** Empty arrays and the per-particle randoms. loadLogo and loadIndia fill the rest. */
export function createBloom(flowerCount: number): BloomData {
  const total = flowerCount + Math.round(flowerCount * HAND_SHARE);
  const random = createRandom(24);
  const rand = new Float32Array(total * 4);
  for (let i = 0; i < total * 4; i++) rand[i] = random();
  const kind = new Float32Array(total).fill(1, flowerCount);
  return {
    flowerCount,
    flower: new Float32Array(total * 3),
    flowerColor: new Float32Array(total * 3),
    map: new Float32Array(total * 3),
    mapColor: new Float32Array(total * 3),
    rand,
    kind,
    mapLoaded: false,
  };
}

/** Draws image layers (all on the logo's shared canvas) into one bitmap and returns its pixels. */
async function readLayers(urls: string[], signal: AbortSignal) {
  const bitmaps = await Promise.all(
    urls.map(async (url) => {
      const response = await fetch(url, { signal });
      if (!response.ok) throw new Error(`${url}: ${response.status}`);
      return createImageBitmap(await response.blob());
    }),
  );
  const { width, height } = bitmaps[0]!;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('2D canvas unavailable');
  for (const bitmap of bitmaps) {
    context.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();
  }
  const pixels = context.getImageData(0, 0, width, height).data;

  // The art's bounding box, so sampling rarely misses.
  let x0 = width;
  let y0 = height;
  let x1 = 0;
  let y1 = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if ((pixels[(y * width + x) * 4 + 3] ?? 0) < 128) continue;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }
  }
  if (x1 <= x0) throw new Error(`${urls.join(', ')}: empty`);
  return { pixels, width, height, box: { x0, y0, x1, y1 } };
}

type Layers = Awaited<ReturnType<typeof readLayers>>;

/** A random pixel of the art (more likely where it is opaque), and its colour. */
function samplePixel({ pixels, width, box }: Layers, random: () => number, color: Color) {
  let x = 0;
  let y = 0;
  let at = 0;
  for (let tries = 0; tries < 64; tries++) {
    x = box.x0 + random() * (box.x1 - box.x0 + 1);
    y = box.y0 + random() * (box.y1 - box.y0 + 1);
    at = (Math.floor(y) * width + Math.floor(x)) * 4;
    if (random() * 255 < (pixels[at + 3] ?? 0)) break;
  }
  color.setRGB(
    (pixels[at] ?? 0) / 255,
    (pixels[at + 1] ?? 0) / 255,
    (pixels[at + 2] ?? 0) / 255,
    SRGBColorSpace,
  );
  return { x, y };
}

/**
 * Fills the particles in place from the logo's layers: every particle lands on a pixel of the
 * painted flower or of the hands and takes its colour. Until the map loads, the map arrays are
 * copies of where the particles rest.
 */
export async function loadLogo(data: BloomData, signal: AbortSignal): Promise<void> {
  const [flowerArt, handsArt] = await Promise.all([
    readLayers([LOGO_LAYERS.flower], signal),
    readLayers([LOGO_LAYERS.handLeft, LOGO_LAYERS.handRight], signal),
  ]);

  const random = createRandom(24);
  const total = data.flower.length / 3;
  const color = new Color();
  const unit = ART_WIDTH / flowerArt.width; // stage units per pixel
  const core = { x: LOGO_CORE.x * flowerArt.width, y: LOGO_CORE.y * flowerArt.height };
  const { box } = flowerArt;
  const radius = Math.max(box.x1 - box.x0, box.y1 - box.y0) / 2;

  for (let i = 0; i < total; i++) {
    if (i < data.flowerCount) {
      const { x, y } = samplePixel(flowerArt, random, color);
      const dx = x - core.x;
      const dy = y - core.y;
      const depth = (Math.hypot(dx, dy) / radius) ** 2 * 0.18; // a shallow bowl
      data.flower.set([dx * unit, -dy * unit, depth + (random() - 0.5) * 0.05], i * 3);
    } else {
      const { x, y } = samplePixel(handsArt, random, color);
      data.flower.set([ART_LEFT + x * unit, ART_TOP - y * unit, (random() - 0.5) * 0.05], i * 3);
    }
    data.flowerColor.set([color.r, color.g, color.b], i * 3);
  }

  // Hands never become the map: their map entries stay where they rest.
  const from = data.mapLoaded ? data.flowerCount : 0;
  for (let i = from; i < total; i++) {
    const offset = i < data.flowerCount ? FLOWER_CENTRE : { x: 0, y: 0 };
    data.map[i * 3] = (data.flower[i * 3] ?? 0) + offset.x;
    data.map[i * 3 + 1] = (data.flower[i * 3 + 1] ?? 0) + offset.y;
    data.map[i * 3 + 2] = data.flower[i * 3 + 2] ?? 0;
  }
  data.mapColor.set(data.flowerColor.subarray(from * 3), from * 3);
}

interface IndiaPoints {
  width: number;
  height: number;
  step: number;
  points: number[];
}

/** Fills the map arrays in place from public/data/india-points.json. */
export async function loadIndia(data: BloomData, signal: AbortSignal): Promise<void> {
  const response = await fetch('/data/india-points.json', { signal });
  if (!response.ok) throw new Error(`india-points.json: ${response.status}`);
  const { width, height, step, points } = (await response.json()) as IndiaPoints;

  const random = createRandom(1947);
  const count = data.flowerCount; // the hands fade away instead
  const base = points.length / 2;
  const color = new Color();
  for (let i = 0; i < count; i++) {
    // More particles than points: the extras scatter within a grid step of theirs.
    const at = i % base;
    const spread = i < base ? 0 : step * 0.6;
    const px = (points[at * 2] ?? 0) + (random() - 0.5) * spread;
    const py = (points[at * 2 + 1] ?? 0) + (random() - 0.5) * spread;
    data.map.set(
      [(px - width / 2) / (height / 2), 1 - py / (height / 2), (random() - 0.5) * 0.04],
      i * 3,
    );
    // Saffron in the north, ivory across the middle, green in the south.
    const t = py / height;
    if (t < 0.45) color.lerpColors(BAND.top, BAND.middle, t / 0.45);
    else color.lerpColors(BAND.middle, BAND.bottom, (t - 0.45) / 0.55);
    data.mapColor.set([color.r, color.g, color.b], i * 3);
  }
  data.mapLoaded = true;
}

/** A place on the map (INDIA_MAP viewBox units) in stage units. */
export function mapToStage(x: number, y: number): [x: number, y: number, z: number] {
  const half = INDIA_MAP.height / 2;
  return [(x - INDIA_MAP.width / 2) / half, 1 - y / half, 0.03];
}
