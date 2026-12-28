'use client';

import { useId, useRef } from 'react';

import { PETAL_PATH } from '@/components/brand/chakra-geometry';
import type { Stat } from '@/content/types';
import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { duration, gsapEase } from '@/lib/motion-tokens';
import { cn } from '@/lib/utils';

/** The petal shape, cropped to itself (it points up from y −30 to −82). */
const PETAL_VIEWBOX = '-9 -84 18 56';

/**
 * "1 in N" as N identical petals, the first of which lights up as it scrolls into view. The
 * figure's caption is its text equivalent (the statistic, its label and source); the petals are
 * decorative. The lit petal is the natural DOM state, so reduced motion and no-JS show it lit.
 */
export function OneInThree({
  stat,
  lit = 'first',
  caption = true,
  className,
}: {
  stat: Stat;
  /** Which petal lights up: the first ("1 in 3") or the last ("every third"). */
  lit?: 'first' | 'last';
  /**
   * false = no caption: the petals are decorative and the statistic is shown beside them (as a
   * StatItem) instead. The figure then has no role of its own.
   */
  caption?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const id = useId().replace(/:/g, '');
  const count = Math.min(Math.max(Math.round(stat.value), 2), 10);
  const litIndex = lit === 'last' ? count - 1 : 0;
  const Tag = caption ? 'figure' : 'div';

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      return createLazyMotion(el, {
        desktop: () => {
          const tl = gsap.timeline({ paused: true, defaults: { ease: gsapEase.easeOutExpo } });
          tl.from(el.querySelectorAll('[data-petal-shape]'), {
            opacity: 0,
            y: 12,
            duration: duration.slow,
            stagger: 0.12,
          })
            .from(
              el.querySelector('[data-petal-lit]'),
              { opacity: 0, duration: duration.cinematic, ease: 'power2.inOut' },
              '+=0.15',
            )
            .from(
              el.querySelector('[data-petal-glow]'),
              { opacity: 0, scale: 0.6, duration: duration.cinematic, ease: gsapEase.out },
              '<',
            );
          return whenReached(el, 'top 70%', () => tl.play());
        },
      }).revert;
    },
    { scope: ref },
  );

  return (
    <Tag
      ref={ref as React.Ref<never>}
      aria-labelledby={caption ? `${id}-caption` : undefined}
      aria-hidden={caption ? undefined : true}
      className={cn(
        caption
          ? 'flex flex-col gap-8 overflow-clip rounded-panel border bg-elevated p-8 shadow-card glow-inner md:p-10'
          : 'flex flex-col py-4',
        className,
      )}
    >
      <div aria-hidden="true" className="flex items-end justify-center gap-5 sm:gap-8">
        {Array.from({ length: count }, (_, i) => (
          <div key={i} data-petal-shape="" className="relative w-12 sm:w-16">
            {i === litIndex && (
              <div
                data-petal-glow=""
                className="absolute inset-[-60%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--a1)_40%,transparent),transparent)]"
              />
            )}
            <svg viewBox={PETAL_VIEWBOX} className="relative block h-auto w-full overflow-visible">
              <defs>
                <linearGradient id={`${id}-lit`} x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0" stopColor="var(--a2)" />
                  <stop offset="1" stopColor="var(--a1)" />
                </linearGradient>
              </defs>
              <path
                d={PETAL_PATH}
                fill="none"
                stroke="currentColor"
                strokeOpacity={0.35}
                strokeWidth={1.25}
                vectorEffect="non-scaling-stroke"
                className="text-fg"
              />
              {i === litIndex && <path data-petal-lit="" d={PETAL_PATH} fill={`url(#${id}-lit)`} />}
            </svg>
          </div>
        ))}
      </div>
      {caption && (
        <figcaption id={`${id}-caption`} className="flex flex-col gap-2 text-center">
          <span className="font-display text-h1 font-semibold text-accent-fg">{stat.display}</span>
          <span className="text-body text-fg">{stat.label}</span>
          {stat.source && <span className="text-small text-fg-muted">Source: {stat.source}</span>}
        </figcaption>
      )}
    </Tag>
  );
}
