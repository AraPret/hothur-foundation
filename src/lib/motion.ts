'use client';

import { gsap } from './gsap';

/** Breakpoints for responsive motion (match Tailwind's lg). */
export const MOTION_QUERIES = {
  isDesktop: '(min-width: 1024px)',
  isMobile: '(max-width: 1023px)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;

export type MotionConditions = Record<keyof typeof MOTION_QUERIES, boolean>;
type Handler = (context: gsap.Context, conditions: MotionConditions) => void | (() => void);

export interface ResponsiveMotion {
  /** Runs at ≥1024px without reduced motion. */
  desktop?: Handler;
  /** Runs below 1024px without reduced motion. Defaults to `desktop`. */
  mobile?: Handler;
  /**
   * Runs when the user prefers reduced motion; takes priority over desktop/mobile. Leave it out
   * to show the final state with no animation. Animations should use gsap.from()/fromTo() so the
   * natural DOM state is the final state.
   */
  reduced?: Handler;
}

/**
 * gsap.matchMedia() with the site's three conditions. GSAP reverts the active branch whenever a
 * condition changes (resize, or toggling reduced motion), so animations never leak across
 * breakpoints. Call it inside useGSAP; the returned MatchMedia is reverted with the context.
 */
export function createResponsiveMotion(
  scope: Element | string | object | null | undefined,
  { desktop, mobile = desktop, reduced }: ResponsiveMotion,
): gsap.MatchMedia {
  const mm = gsap.matchMedia(scope ?? undefined);
  mm.add(MOTION_QUERIES, (context) => {
    const conditions = context.conditions as MotionConditions;
    if (conditions.reduce) return reduced?.(context, conditions);
    if (conditions.isDesktop) return desktop?.(context, conditions);
    return mobile?.(context, conditions);
  });
  return mm;
}

/** Calls `callback` once, the first time `el` is at least a third on screen. Returns a cancel. */
export function whenVisible(el: Element | null, callback: () => void): () => void {
  if (!el) return () => {};
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      callback();
    },
    { threshold: 0.33 },
  );
  observer.observe(el);
  return () => observer.disconnect();
}
