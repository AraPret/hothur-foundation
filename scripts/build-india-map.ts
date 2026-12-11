/**
 * Builds the India map used by the Reach section. Run by hand; the output is committed.
 *
 *   node scripts/build-india-map.ts <ne_10m_admin_0_countries_ind.geojson>
 *
 * Source: Natural Earth (public domain), from
 * https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
 *
 * IMPORTANT: use the `_ind` (India point-of-view) file. The default Natural Earth file draws
 * de facto borders, which omit territory that Indian law requires maps of India to show.
 *
 * Writes:
 *   src/content/indiaMap.ts        the projection
 *   src/content/indiaPath.ts       simplified SVG outline
 *   public/data/india-points.json  points inside the outline, for the particle morph (≤ 60 KB)
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

type Point = [x: number, y: number];
type Ring = Point[];

const ROOT = join(import.meta.dirname, '..');
const HEIGHT = 1000; // viewBox units
const POINT_COUNT = 6000;
const TOLERANCE = 1.6; // outline simplification, viewBox units
const MIN_ISLAND_AREA = 4; // drop specks smaller than this from the SVG

const source = process.argv[2];
if (!source) throw new Error('Pass the path to ne_10m_admin_0_countries_ind.geojson');

interface Feature {
  properties: { ADM0_A3?: string; ADMIN?: string };
  geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: unknown };
}
const { features } = JSON.parse(readFileSync(source, 'utf8')) as { features: Feature[] };
const india = features.find((f) => f.properties.ADM0_A3 === 'IND');
if (!india) throw new Error('India not found in the file');

const polygons = (
  india.geometry.type === 'Polygon' ? [india.geometry.coordinates] : india.geometry.coordinates
) as Ring[][];

/* Equirectangular, scaled at the middle latitude so the shape is not stretched. */
const all = polygons.flat(2) as Point[];
const minLng = Math.min(...all.map((p) => p[0]));
const maxLng = Math.max(...all.map((p) => p[0]));
const minLat = Math.min(...all.map((p) => p[1]));
const maxLat = Math.max(...all.map((p) => p[1]));
const scaleY = HEIGHT / (maxLat - minLat);
const scaleX = scaleY * Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
const width = Math.round((maxLng - minLng) * scaleX);
const project = ([lng, lat]: Point): Point => [(lng - minLng) * scaleX, (maxLat - lat) * scaleY];

const projected = polygons.map((rings) => rings.map((ring) => ring.map(project)));

function area(ring: Ring): number {
  let sum = 0;
  ring.forEach(([x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length]!;
    sum += x * ny - nx * y;
  });
  return Math.abs(sum / 2);
}

/** Douglas–Peucker. */
function simplify(points: Ring, tolerance: number): Ring {
  if (points.length < 3) return points;
  const [ax, ay] = points[0]!;
  const [bx, by] = points.at(-1)!;
  const length = Math.hypot(bx - ax, by - ay);
  let worst = 0;
  let at = 0;
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i]!;
    const distance = length
      ? Math.abs((bx - ax) * (ay - py) - (ax - px) * (by - ay)) / length
      : Math.hypot(px - ax, py - ay);
    if (distance > worst) {
      worst = distance;
      at = i;
    }
  }
  if (worst <= tolerance) return [points[0]!, points.at(-1)!];
  return [
    ...simplify(points.slice(0, at + 1), tolerance).slice(0, -1),
    ...simplify(points.slice(at), tolerance),
  ];
}

const path = projected
  .map((rings) => rings[0]!)
  .filter((ring) => area(ring) >= MIN_ISLAND_AREA)
  .map((ring) => {
    const points = simplify(ring, area(ring) > 5000 ? TOLERANCE : 0.6);
    return `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`;
  })
  .join('');

/* Points inside, on a jittered grid so they cover the country evenly. */
function inside([x, y]: Point, rings: Ring[]): boolean {
  let hit = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i]!;
      const [xj, yj] = ring[j]!;
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
    }
  }
  return hit;
}

// Small seeded generator: the output must not change from run to run.
let seed = 2011;
function random(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
}

const boxes = projected.map((rings) => {
  const xs = rings[0]!.map((p) => p[0]);
  const ys = rings[0]!.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] as const;
});
const total = projected.reduce((sum, rings) => sum + area(rings[0]!), 0);
const step = Math.sqrt(total / POINT_COUNT);
const points: number[] = [];
for (let gy = 0; gy < HEIGHT; gy += step) {
  for (let gx = 0; gx < width; gx += step) {
    const p: Point = [gx + random() * step, gy + random() * step];
    const i = boxes.findIndex(
      ([x0, y0, x1, y1], n) =>
        p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1 && inside(p, projected[n]!),
    );
    if (i >= 0) points.push(Math.round(p[0]), Math.round(p[1]));
  }
}
// Every island gets at least one point, however small.
for (const rings of projected) {
  if (area(rings[0]!) < step * step) {
    points.push(Math.round(rings[0]![0]![0]), Math.round(rings[0]![0]![1]));
  }
}

const jsonPath = join(ROOT, 'public/data/india-points.json');
mkdirSync(join(ROOT, 'public/data'), { recursive: true });
writeFileSync(
  jsonPath,
  JSON.stringify({ width, height: HEIGHT, step: Math.round(step * 10) / 10, points }),
);

const n = (value: number) => Number(value.toFixed(4));
writeFileSync(
  join(ROOT, 'src/content/indiaMap.ts'),
  `/*
 * Generated by scripts/build-india-map.ts from Natural Earth's India point-of-view borders
 * (public domain). Do not edit by hand, and do not swap in another outline without checking that
 * it shows India's official boundaries.
 */

export const INDIA_MAP = { width: ${width}, height: ${HEIGHT} } as const;

/** Position of a place on the map, in viewBox units. */
export function projectIndia(lat: number, lng: number): { x: number; y: number } {
  return { x: (lng - ${n(minLng)}) * ${n(scaleX)}, y: (${n(maxLat)} - lat) * ${n(scaleY)} };
}
`,
);
writeFileSync(
  join(ROOT, 'src/content/indiaPath.ts'),
  `// Generated by scripts/build-india-map.ts: see indiaMap.ts.

// prettier-ignore
export const INDIA_PATH =
  '${path}';
`,
);

const size = statSync(jsonPath).size;
console.log(`map ${width}×${HEIGHT}, outline ${(path.length / 1024).toFixed(1)} KB`);
console.log(
  `bounds lng ${minLng.toFixed(2)}–${maxLng.toFixed(2)}, lat ${minLat.toFixed(2)}–${maxLat.toFixed(2)}`,
);
console.log(`points ${points.length / 2}, ${(size / 1024).toFixed(1)} KB`);
if (size > 60 * 1024) throw new Error('india-points.json is over 60 KB: lower POINT_COUNT');
