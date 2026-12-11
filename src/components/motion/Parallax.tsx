'use client';

import { useRef, type ReactNode } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface ParallaxProps {
  children: ReactNode;
  /** Travel as a percentage of the element's height: moves from +speed% to −speed%. Default 10. */
  speed?: number;
  /** Also run below 1024px. Default false: parallax is a desktop nicety. */
  mobile?: boolean;
  className?: string;
}

/**
 * Moves the content against the scroll while it crosses the viewport (scrubbed). The outer
 * element is the trigger and stays still; only the inner element moves, so the trigger bounds
 * stay stable.
 */
export function Parallax({ children, speed = 10, mobile = false, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const outer = ref.current;
      const inner = innerRef.current;
      if (!outer || !inner) return;
      const animate = () => {
        gsap.fromTo(
          inner,
          { yPercent: speed },
          {
            yPercent: -speed,
            ease: 'none',
            scrollTrigger: { trigger: outer, start: 'top bottom', end: 'bottom top', scrub: true },
          },
        );
      };
      return createLazyMotion(outer, { desktop: animate, mobile: mobile ? animate : () => {} })
        .revert;
    },
    { scope: ref, dependencies: [speed, mobile], revertOnUpdate: true },
  );

  return (
    <div ref={ref} className={cn('relative', className)} data-parallax="">
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
