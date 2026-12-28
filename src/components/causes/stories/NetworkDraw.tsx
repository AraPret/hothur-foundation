'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { duration } from '@/lib/motion-tokens';

/**
 * Draws a LineNetwork's `[data-network-line]` paths on once, a few at a time, as it is reached
 * (lines hidden on phones are skipped). The drawn network is the server HTML, so reduced motion
 * and no-JS show it. Decorative: the wrapper is aria-hidden.
 */
export function NetworkDraw({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const lines = [...el.querySelectorAll('[data-network-line]')].filter(
            (line) => line.getClientRects().length > 0,
          );
          if (lines.length === 0) return;
          const tween = gsap.from(lines, {
            paused: true,
            drawSVG: 0,
            duration: duration.draw,
            ease: 'power2.inOut',
            stagger: { amount: 1.2, from: 'random' },
          });
          return whenReached(el, 'top 80%', () => tween.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden="true" className={className}>
      {children}
    </div>
  );
}
