'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { duration, gsapEase } from '@/lib/motion-tokens';

/**
 * Text between two thin lines that start close together and short, then slowly open outward
 * as the text arrives: restricted movement easing, with nothing violent shown. Plays once. The
 * lines' final position (full width, apart) is the server HTML, so reduced motion and no-JS show
 * them open. Decorative.
 */
export function OpeningLines({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const top = el.querySelector('[data-line="top"]');
          const bottom = el.querySelector('[data-line="bottom"]');
          const tl = gsap.timeline({
            paused: true,
            defaults: { duration: duration.ambient, ease: gsapEase.drift },
          });
          tl.from([top, bottom], { scaleX: 0.18, opacity: 0.4 }, 0)
            .from(top, { y: 28 }, 0)
            .from(bottom, { y: -28 }, 0);
          return whenReached(el, 'top 80%', () => tl.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  const line = 'absolute inset-x-0 h-px origin-center bg-fg/35';

  return (
    <div ref={ref} className={cn('relative py-10 md:py-14', className)}>
      <span aria-hidden="true" data-line="top" className={cn(line, 'top-0')} />
      {children}
      <span aria-hidden="true" data-line="bottom" className={cn(line, 'bottom-0')} />
    </div>
  );
}
