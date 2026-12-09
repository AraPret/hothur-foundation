import { useId, type Ref } from 'react';

import { cn } from '@/lib/utils';

/*
 * Two cupped hands from the logo, simplified to line art. The left hand is drawn once and the right
 * hand is its mirror around x = 100, so both stay symmetrical.
 * viewBox 0 0 200 130. Every path is absolute M/C/L only, so mirroring just maps x → 200 − x.
 */
const WIDTH = 200;

/**
 * Closed outline, starting at the centre seam: heel of the hand → outer edge → thumb → a rim of
 * four fingertips → little-finger edge back down the seam where the two hands meet.
 */
const LEFT_CONTOUR =
  'M100 124 C72 126 42 114 27 94 C16 80 11 64 14 50 C15 42 23 38 29 43 ' +
  'C34 48 38 55 42 61 C42 55 50 51 54 57 C56 53 64 53 66 59 C68 56 76 57 78 63 ' +
  'C80 61 90 63 92 69 C96 76 99 96 100 124 Z';

/** Finger separations, thumb crease and palm crease (open strokes). */
const LEFT_DETAILS =
  'M54 57 C56 65 58 72 60 79 M66 59 C68 67 70 74 71 81 M78 63 C79 70 80 76 81 82 ' +
  'M29 58 C31 68 35 75 42 81 M36 99 C52 104 70 104 88 99';

function mirror(d: string): string {
  return d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => {
    return `${WIDTH - Number(x)} ${y}`;
  });
}

const RIGHT_CONTOUR = mirror(LEFT_CONTOUR);
const RIGHT_DETAILS = mirror(LEFT_DETAILS);

/** Outline paths (contour + creases) in the 200 × 130 hands space, for custom SVG compositions. */
export const HANDS_SIZE = { width: WIDTH, height: 130 } as const;
export const LEFT_HAND_PATH = `${LEFT_CONTOUR} ${LEFT_DETAILS}`;
export const RIGHT_HAND_PATH = `${RIGHT_CONTOUR} ${RIGHT_DETAILS}`;

export interface CuppedHandsProps {
  /** outline = ivory (currentColor) line art, draw-on ready · filled = warm skin-tone hands for the Donate CTA. */
  variant?: 'outline' | 'filled';
  /** Rendered width. Height follows the 200:130 aspect ratio. Default 160. */
  width?: number | string;
  className?: string;
  decorative?: boolean;
  label?: string;
  ref?: Ref<SVGSVGElement>;
  /** Refs to the left/right outline paths, for stroke-dashoffset draw-on animations. */
  leftRef?: Ref<SVGPathElement>;
  rightRef?: Ref<SVGPathElement>;
}

/**
 * Cupped hands. In the outline variant each hand is a single path with pathLength="1", so a
 * draw-on animation only needs `stroke-dasharray: 1; stroke-dashoffset: 1 → 0`.
 */
export function CuppedHands({
  variant = 'outline',
  width = 160,
  className,
  decorative = false,
  label = 'Two cupped hands',
  ref,
  leftRef,
  rightRef,
}: CuppedHandsProps) {
  const id = useId().replace(/:/g, '');
  const a11y = decorative
    ? ({ 'aria-hidden': true, focusable: false } as const)
    : ({ role: 'img', 'aria-label': label } as const);

  if (variant === 'filled') {
    const skin = `hands-skin-${id}`;
    return (
      <svg
        ref={ref}
        viewBox="0 0 200 130"
        width={width}
        className={cn('h-auto shrink-0', className)}
        {...a11y}
      >
        <defs>
          <linearGradient id={skin} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F2C29B" />
            <stop offset="0.55" stopColor="#D9996B" />
            <stop offset="1" stopColor="#A8693F" />
          </linearGradient>
        </defs>
        <g stroke="#7A4A2A" strokeWidth={1.25} strokeLinecap="round" strokeLinejoin="round">
          <path ref={leftRef} d={LEFT_CONTOUR} fill={`url(#${skin})`} />
          <path ref={rightRef} d={RIGHT_CONTOUR} fill={`url(#${skin})`} />
          <path d={`${LEFT_DETAILS} ${RIGHT_DETAILS}`} fill="none" strokeOpacity={0.55} />
        </g>
      </svg>
    );
  }

  return (
    <svg
      ref={ref}
      viewBox="0 0 200 130"
      width={width}
      // Ivory by default; override with a text-* class (e.g. text-fg in light sections).
      className={cn('h-auto shrink-0 text-brand-ivory', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...a11y}
    >
      <path ref={leftRef} data-hand="left" d={LEFT_HAND_PATH} pathLength={1} />
      <path ref={rightRef} data-hand="right" d={RIGHT_HAND_PATH} pathLength={1} />
    </svg>
  );
}
