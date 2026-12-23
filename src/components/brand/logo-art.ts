import layout from './logo-layout.json';

/*
 * The logo artwork (cupped hands holding the tricolour flower), cut from the original by
 * scripts/extract-logo.ts into layers that share one canvas, so they stack exactly.
 */

export const LOGO_LAYERS = {
  flower: '/brand/logo-flower.webp',
  handLeft: '/brand/logo-hand-left.webp',
  handRight: '/brand/logo-hand-right.webp',
  /** The flower alone, square, centred on its core (not on the shared canvas). */
  flowerMark: '/brand/logo-flower-mark.webp',
} as const;

/** The layers' canvas, in px. */
export const LOGO_CANVAS = { width: layout.width, height: layout.height } as const;
export const LOGO_ASPECT = layout.width / layout.height;
/** Centre of the flower's violet core, as fractions of the canvas. */
export const LOGO_CORE = layout.core;

/**
 * The logo in the Reach section's square stage, as fractions of its side: centred, this tall,
 * this far from the top. ReachSection places the images with it; bloom-data the particles.
 */
export const REACH_ART = { height: 0.84, top: 0.06 } as const;
