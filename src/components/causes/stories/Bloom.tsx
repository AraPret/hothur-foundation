import { useId } from 'react';

import { PETAL_PATH } from '@/components/brand/chakra-geometry';
import { cn } from '@/lib/utils';

import { BLOOM_PETALS } from './child-marriage-parts';

/** How small a closed petal is, against its base by the core: a bud. */
const CLOSED = 0.32;

/**
 * The brand's chakra petals as a flower that opens in its own time: `open` of its petals are open,
 * clockwise from the top, the others folded small against the core. Opening and closing ease by CSS
 * (`scale` and fill only; none with reduced motion). Fully open, the core fills with soft light.
 * Decorative (aria-hidden): the text beside it says what it shows.
 */
export function Bloom({
  open = BLOOM_PETALS,
  petals = BLOOM_PETALS,
  className,
}: {
  open?: number;
  petals?: number;
  className?: string;
}) {
  const id = `bloom-${useId().replace(/:/g, '')}`;
  const full = open >= petals;

  return (
    <svg
      viewBox="-100 -100 200 200"
      aria-hidden="true"
      focusable="false"
      data-bloom=""
      data-open={open}
      data-full={full ? '' : undefined}
      className={cn('h-auto w-full overflow-visible', className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="-30" x2="0" y2="-82" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: 'var(--a1)' }} />
          <stop offset="1" style={{ stopColor: 'var(--a2)' }} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" style={{ stopColor: 'var(--a2)', stopOpacity: 0.32 }} />
          <stop offset="1" style={{ stopColor: 'var(--a2)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <circle
        r={96}
        fill={`url(#${id}-glow)`}
        data-bloom-glow=""
        className="transition-opacity duration-700 ease-out motion-reduce:transition-none"
        style={{ opacity: full ? 1 : 0.25 }}
      />
      {Array.from({ length: petals }, (_, i) => {
        const isOpen = i < open;
        return (
          <g key={i} transform={`rotate(${i * (360 / petals)})`} data-bloom-petal="">
            <path
              d={PETAL_PATH}
              data-petal-open={isOpen ? '' : undefined}
              fill={`url(#${id})`}
              stroke={`url(#${id})`}
              strokeWidth={1.2}
              strokeLinejoin="round"
              className="[transform-origin:50%_100%] transition-[scale,fill-opacity,stroke-opacity] duration-500 ease-out [transform-box:fill-box] motion-reduce:transition-none"
              style={{
                scale: isOpen ? '1' : String(CLOSED),
                fillOpacity: isOpen ? 0.5 : 0.12,
                strokeOpacity: isOpen ? 0.95 : 0.55,
              }}
            />
          </g>
        );
      })}
      <circle
        r={24}
        data-bloom-core=""
        strokeWidth={1.2}
        className="transition-[fill-opacity] duration-700 ease-out motion-reduce:transition-none"
        style={{ fill: 'var(--a2)', fillOpacity: full ? 0.35 : 0.06, stroke: 'var(--a2)' }}
      />
    </svg>
  );
}
