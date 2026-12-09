/**
 * Shared Lenis smooth-scroll options. The provider component (later phase) creates the
 * instance and syncs it with GSAP's ticker / ScrollTrigger.
 */
import type { LenisOptions } from 'lenis';

export const lenisOptions: LenisOptions = {
  duration: 1.1,
  smoothWheel: true,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
};
