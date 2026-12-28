'use client';

import { useRef } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { duration, gsapEase } from '@/lib/motion-tokens';

/**
 * The brand's teardrop petal (chakra-geometry's PETAL_PATH) left open: the outline stops short of
 * the core on one side, so each petal is a line that has come loose rather than a closed shape.
 */
const OPEN_PETAL = 'M0 -30 C4.5 -38 7 -55 7 -75 A7 7 0 0 0 -7 -75 C-7 -58 -5.5 -47 -3.2 -39';
const PETALS = 12;
/** The grid the petals come from: five lines each way, across the same square. */
const GRID = [-64, -32, 0, 32, 64];

/**
 * The way out: the grid of the middle of the page loosens and opens into petals. As it is reached
 * the grid's lines turn a little, drift apart and fade while twelve open petals draw outwards
 * around a small core, once. Decorative (aria-hidden). The final state, the open petals with the
 * grid gone, is the server HTML: reduced motion and no-JS show it. DrawSVG and opacity/transform
 * only.
 */
export function OpenPetals({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg) return;
      return createLazyMotion(svg, {
        desktop: () => {
          const lines = svg.querySelectorAll<SVGPathElement>('[data-open-grid] path');
          const tl = gsap.timeline({ paused: true });
          tl.fromTo(lines, { opacity: 0.5 }, { opacity: 0.5, duration: 0.3 })
            .to(
              lines,
              {
                opacity: 0,
                rotate: (i: number) => (i % 2 ? 1 : -1) * (14 + (i % 5) * 6),
                scale: 0.6,
                svgOrigin: '0 0',
                duration: duration.draw,
                ease: 'power2.inOut',
                stagger: 0.05,
              },
              0.3,
            )
            .from(
              svg.querySelectorAll('[data-open-petal]'),
              { drawSVG: 0, duration: duration.draw, ease: gsapEase.out, stagger: 0.08 },
              0.7,
            )
            .from(
              svg.querySelector('[data-open-core]'),
              { opacity: 0, scale: 0.6, svgOrigin: '0 0', duration: 1 },
              1.2,
            );
          return whenReached(svg, 'top 75%', () => tl.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      focusable="false"
      data-open-petals=""
      className={cn('h-auto w-full overflow-visible', className)}
    >
      {/* Final state: the grid has gone. */}
      <g data-open-grid="" fill="none" strokeWidth={0.6} style={{ stroke: 'var(--a1)' }}>
        {GRID.map((at) => (
          <path key={`v${at}`} d={`M${at} -80V80`} opacity={0} />
        ))}
        {GRID.map((at) => (
          <path key={`h${at}`} d={`M-80 ${at}H80`} opacity={0} />
        ))}
      </g>
      <g fill="none" strokeWidth={1.1} strokeLinecap="round" style={{ stroke: 'var(--a1)' }}>
        {Array.from({ length: PETALS }, (_, i) => (
          <path
            key={i}
            d={OPEN_PETAL}
            transform={`rotate(${i * (360 / PETALS)})`}
            data-open-petal=""
          />
        ))}
      </g>
      <circle
        data-open-core=""
        r={16}
        fill="none"
        strokeWidth={1.1}
        style={{ stroke: 'var(--a1)' }}
        strokeOpacity={0.7}
      />
    </svg>
  );
}
