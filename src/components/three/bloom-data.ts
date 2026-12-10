import { Color } from 'three';

import { PETALS, type PetalBand } from '@/components/brand/chakra-geometry';
import { INDIA_MAP } from '@/content/indiaMap';

/* Particle targets for BloomScene, in "stage" units: the stage square spans -1..1. */

const FLOWER_RADIUS = 0.78;
/** Petal geometry from chakra-geometry.ts: r 30 → 75, then a round cap of radius 7. */
const PETAL = { inner: 30, shoulder: 75, half: 7, tip: 82 };
const CORE_R = 30;
const PETAL_SHARE = 0.74;

/** Brighter than the flat brand colours: additive blending on navy swallows the flag green. */
const BAND: Record<PetalBand, Color> = {
  top: new Color('#FF9933'),
  middle: new Color('#FAF7F0'),
  bottom: new Color('#1FA813'),
};
const VIOLET = new Color('#7B6FC0');
const SPOKE = new Color('#4355E0');

/** Seeded, so every visit gets the same flower (and rendering stays pure). */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

/** A random point on a petal that points straight up. */
function petalPoint(random: () => number): [x: number, y: number] {
  const { inner, shoulder, half, tip } = PETAL;
  for (;;) {
    const r = inner + random() * (tip - inner);
    const x = (random() * 2 - 1) * half;
    const width =
      r < shoulder
        ? half * Math.sin((((r - inner) / (shoulder - inner)) * Math.PI) / 2) ** 0.8
        : Math.sqrt(Math.max(0, half ** 2 - (r - shoulder) ** 2));
    if (Math.abs(x) <= width) return [x, r];
  }
}

export interface BloomData {
  flower: Float32Array;
  flowerColor: Float32Array;
  map: Float32Array;
  mapColor: Float32Array;
  rand: Float32Array;
}

/** The flower. The map arrays start as copies of it, until india-points.json has loaded. */
export function createBloom(count: number): BloomData {
  const random = createRandom(24);
  const flower = new Float32Array(count * 3);
  const flowerColor = new Float32Array(count * 3);
  const rand = new Float32Array(count * 4);
  const scale = FLOWER_RADIUS / PETAL.tip;

  for (let i = 0; i < count; i++) {
    let x: number;
    let y: number;
    let color: Color;
    if (random() < PETAL_SHARE) {
      const petal = PETALS[Math.floor(random() * PETALS.length)]!;
      const [px, py] = petalPoint(random);
      const angle = (petal.rotation * Math.PI) / 180; // clockwise from 12 o'clock
      x = px * Math.cos(angle) + py * Math.sin(angle);
      y = py * Math.cos(angle) - px * Math.sin(angle);
      color = BAND[petal.band];
    } else {
      const r = Math.sqrt(random()) * CORE_R;
      const angle = random() * Math.PI * 2;
      x = r * Math.cos(angle);
      y = r * Math.sin(angle);
      // The 24 spokes show up as a second colour.
      color = Math.cos(angle * 24) > 0.6 && r > 6 ? SPOKE : VIOLET;
    }
    const depth = (Math.hypot(x, y) / PETAL.tip) ** 2 * 0.18; // a shallow bowl
    flower.set([x * scale, y * scale, depth + (random() - 0.5) * 0.05], i * 3);
    flowerColor.set([color.r, color.g, color.b], i * 3);
    rand.set([random(), random(), random(), random()], i * 4);
  }
  return { flower, flowerColor, map: flower.slice(), mapColor: flowerColor.slice(), rand };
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
  const count = data.map.length / 3;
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
}

/** A place on the map (INDIA_MAP viewBox units) in stage units. */
export function mapToStage(x: number, y: number): [x: number, y: number, z: number] {
  const half = INDIA_MAP.height / 2;
  return [(x - INDIA_MAP.width / 2) / half, 1 - y / half, 0.03];
}
