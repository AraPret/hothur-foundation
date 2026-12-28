'use client';

import { useId, useRef, type PointerEvent } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { duration, gsapEase } from '@/lib/motion-tokens';

const CELL = 10;
const RADIUS = 2.7;

/** Columns for `count` dots: a near-exact rectangle about 1.6 times wider than tall. */
export function gridColumns(count: number) {
  const ideal = Math.round(Math.sqrt(count * 1.6));
  for (let d = 0; d <= 3; d++) {
    for (const cols of [ideal + d, ideal - d]) {
      if (cols > 0 && count % cols === 0) return cols;
    }
  }
  return Math.max(1, ideal);
}

/**
 * "`lit` out of `total`" as a tidy grid of `total` dots, one SVG with plain circles (no element per
 * dot in React's tree of components, no tab stops). As it is reached the dots appear in a quick soft
 * wave, then all but the lit ones dim. The final state (dimmed dots, lit ones in the accent) is the
 * server HTML, so reduced motion and no-JS show the finished grid.
 *
 * Decorative (aria-hidden): the statistics beside it carry the meaning in text. With a mouse, a
 * small ring follows the pointer from dot to dot; it adds nothing that is not already there.
 */
export function ConvictionGrid({
  total,
  lit,
  className,
}: {
  total: number;
  lit: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const glowId = `glow-${useId().replace(/:/g, '')}`;

  const count = Math.min(Math.max(Math.round(total), 1), 600);
  const litCount = Math.min(Math.max(Math.round(lit), 0), count);
  const cols = gridColumns(count);
  const rows = Math.ceil(count / cols);
  // The lit dots sit right of centre, a little below the middle row: easy to find, not a corner.
  const firstLit = Math.min(
    Math.floor(rows / 2) * cols + Math.floor(cols * 0.68),
    count - litCount,
  );
  const isLit = (i: number) => i >= firstLit && i < firstLit + litCount;
  const centre = (i: number) => ({
    cx: (i % cols) * CELL + CELL / 2,
    cy: Math.floor(i / cols) * CELL + CELL / 2,
  });

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg) return;
      return createLazyMotion(svg, {
        desktop: () => {
          const accent = getComputedStyle(svg).getPropertyValue('--a1').trim() || '#FF9933';
          const tl = gsap.timeline({ paused: true });
          tl.from(svg.querySelectorAll('[data-dot]'), {
            opacity: 0,
            scale: 0.2,
            transformOrigin: '50% 50%',
            duration: 0.6,
            ease: gsapEase.out,
            stagger: { grid: [rows, cols], from: 'start', amount: 1.1 },
            clearProps: 'opacity,transform',
          })
            .from(
              svg.querySelectorAll('[data-dot-dim]'),
              {
                fill: accent,
                fillOpacity: 1,
                duration: 1.1,
                ease: 'power2.inOut',
                clearProps: 'fill,fillOpacity',
              },
              '+=0.25',
            )
            .from(
              svg.querySelectorAll('[data-dot-glow]'),
              {
                opacity: 0,
                scale: 0.3,
                transformOrigin: '50% 50%',
                duration: duration.draw,
                ease: gsapEase.out,
              },
              '<0.3',
            );
          return whenReached(svg, 'top 75%', () => tl.play());
        },
      }).revert;
    },
    { scope: ref, dependencies: [count, litCount] },
  );

  // Pointer polish (mouse only, so nothing depends on hover): ring the dot under the pointer.
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const svg = ref.current;
    const marker = ring.current;
    if (!svg || !marker || event.pointerType !== 'mouse') return;
    const box = svg.getBoundingClientRect();
    const col = Math.floor(((event.clientX - box.left) / box.width) * cols);
    const row = Math.floor(((event.clientY - box.top) / box.height) * rows);
    const i = row * cols + col;
    if (col < 0 || col >= cols || row < 0 || i >= count) {
      marker.style.opacity = '0';
      return;
    }
    const { cx, cy } = centre(i);
    marker.setAttribute('cx', String(cx));
    marker.setAttribute('cy', String(cy));
    marker.style.opacity = '1';
  };
  const onPointerLeave = () => {
    if (ring.current) ring.current.style.opacity = '0';
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
      aria-hidden="true"
      focusable="false"
      data-conviction-grid=""
      data-total={count}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn('block h-auto w-full overflow-visible', className)}
    >
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" style={{ stopColor: 'var(--a1)', stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: 'var(--a1)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      {Array.from({ length: litCount }, (_, k) => (
        <circle
          key={k}
          data-dot-glow=""
          {...centre(firstLit + k)}
          r={CELL * 1.1}
          fill={`url(#${glowId})`}
        />
      ))}
      {/* Row by row, in reading order: the wave's grid stagger relies on it. */}
      <g className="text-fg" fill="currentColor" fillOpacity={0.28}>
        {Array.from({ length: count }, (_, i) =>
          isLit(i) ? (
            <circle
              key={i}
              data-dot=""
              data-dot-lit=""
              {...centre(i)}
              r={RADIUS}
              style={{ fill: 'var(--a1)', fillOpacity: 1 }}
            />
          ) : (
            <circle key={i} data-dot="" data-dot-dim="" {...centre(i)} r={RADIUS} />
          ),
        )}
      </g>
      <circle
        ref={ring}
        r={RADIUS + 1.8}
        fill="none"
        strokeWidth={0.8}
        style={{ stroke: 'var(--a1)', opacity: 0 }}
        className="pointer-events-none transition-opacity duration-200"
      />
    </svg>
  );
}
