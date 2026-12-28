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
  /** An outline drawing or a figure filling in (cause page artwork). */
  draw: 1.4,
  /** A photo or large shape settling in slowly. */
  linger: 2.2,
  /** Slow ambient movement: lines opening, the hero settling. */
  ambient: 2.6,
} as const;

/** Cubic-bezier control points, for Motion (`transition={{ ease: ease.easeOutExpo }}`). */
export const ease = {
  easeOutExpo: [0.16, 1, 0.3, 1],
  easeInOutQuart: [0.76, 0, 0.24, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;

/** The same curves under GSAP's names, plus the GSAP-only curves the cause pages share. */
export const gsapEase = {
  easeOutExpo: 'expo.out',
  easeInOutQuart: 'quart.inOut',
  /** Default settle for reveals and fills. */
  out: 'power2.out',
  /** Slow drift for ambient movement. */
  drift: 'sine.inOut',
  /** Scroll-scrubbed timelines: the scroll itself is the easing. */
  linear: 'none',
} as const satisfies Record<keyof typeof ease, string> & Record<string, string>;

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
