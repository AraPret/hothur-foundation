'use client';

import { useRef } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createResponsiveMotion } from '@/lib/motion';
import { gsapEase } from '@/lib/motion-tokens';

/**
 * A slim reading-progress bar under the header (it follows the header up when that hides), in the
 * cause's accent. Scrubbed by GSAP against the page element (`[data-cause-page]`), so it is
 * reverted with the page. It maps position rather than animating, so it also runs with reduced
 * motion. Decorative: the scrollbar already tells assistive tech where the reader is.
 */
export function CauseProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const bar = ref.current;
      const page = bar?.closest('[data-cause-page]');
      if (!bar || !page) return;
      const track = () => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: gsapEase.linear,
            scrollTrigger: { trigger: page, start: 'top top', end: 'bottom bottom', scrub: true },
          },
        );
      };
      const motion = createResponsiveMotion(bar, { desktop: track, reduced: track });
      return () => motion.revert();
    },
    { scope: ref },
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-header-visible z-40 h-[3px]"
    >
      <div
        ref={ref}
        data-cause-progress=""
        // An inline transform, not Tailwind's scale-x-0: that sets `scale`, which would multiply
        // with GSAP's transform and keep the bar at 0.
        style={{ transform: 'scaleX(0)' }}
        className="h-full origin-left bg-[linear-gradient(to_right,var(--a1),var(--a2))]"
      />
    </div>
  );
}
