/**
 * Motion tokens (master plan §7.2). Mirrors the CSS custom properties in src/styles/globals.css.
 * Durations are in seconds (the unit GSAP and Motion both use).
 */

export const duration = {
  instant: 0.12,
  fast: 0.2,
  base: 0.4,
  slow: 0.7,
  cinematic: 1.2,
} as const;

/** Cubic-bezier control points, for Motion (`transition={{ ease: ease.easeOutExpo }}`). */
export const ease = {
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeInOutQuart: [0.76, 0, 0.24, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** The same curves under GSAP's names. */
export const gsapEase = {
  easeOutExpo: 'expo.out',
  easeInOutQuart: 'quart.inOut',
} as const satisfies Record<keyof typeof ease, string>;

export const spring = {
  type: 'spring',
  stiffness: 260,
  damping: 24,
} as const;

/** Stagger intervals in seconds. */
export const stagger = {
  letters: 0.04,
  words: 0.08,
  cards: 0.1,
} as const;

export type DurationToken = keyof typeof duration;
export type EaseToken = keyof typeof ease;
export type StaggerToken = keyof typeof stagger;
