'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { whenVisible } from '@/lib/motion';

/** Runs one soft gold sweep of light across its text when it comes into view (globals.css). */
export function LightSweep({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    return whenVisible(el, () => el?.setAttribute('data-swept', ''));
  }, []);
  return (
    <span ref={ref} className="light-sweep">
      {children}
    </span>
  );
}
