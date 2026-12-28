'use client';

import { useRef } from 'react';

import { LEFT_HAND_PATH, RIGHT_HAND_PATH } from '@/components/brand/CuppedHands';
import { PETAL_PATH, PETALS } from '@/components/brand/chakra-geometry';
import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { duration, gsapEase } from '@/lib/motion-tokens';

/**
 * A simple shelter: a roof and walls drawn in one thin line around the brand's cupped hands, which
 * hold a small ring of chakra petals. Once the outline is complete, the `markers` (words from the
 * paragraph beside it, from the content's `emphasis`) come in one by one beneath it.
 *
 * Decorative (aria-hidden): the paragraph says all of it. The finished drawing is the server HTML,
 * so reduced motion and no-JS show it complete.
 */
export function ShelterOutline({
  markers,
  className,
}: {
  markers: readonly string[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const tl = gsap.timeline({ paused: true });
          tl.from(el.querySelectorAll('[data-shelter-line]'), {
            strokeDashoffset: 1,
            duration: duration.linger,
            ease: gsapEase.drift,
            stagger: 0.3,
          })
            .from(
              el.querySelectorAll('[data-shelter-hand]'),
              { strokeDashoffset: 1, duration: duration.linger, ease: gsapEase.drift },
              '-=1.2',
            )
            .from(
              el.querySelector('[data-shelter-petals]'),
              {
                opacity: 0,
                scale: 0.85,
                transformOrigin: '50% 50%',
                duration: duration.draw,
                ease: 'sine.out',
              },
              '-=0.6',
            )
            .from(
              el.querySelectorAll('[data-shelter-marker]'),
              { opacity: 0, y: 10, duration: 1, ease: gsapEase.out, stagger: 0.25 },
              '-=0.4',
            );
          return whenReached(el, 'top 75%', () => tl.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  const line = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.5,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: 0,
  };
  // No vector-effect here: with non-scaling-stroke, Chrome measures the dash against the screen
  // length instead of pathLength, and the outline is left unfinished.

  return (
    <div ref={ref} aria-hidden="true" className={cn('flex flex-col gap-8', className)}>
      <div className="relative isolate">
        <div className="absolute inset-[8%] -z-10 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--a1)_20%,transparent),transparent)]" />
        <svg viewBox="0 0 240 224" className="h-auto w-full overflow-visible text-fg/70">
          <path data-shelter-line="" d="M20 112 L120 24 L220 112" {...line} />
          <path data-shelter-line="" d="M44 92 V210 H196 V92" {...line} />
          <g transform="translate(60 126) scale(0.6)" className="text-[var(--a1)]">
            <path data-shelter-hand="" d={LEFT_HAND_PATH} {...line} strokeWidth={2.5} />
            <path data-shelter-hand="" d={RIGHT_HAND_PATH} {...line} strokeWidth={2.5} />
          </g>
          <g data-shelter-petals="" transform="translate(120 128) scale(0.22)">
            {PETALS.map(({ index, rotation }) => (
              <path
                key={index}
                d={PETAL_PATH}
                transform={`rotate(${rotation})`}
                fill="var(--a1)"
                fillOpacity={0.14}
                stroke="var(--a1)"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            ))}
          </g>
        </svg>
      </div>

      <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        {markers.map((marker) => (
          <li
            key={marker}
            data-shelter-marker=""
            className="flex items-center gap-3 rounded-pill border border-fg/15 bg-elevated px-4 py-2.5 text-small font-medium text-fg shadow-card"
          >
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-[var(--a1)]" />
            <span className="block first-letter:uppercase">{marker}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
