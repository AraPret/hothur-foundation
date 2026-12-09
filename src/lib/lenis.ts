import type { LenisOptions } from 'lenis';

/** Height of the fixed header. Anchor jumps stop this far above their target. */
export const HEADER_OFFSET = 88;

/**
 * Lenis is for smooth scrolling only (master plan §7.1). It is driven by GSAP's ticker
 * (autoRaf: false), so ScrollTrigger and the scroll position update in the same frame.
 */
export const LENIS_OPTIONS = {
  lerp: 0.1,
  smoothWheel: true,
  syncTouch: false,
  autoRaf: false,
  // Same-page #anchor links scroll smoothly and stop below the header.
  anchors: { offset: -HEADER_OFFSET },
} satisfies LenisOptions;
