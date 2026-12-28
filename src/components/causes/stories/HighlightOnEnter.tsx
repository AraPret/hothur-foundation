'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { gsapEase } from '@/lib/motion-tokens';

/**
 * Marks the content's `emphasis` phrases (`[data-emphasis]`, from withEmphasis) with a soft accent
 * highlight that draws across each phrase once, in reading order, as the text arrives. The words
 * never change or move. The highlight is the CSS final state (`.cause-highlight` in globals.css),
 * so it is there without JavaScript and with reduced motion.
 */
export function HighlightOnEnter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const marks = el.querySelectorAll('[data-emphasis]');
          if (marks.length === 0) return;
          const tween = gsap.from(marks, {
            paused: true,
            backgroundSize: '0% 100%',
            duration: 0.9,
            ease: gsapEase.out,
            stagger: 0.22,
            delay: 0.35,
            clearProps: 'backgroundSize',
          });
          return whenReached(el, 'top 70%', () => tween.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn('cause-highlight', className)}>
      {children}
    </div>
  );
}
