/**
 * Geometry and colours of the 24-petal chakra flower (master plan §3.5), with no React and no
 * path aliases. The <ChakraFlower> component and scripts/trim-logo.ts (placeholder icons) both
 * import it.
 *
 * Coordinate system: viewBox "-100 -100 200 200", centred on the origin. A petal is drawn pointing
 * straight up, then rotated clockwise by i * 15deg.
 */

export const PETAL_COUNT = 24;
export const PETAL_STEP_DEG = 360 / PETAL_COUNT; // 15
export const VIEWBOX = '-100 -100 200 200';

/** Teardrop petal: narrow at the core (r=30), rounded tip at r≈82; petals separate towards the tips. */
export const PETAL_PATH = 'M0 -30 C4.5 -38 7 -55 7 -75 A7 7 0 0 0 -7 -75 C-7 -55 -4.5 -38 0 -30 Z';

export const CORE_RADIUS = 31;
export const HUB_RADIUS = 4.5;
export const SPOKE_INNER = 6;
export const SPOKE_OUTER = 28;

export const CHAKRA_COLORS = {
  saffron: '#FF9933',
  ivory: '#FAF7F0',
  ivoryStroke: '#E9E4D8',
  green: '#138808',
  coreInner: '#7B6FC0',
  coreOuter: '#5B4FB0',
  spoke: '#1E2A8A',
} as const;

export type PetalBand = 'top' | 'middle' | 'bottom';

/**
 * The colour band comes from where the petal points, not from its index. The flower is split into
 * equal horizontal thirds, like the flag: saffron on top, ivory in the middle, green at the bottom.
 * With 24 petals that is 9 saffron, 6 ivory and 9 green.
 */
export function petalBand(index: number): PetalBand {
  const theta = (index * PETAL_STEP_DEG * Math.PI) / 180; // clockwise from 12 o'clock
  const up = Math.cos(theta); // +1 straight up, -1 straight down
  if (up > 1 / 3) return 'top';
  if (up < -1 / 3) return 'bottom';
  return 'middle';
}

export const BAND_FILL: Record<PetalBand, string> = {
  top: CHAKRA_COLORS.saffron,
  middle: CHAKRA_COLORS.ivory,
  bottom: CHAKRA_COLORS.green,
};

export const PETALS = Array.from({ length: PETAL_COUNT }, (_, index) => ({
  index,
  rotation: index * PETAL_STEP_DEG,
  band: petalBand(index),
}));

/** Static SVG markup of the full-colour flower (used to rasterise placeholder icons). */
export function chakraFlowerSvg(size = 512, background?: string, padding = 0): string {
  const c = CHAKRA_COLORS;
  const scale = 1 - padding * 2;
  const petals = PETALS.map(
    (p) =>
      `<path d="${PETAL_PATH}" transform="rotate(${p.rotation})" fill="${BAND_FILL[p.band]}"` +
      (p.band === 'middle' ? ` stroke="${c.ivoryStroke}" stroke-width="1"` : '') +
      ' />',
  ).join('');
  const spokes = PETALS.map(
    (p) =>
      `<line x1="0" y1="${-SPOKE_INNER}" x2="0" y2="${-SPOKE_OUTER}" transform="rotate(${p.rotation})" />`,
  ).join('');
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="${VIEWBOX}">`,
    `<defs><radialGradient id="core" cx="0" cy="0" r="${CORE_RADIUS}" gradientUnits="userSpaceOnUse">`,
    `<stop offset="0" stop-color="${c.coreInner}"/><stop offset="1" stop-color="${c.coreOuter}"/>`,
    '</radialGradient></defs>',
    background ? `<rect x="-100" y="-100" width="200" height="200" fill="${background}"/>` : '',
    `<g transform="scale(${scale})">`,
    petals,
    `<circle r="${CORE_RADIUS}" fill="url(#core)"/>`,
    `<g stroke="${c.spoke}" stroke-opacity="0.6" stroke-width="1.4" stroke-linecap="round">${spokes}</g>`,
    `<circle r="${HUB_RADIUS}" fill="${c.spoke}"/>`,
    '</g></svg>',
  ].join('');
}
