import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/utils';

export interface MarqueeProps {
  children: ReactNode;
  /** Scroll direction. Default 'left'. */
  direction?: 'left' | 'right';
  /** Seconds for one full loop. Default 40. */
  duration?: number;
  /** Space between items and between the two copies. Default '3rem'. */
  gap?: string;
  /** Repeat the children inside each copy (for short content). Default 1. */
  repeat?: number;
  className?: string;
  /** With reduced motion, wrap the items into a list instead of a row scrolled by hand. */
  wrapWhenStill?: boolean;
  /** Accessible name for the region, e.g. "Our partners". */
  label?: string;
}

/**
 * Infinite horizontal loop, done in CSS (a transform animation on the compositor, no JS per
 * frame). Two identical copies scroll by exactly 50%. The second copy is aria-hidden and inert,
 * so screen readers and keyboard users meet the content once. Pauses on hover and while anything
 * inside has focus. With reduced motion it stops and the row scrolls by hand instead.
 */
export function Marquee({
  children,
  direction = 'left',
  duration = 40,
  gap = '3rem',
  repeat = 1,
  className,
  wrapWhenStill = false,
  label,
}: MarqueeProps) {
  const copy = (hidden: boolean) => (
    <div
      className={cn(
        'flex shrink-0 items-center',
        wrapWhenStill && (hidden ? 'motion-reduce:hidden' : 'motion-reduce:shrink'),
      )}
      style={{ gap, paddingRight: gap }}
      {...(hidden ? { 'aria-hidden': true, inert: true } : {})}
    >
      {Array.from({ length: repeat }, (_, i) => (
        <div
          key={i}
          className={cn(
            'flex shrink-0 items-center',
            wrapWhenStill && 'motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-y-3!',
          )}
          style={{ gap }}
        >
          {children}
        </div>
      ))}
    </div>
  );

  return (
    <div
      role="region"
      aria-label={label}
      className={cn(
        'group overflow-hidden motion-reduce:overflow-x-auto',
        '[mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]',
        className,
      )}
      data-marquee=""
    >
      <div
        className={cn(
          'flex w-max animate-marquee motion-reduce:animate-none',
          wrapWhenStill && 'motion-reduce:w-auto motion-reduce:px-4 md:motion-reduce:px-16',
          'group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]',
        )}
        style={
          {
            animationDuration: `${duration}s`,
            animationDirection: direction === 'right' ? 'reverse' : 'normal',
          } as CSSProperties
        }
      >
        {copy(false)}
        {copy(true)}
      </div>
    </div>
  );
}
