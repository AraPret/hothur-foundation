'use client';

import { useRef } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion } from '@/lib/motion';
import { cn } from '@/lib/utils';

import { Bloom } from './Bloom';
import { duration, gsapEase } from '@/lib/motion-tokens';

/** The repeating pattern: nine evenly spaced lines, each in two halves that can come apart. */
const LINES = [-80, -60, -40, -20, 0, 20, 40, 60, 80];
const SPAN = 90;

/**
 * Breaking the pattern: while the first sentence (the stereotypes and norms) is read, a pattern of
 * identical parallel lines; as the next sentence (`trigger`, the Foundation's work) comes up the
 * lines part in the middle, turn away and fade, and the flower opens in their place. Scrubbed by the
 * scroll, never pinned. Decorative (aria-hidden). The server HTML is the end: the open flower, the
 * lines gone, which reduced motion and no-JS show.
 */
export function PatternBreak({ trigger, className }: { trigger: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const target = document.querySelector(trigger) ?? el;
          const halves = el.querySelectorAll<SVGPathElement>('[data-pattern-line]');
          const tl = gsap.timeline({
            scrollTrigger: { trigger: target, start: 'top 88%', end: 'top 42%', scrub: 0.6 },
          });
          tl.fromTo(halves, { opacity: 0.6 }, { opacity: 0.6, duration: duration.fast });
          // Each half turns about its outer end, away from the middle where the line parts.
          halves.forEach((half, i) => {
            const y = LINES[Math.floor(i / 2)] ?? 0;
            tl.fromTo(
              half,
              { rotate: 0, opacity: 0.6 },
              {
                rotate: (i % 2 ? 1 : -1) * (10 + (Math.floor(i / 2) % 3) * 5),
                svgOrigin: `${i % 2 ? SPAN : -SPAN} ${y}`,
                opacity: 0,
                duration: 1,
                ease: 'power1.in',
              },
              0.2 + i * 0.03,
            );
          });
          // The flower opens where the lines were: it grows a little as a whole (a plain box
          // transform on its <svg>) while its petals come in one by one.
          const bloom = el.querySelector('svg[data-bloom]');
          tl.fromTo(
            bloom,
            { scale: 0.7 },
            {
              scale: 1,
              transformOrigin: '50% 50%',
              duration: duration.cinematic,
              ease: gsapEase.out,
            },
            0.75,
          )
            .fromTo(
              el.querySelectorAll('[data-bloom-petal]'),
              { opacity: 0 },
              { opacity: 1, duration: 0.5, ease: 'power1.out', stagger: 0.06 },
              0.75,
            )
            .fromTo(
              el.querySelector('[data-bloom-core]'),
              { opacity: 0 },
              { opacity: 1, duration: 0.6 },
              0.9,
            );
        },
      }).revert;
    },
    { scope: ref, dependencies: [trigger] },
  );

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-pattern-break=""
      className={cn('relative aspect-square', className)}
    >
      <svg
        viewBox="-100 -100 200 200"
        focusable="false"
        className="absolute inset-0 size-full overflow-visible"
      >
        {/* Final state: the pattern has gone. */}
        <g
          fill="none"
          strokeWidth={1.4}
          strokeLinecap="round"
          className="text-fg"
          stroke="currentColor"
        >
          {LINES.flatMap((y) => [
            <path key={`l${y}`} d={`M${-SPAN} ${y}H0`} data-pattern-line="" opacity={0} />,
            <path key={`r${y}`} d={`M0 ${y}H${SPAN}`} data-pattern-line="" opacity={0} />,
          ])}
        </g>
      </svg>
      <Bloom className="relative" />
    </div>
  );
}
