'use client';

import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';

import { MOTION_QUERIES } from '@/lib/motion';

const noop = () => () => {};

/** false in the server HTML and while hydrating, true once the page's script is running. */
export const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

/**
 * Lines drawn between words need the words' positions, which only the browser knows. Measures
 * `ref`'s element with `measure` (from 1024px up; below that, null) after hydration, after the
 * fonts load and whenever it changes size. Returns the result, kept only when it changed.
 */
export function useMeasured<T>(
  ref: RefObject<HTMLElement | null>,
  measure: (el: HTMLElement) => T | null,
): T | null {
  const [state, setState] = useState<{ key: string; value: T | null }>({ key: '', value: null });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const desktop = window.matchMedia(MOTION_QUERIES.isDesktop);
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const value = desktop.matches ? measure(el) : null;
        const key = JSON.stringify(value);
        setState((current) => (current.key === key ? current : { key, value }));
      });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    desktop.addEventListener('change', update);
    void document.fonts?.ready.then(update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      desktop.removeEventListener('change', update);
    };
  }, [ref, measure]);

  return state.value;
}

/** A point relative to `box`. */
export const relative = (box: DOMRect, x: number, y: number) => ({
  x: Math.round(x - box.left),
  y: Math.round(y - box.top),
});
