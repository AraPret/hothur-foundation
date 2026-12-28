'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { ACCENT } from '../accent';
import { gsapEase } from '@/lib/motion-tokens';

/**
 * Text beside a thin line that draws downwards as it is read, from muted violet to warm saffron:
 * the long way through recovery, without inventing its stages. The line is scrubbed by the scroll
 * position (no pinning). Its final state, drawn in full, is the server HTML: reduced motion and
 * no-JS show the whole line.
 */
export function RecoveryLine({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: 'top 70%', end: 'bottom 60%', scrub: 0.6 },
          });
          tl.fromTo(
            el.querySelector('[data-line-fill]'),
            { scaleY: 0 },
            { scaleY: 1, ease: gsapEase.linear, duration: 1 },
          ).fromTo(
            el.querySelector('[data-line-end]'),
            { opacity: 0, scale: 0.4 },
            { opacity: 1, scale: 1, ease: gsapEase.linear, duration: 0.12 },
            '>-0.08',
          );
        },
      }).revert;
    },
    { scope: ref },
  );

  const [violet] = ACCENT.violet;
  const [saffron] = ACCENT.saffron;

  return (
    <div ref={ref} className={cn('grid grid-cols-[auto_1fr] gap-6 md:gap-10', className)}>
      <div aria-hidden="true" className="relative my-2 w-0.5 rounded-full bg-fg/12">
        <div
          data-line-fill=""
          className="absolute inset-0 origin-top rounded-full"
          style={{
            backgroundImage: `linear-gradient(to bottom, color-mix(in srgb, ${violet} 55%, transparent), ${violet} 30%, ${saffron})`,
          }}
        />
        <span
          data-line-end=""
          className="absolute -bottom-1.5 left-1/2 size-3 -translate-x-1/2 rounded-full"
          style={{ background: saffron, boxShadow: `0 0 18px ${saffron}` }}
        />
      </div>
      <div className="flex max-w-[66ch] flex-col gap-6">{children}</div>
    </div>
  );
}
