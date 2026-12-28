'use client';

import { useRef } from 'react';

import { PETAL_PATH } from '@/components/brand/chakra-geometry';
import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached } from '@/lib/motion';
import { cn } from '@/lib/utils';

import type { Petal } from './child-marriage-parts';
import { duration, gsapEase } from '@/lib/motion-tokens';

/**
 * The things a child loses, from the content's `emphasis`, each a petal with its word below. A
 * `setApart` word (a harm, not a right: "under age labour") is an open, dashed outline with a short
 * note, so it never reads as one of the rights.
 *
 * `losing` (#loses): as the section is read past, the petals dim a little (scrubbed). The words never
 * dim: only the shapes. `restored` (#pattern): the rights petals in green and the harm in saffron,
 * coming back up once as they are reached. The server HTML is the full, undimmed state, so reduced
 * motion and no-JS show every petal at full strength.
 */
export function ChildhoodPetals({
  petals,
  variant,
  className,
}: {
  petals: Petal[];
  variant: 'losing' | 'restored';
  className?: string;
}) {
  const ref = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const list = ref.current;
      if (!list) return;
      return createLazyMotion(list, {
        desktop: () => {
          const shapes = list.querySelectorAll('[data-petal-shape]');
          if (variant === 'losing') {
            gsap.fromTo(
              shapes,
              { opacity: 1, scale: 1 },
              {
                opacity: 0.38,
                scale: 0.94,
                transformOrigin: '50% 100%',
                ease: gsapEase.linear,
                stagger: 0.08,
                scrollTrigger: { trigger: list, start: 'top 35%', end: 'bottom top', scrub: 0.6 },
              },
            );
            return;
          }
          const tween = gsap.from(shapes, {
            paused: true,
            opacity: 0.38,
            scale: 0.94,
            transformOrigin: '50% 100%',
            duration: duration.draw,
            ease: gsapEase.out,
            stagger: 0.12,
            clearProps: 'opacity,transform',
          });
          return whenReached(list, 'top 80%', () => tween.play());
        },
      }).revert;
    },
    { scope: ref, dependencies: [variant] },
  );

  return (
    <ul
      ref={ref}
      data-childhood-petals={variant}
      className={cn('grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4', className)}
    >
      {petals.map(({ word, apart }) => (
        <li
          key={word}
          data-petal-word={word}
          data-apart={apart ? '' : undefined}
          className="flex flex-col items-center gap-4 text-center"
        >
          <svg
            viewBox="-14 -88 28 62"
            aria-hidden="true"
            focusable="false"
            data-petal-shape=""
            className="h-24 w-auto overflow-visible md:h-28"
          >
            {apart ? (
              <path
                d={PETAL_PATH}
                fill="none"
                strokeWidth={1.4}
                strokeDasharray="3 3"
                strokeLinecap="round"
                style={{ stroke: variant === 'restored' ? 'var(--saffron)' : 'var(--fg-muted)' }}
              />
            ) : (
              <path
                d={PETAL_PATH}
                strokeWidth={1.2}
                style={{ fill: 'var(--green)', fillOpacity: 0.7, stroke: 'var(--green)' }}
              />
            )}
          </svg>
          <span className="flex flex-col gap-1">
            <span
              className={cn(
                'font-display text-[1.25rem] leading-tight font-semibold first-letter:uppercase md:text-h4',
                apart ? 'text-fg-muted' : 'text-fg',
              )}
            >
              {word}
            </span>
            {apart && (
              <span
                className={cn(
                  'text-small',
                  variant === 'restored' ? 'text-saffron' : 'text-fg-muted',
                )}
              >
                a harm, not a right
              </span>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
