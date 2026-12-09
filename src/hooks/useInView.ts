'use client';

import { useCallback, useEffect, useState } from 'react';

export interface UseInViewOptions {
  rootMargin?: string;
  threshold?: number | number[];
  /** Stop observing after the first time the element enters the viewport. */
  once?: boolean;
  /** Value before the observer reports (and on the server). Default false. */
  initial?: boolean;
}

/**
 * IntersectionObserver helper. Returns a callback ref and whether the element is in view.
 *
 *   const { ref, inView } = useInView({ rootMargin: '200px' });
 *   <div ref={ref}>…</div>
 */
export function useInView<T extends Element = HTMLDivElement>({
  rootMargin = '0px',
  threshold = 0,
  once = false,
  initial = false,
}: UseInViewOptions = {}) {
  const [element, setElement] = useState<T | null>(null);
  const [inView, setInView] = useState(initial);
  const thresholdKey = Array.isArray(threshold) ? threshold.join(',') : String(threshold);

  const ref = useCallback((node: T | null) => setElement(node), []);

  useEffect(() => {
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting && once) observer.disconnect();
      },
      { rootMargin, threshold: thresholdKey.split(',').map(Number) },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [element, rootMargin, thresholdKey, once]);

  return { ref, inView };
}
