'use client';

import { gsap, ScrollTrigger } from './gsap';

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

/**
 * Calls `callback` once, when the top of `el` gets to `start` ('top 85%' = 85% of the way down the
 * screen) or is already past it. Returns a cancel.
 *
 * One-off reveals use this instead of ScrollTrigger's `once`: a trigger that removes itself while
 * ScrollTrigger is re-measuring crashes it, and whatever had not been revealed yet stays hidden.
 */
export function whenReached(el: Element | null, start: string, callback: () => void): () => void {
  if (!el) return () => {};
  if (typeof IntersectionObserver === 'undefined') {
    callback();
    return () => {};
  }
  const line = Number.parseFloat(start.split(' ')[1] ?? '85');
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting || e.boundingClientRect.bottom < 0)) return;
      observer.disconnect();
      callback();
    },
    { rootMargin: `0px 0px ${line - 100}% 0px` },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/** Runs `callback` once `el` is within `margin` of the screen. Returns a cancel. */
export function whenNear(el: Element | null, callback: () => void, margin = '60%'): () => void {
  if (!el) return () => {};
  if (typeof IntersectionObserver === 'undefined') {
    callback();
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      callback();
    },
    { rootMargin: `${margin} 0px` },
  );
  observer.observe(el);
  return () => observer.disconnect();
}

/** Runs `callback` when the main thread is free. Returns a cancel. */
export function whenIdle(callback: () => void): () => void {
  if (typeof requestIdleCallback === 'undefined') {
    const id = setTimeout(callback, 200); // Safari
    return () => clearTimeout(id);
  }
  const id = requestIdleCallback(callback, { timeout: 3000 });
  return () => cancelIdleCallback(id);
}

/*
 * Setting up every animation during hydration blocks the main thread for seconds on a phone
 * (measuring and splitting text forces layout). These two put it off. Both return { revert },
 * which must be called on cleanup: the work happens too late for useGSAP to capture it.
 */

/** For anything revealed by scrolling: sets up when `el` comes near the screen. */
export function createLazyMotion(el: Element | null, options: ResponsiveMotion) {
  let motion: gsap.MatchMedia | undefined;
  const cancel = whenNear(el, () => {
    motion = createResponsiveMotion(el, options);
  });
  return {
    revert: () => {
      cancel();
      motion?.revert();
    },
  };
}

/** For anything that must exist before the visitor gets there (pins change the page height). */
export function createIdleMotion(el: Element | null, options: ResponsiveMotion) {
  let motion: gsap.MatchMedia | undefined;
  const cancel = whenIdle(() => {
    motion = createResponsiveMotion(el, options);
    if (window.scrollY > 0) ScrollTrigger.refresh();
  });
  return {
    revert: () => {
      cancel();
      motion?.revert();
    },
  };
}
