'use client';

import Lenis, { type ScrollToOptions } from 'lenis';
import { usePathname } from 'next/navigation';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';

import { prefersReducedMotion, useReducedMotion } from '@/hooks/useReducedMotion';
import { gsap, ScrollTrigger } from '@/lib/gsap';
import { HEADER_OFFSET, LENIS_OPTIONS } from '@/lib/lenis';

/* -------------------------------------------------------------------------------------------------
 * The Lenis instance lives in a tiny external store, not React state: the GSAP ticker and the
 * route-change handler read it without re-rendering, and components that need it subscribe with
 * useSyncExternalStore.
 * -----------------------------------------------------------------------------------------------*/
let current: Lenis | null = null;
const listeners = new Set<() => void>();
const lenisStore = {
  get: () => current,
  set(next: Lenis | null) {
    current = next;
    listeners.forEach((l) => l());
  },
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};

type ScrollTarget = number | string | HTMLElement;

export interface LenisApi {
  /** The Lenis instance, or null when smooth scrolling is off (reduced motion / before mount). */
  lenis: Lenis | null;
  /** Freeze scrolling (e.g. while a modal or the mobile menu is open). */
  stop: () => void;
  start: () => void;
  /**
   * Scroll to a position, selector or element. Falls back to native scrolling when Lenis is off.
   * Element/selector targets stop HEADER_OFFSET px above the target by default.
   */
  scrollTo: (target: ScrollTarget, options?: ScrollToOptions) => void;
}

const LenisContext = createContext<Omit<LenisApi, 'lenis'> | null>(null);

function nativeScrollTo(target: ScrollTarget, options: ScrollToOptions = {}) {
  const behavior: ScrollBehavior = options.immediate || prefersReducedMotion() ? 'auto' : 'smooth';
  const offset = options.offset ?? -HEADER_OFFSET;
  if (typeof target === 'number') {
    window.scrollTo({ top: target + (options.offset ?? 0), behavior });
    return;
  }
  const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (!el) return;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + offset, behavior });
}

/**
 * Smooth scrolling for the whole page (master plan §7.1). Lenis only scrolls; GSAP's ticker drives
 * it, so ScrollTrigger updates in the same frame and nothing jitters. Turned off entirely
 * (native scroll) when the user prefers reduced motion.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const pathname = usePathname();

  useEffect(() => {
    // Read the media query directly too: during hydration `reduced` still holds the server value.
    if (reduced || prefersReducedMotion()) return;

    const lenis = new Lenis(LENIS_OPTIONS);
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    lenisStore.set(lenis);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      // Route groups each have a provider, and Next keeps the previous route mounted (hidden)
      // during navigation, so the new route's Lenis may already exist. Only undo global state
      // that is still ours.
      if (lenisStore.get() === lenis) {
        lenisStore.set(null);
        gsap.ticker.lagSmoothing(500, 33); // GSAP's defaults
      }
    };
  }, [reduced]);

  // Fonts change line lengths and section heights: re-measure once they have loaded.
  useEffect(() => {
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Sections that were skipped until near the screen (cv-auto) take their real height late, and
  // images load: re-measure when the page's height settles.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let height = document.body.offsetHeight;
    if (typeof ResizeObserver === 'undefined') return; // jsdom
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (document.body.offsetHeight === height) return;
        ScrollTrigger.refresh();
        height = document.body.offsetHeight; // after the refresh: pins add to it
      }, 200);
    });
    observer.observe(document.body);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  // New route: the page height changed, so re-measure Lenis and every ScrollTrigger.
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      lenisStore.get()?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  const api = useMemo<Omit<LenisApi, 'lenis'>>(
    () => ({
      stop: () => lenisStore.get()?.stop(),
      start: () => lenisStore.get()?.start(),
      scrollTo: (target, options = {}) => {
        const lenis = lenisStore.get();
        if (!lenis) return nativeScrollTo(target, options);
        lenis.scrollTo(target, {
          ...(typeof target === 'number' ? {} : { offset: -HEADER_OFFSET }),
          ...options,
        });
      },
    }),
    [],
  );

  return <LenisContext.Provider value={api}>{children}</LenisContext.Provider>;
}

/** Access smooth scrolling. Must be used inside <SmoothScrollProvider>. */
export function useLenis(): LenisApi {
  const api = useContext(LenisContext);
  if (!api) throw new Error('useLenis must be used inside <SmoothScrollProvider>');
  const lenis = useSyncExternalStore(lenisStore.subscribe, lenisStore.get, () => null);
  return { ...api, lenis };
}
