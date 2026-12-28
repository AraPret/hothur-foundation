'use client';

import { useRef } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { duration } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

/**
 * A thin ring filled to `percent`, once, slowly, as it scrolls into view. Decorative: the statistic
 * is always shown as text beside it. The filled ring is the server HTML, so reduced motion and
 * no-JS show it complete.
 */
export function FillRing({ percent, className }: { percent: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const filled = Math.min(Math.max(percent, 0), 100);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const tween = gsap.from(el.querySelector('[data-ring-fill]'), {
            paused: true,
            attr: { 'stroke-dasharray': '0 100' },
            duration: duration.linger,
            ease: 'power2.inOut',
          });
          return whenReached(el, 'top 75%', () => tween.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <div ref={ref} aria-hidden="true" className={cn('aspect-square', className)}>
      <svg viewBox="0 0 120 120" className="size-full -rotate-90 overflow-visible">
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="currentColor"
          strokeOpacity={0.18}
          strokeWidth={6}
          className="text-fg"
        />
        <circle
          data-ring-fill=""
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="var(--a1)"
          strokeWidth={6}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${filled} 100`}
        />
      </svg>
    </div>
  );
}
