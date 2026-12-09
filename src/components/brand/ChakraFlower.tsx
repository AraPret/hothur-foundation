import { useId, type Ref } from 'react';

import { cn } from '@/lib/utils';

import {
  BAND_FILL,
  CHAKRA_COLORS,
  CORE_RADIUS,
  HUB_RADIUS,
  PETAL_PATH,
  PETALS,
  SPOKE_INNER,
  SPOKE_OUTER,
  VIEWBOX,
} from './chakra-geometry';

export type ChakraFlowerVariant = 'full' | 'mono' | 'outline';

export interface ChakraFlowerProps {
  /** Rendered width and height. Number = px. Default 64. */
  size?: number | string;
  /** Slowly rotate the spokes (40s per turn). Respects prefers-reduced-motion. */
  spin?: boolean;
  /** full = brand colours · mono = solid currentColor · outline = currentColor strokes. */
  variant?: ChakraFlowerVariant;
  className?: string;
  /** Purely decorative: hide from assistive tech. */
  decorative?: boolean;
  /** Accessible name when not decorative. */
  label?: string;
  ref?: Ref<SVGSVGElement>;
  /** Called for each petal <path> (index 0 points up, then clockwise) — for GSAP timelines. */
  petalRef?: (el: SVGPathElement | null, index: number) => void;
  /** The core group (disc, spokes, hub). */
  coreRef?: Ref<SVGGElement>;
}

/**
 * The 24-petal chakra flower from the Hothur Foundation logo. Inline SVG, so it costs no network
 * request and every part can be animated. Each petal also carries `data-petal` (index) and
 * `data-band` (top | middle | bottom), so GSAP can target them by selector.
 */
export function ChakraFlower({
  size = 64,
  spin = false,
  variant = 'full',
  className,
  decorative = false,
  label = 'Hothur Foundation chakra flower',
  ref,
  petalRef,
  coreRef,
}: ChakraFlowerProps) {
  const gradientId = `chakra-core-${useId().replace(/:/g, '')}`;
  const full = variant === 'full';
  const outline = variant === 'outline';

  return (
    <svg
      ref={ref}
      viewBox={VIEWBOX}
      width={size}
      height={size}
      className={cn('shrink-0', className)}
      {...(decorative
        ? { 'aria-hidden': true, focusable: false }
        : { role: 'img', 'aria-label': label })}
    >
      {full && (
        <defs>
          <radialGradient
            id={gradientId}
            cx="0"
            cy="0"
            r={CORE_RADIUS}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor={CHAKRA_COLORS.coreInner} />
            <stop offset="1" stopColor={CHAKRA_COLORS.coreOuter} />
          </radialGradient>
        </defs>
      )}

      <g data-petals="">
        {PETALS.map(({ index, rotation, band }) => (
          <path
            key={index}
            ref={petalRef ? (el) => petalRef(el, index) : undefined}
            d={PETAL_PATH}
            transform={`rotate(${rotation})`}
            data-petal={index}
            data-band={band}
            fill={full ? BAND_FILL[band] : outline ? 'none' : 'currentColor'}
            stroke={
              full
                ? band === 'middle'
                  ? CHAKRA_COLORS.ivoryStroke
                  : undefined
                : outline
                  ? 'currentColor'
                  : undefined
            }
            strokeWidth={full ? 1 : outline ? 1.25 : undefined}
            vectorEffect={outline ? 'non-scaling-stroke' : undefined}
          />
        ))}
      </g>

      <g ref={coreRef} data-core="">
        <circle
          r={CORE_RADIUS}
          fill={full ? `url(#${gradientId})` : 'none'}
          stroke={full ? undefined : 'currentColor'}
          strokeWidth={full ? undefined : 1.5}
          vectorEffect={full ? undefined : 'non-scaling-stroke'}
        />
        <g
          data-spokes=""
          className={cn(
            spin &&
              'origin-center animate-[spin_40s_linear_infinite] [transform-box:fill-box] motion-reduce:animate-none',
          )}
          stroke={full ? CHAKRA_COLORS.spoke : 'currentColor'}
          strokeOpacity={0.6}
          strokeWidth={1.4}
          strokeLinecap="round"
        >
          {PETALS.map(({ index, rotation }) => (
            <line
              key={index}
              x1={0}
              y1={-SPOKE_INNER}
              x2={0}
              y2={-SPOKE_OUTER}
              transform={`rotate(${rotation})`}
            />
          ))}
        </g>
        <circle r={HUB_RADIUS} fill={full ? CHAKRA_COLORS.spoke : 'currentColor'} />
      </g>
    </svg>
  );
}
