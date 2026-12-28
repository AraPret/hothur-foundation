'use client';

import { useRef } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { duration, gsapEase } from '@/lib/motion-tokens';

const R = 44;

/** A point on the circle, `turn` of the way round clockwise from the top. */
const point = (turn: number) => {
  const a = turn * 2 * Math.PI;
  return `${(Math.sin(a) * R).toFixed(3)} ${(-Math.cos(a) * R).toFixed(3)}`;
};

/**
 * A fraction as a circle divided into `denominator` equal parts, `numerator` of them filled ("1/3":
 * a third). The filled part fades up once as it is reached; nothing counts. Decorative
 * (aria-hidden): its caption and the statistic beside it are the text equivalent. The server HTML is
 * the filled circle.
 */
export function FractionCircle({
  numerator,
  denominator,
  className,
}: {
  numerator: number;
  denominator: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const parts = Math.min(Math.max(Math.round(denominator), 1), 24);
  const filled = Math.min(Math.max(Math.round(numerator), 0), parts);

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg) return;
      return createLazyMotion(svg, {
        desktop: () => {
          const tween = gsap.from(svg.querySelectorAll('[data-fraction-filled]'), {
            paused: true,
            opacity: 0,
            duration: duration.draw,
            ease: gsapEase.out,
            clearProps: 'opacity',
          });
          return whenReached(svg, 'top 75%', () => tween.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <svg
      ref={ref}
      viewBox="-50 -50 100 100"
      aria-hidden="true"
      focusable="false"
      data-fraction-circle=""
      data-parts={parts}
      className={cn('block h-auto w-full overflow-visible', className)}
    >
      {Array.from({ length: parts }, (_, i) => {
        const d = `M0 0 L${point(i / parts)} A${R} ${R} 0 0 1 ${point((i + 1) / parts)} Z`;
        return i < filled ? (
          <path
            key={i}
            d={d}
            data-fraction-part=""
            data-fraction-filled=""
            style={{ fill: 'var(--a2)', fillOpacity: 0.8 }}
          />
        ) : (
          <path
            key={i}
            d={d}
            data-fraction-part=""
            className="text-fg"
            fill="currentColor"
            fillOpacity={0.07}
          />
        );
      })}
      <g
        className="text-fg"
        stroke="currentColor"
        strokeOpacity={0.45}
        strokeWidth={0.8}
        fill="none"
      >
        <circle r={R} />
        {Array.from({ length: parts }, (_, i) => (
          <path key={i} d={`M0 0 L${point(i / parts)}`} />
        ))}
      </g>
    </svg>
  );
}
