'use client';

import { useRef } from 'react';

import { gsap, useGSAP } from '@/lib/gsap';
import { createLazyMotion, whenReached, whenVisible } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface CounterProps {
  value: number;
  prefix?: string;
  /** e.g. '+', 'M+', '%'. */
  suffix?: string;
  decimals?: number;
  /**
   * indian = 12,34,567 (en-IN) · international = 1,234,567 (en-US) · plain = 1234567 (years).
   * Default indian.
   */
  format?: 'indian' | 'international' | 'plain';
  /** Count duration in seconds. Default 2. */
  duration?: number;
  start?: string;
  /**
   * scroll = when it reaches `start` (default) · visible = when it is actually on screen, which
   * also works inside horizontal scrollers.
   */
  trigger?: 'scroll' | 'visible';
  /** false = show the final value without counting (e.g. an ordinal such as "3rd"). Default true. */
  animate?: boolean;
  className?: string;
  prefixClassName?: string;
  /** Classes for a "+" in the suffix. */
  plusClassName?: string;
}

export function formatCount(
  n: number,
  { decimals = 0, format = 'indian' }: Pick<CounterProps, 'decimals' | 'format'> = {},
) {
  return new Intl.NumberFormat(format === 'indian' ? 'en-IN' : 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: format !== 'plain',
  }).format(n);
}

/**
 * Counts from 0 to `value` when it scrolls into view. The server HTML contains the final value,
 * so it works for SEO and without JS. Screen readers always get the final value (visually hidden
 * text); the animated digits are aria-hidden. With reduced motion the final value just stays.
 */
export function Counter({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  format = 'indian',
  duration = 2,
  start = 'top 90%',
  trigger = 'scroll',
  animate = true,
  className,
  prefixClassName,
  plusClassName,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const digitsRef = useRef<HTMLSpanElement>(null);
  const final = formatCount(value, { decimals, format });

  useGSAP(
    () => {
      const digits = digitsRef.current;
      if (!digits || !animate) return;
      return createLazyMotion(ref.current, {
        desktop: () => {
          const state = { n: 0 };
          const render = () => {
            digits.textContent = formatCount(state.n, { decimals, format });
          };
          render();
          const tween = gsap.to(state, {
            paused: true,
            n: value,
            duration,
            ease: 'expo.out',
            onUpdate: render,
          });
          const play = () => tween.play();
          const stop =
            trigger === 'visible'
              ? whenVisible(ref.current, play)
              : whenReached(ref.current, start, play);
          // If the branch is reverted (e.g. reduced motion turned on), show the final value again.
          return () => {
            stop();
            digits.textContent = final;
          };
        },
      }).revert;
    },
    {
      scope: ref,
      dependencies: [value, decimals, format, duration, start, trigger, final, animate],
      revertOnUpdate: true,
    },
  );

  return (
    <span ref={ref} className={cn('tabular-nums', className)} data-counter="">
      <span className="sr-only">{`${prefix}${final}${suffix}`}</span>
      <span aria-hidden="true">
        {prefix && <span className={prefixClassName}>{prefix}</span>}
        <span ref={digitsRef}>{final}</span>
        {suffix.replace('+', '')}
        {suffix.includes('+') && <span className={plusClassName}>+</span>}
      </span>
    </span>
  );
}
