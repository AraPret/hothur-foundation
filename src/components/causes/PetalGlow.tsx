import { useId } from 'react';

import { PETAL_PATH, PETALS, VIEWBOX } from '@/components/brand/chakra-geometry';
import { cn } from '@/lib/utils';

/**
 * The brand's 24 chakra petals as a quiet ring, stroked in the cause's accent (`--a1` → `--a2`),
 * over a soft glow. Used where a cause has no suitable photograph: the typographic hero and the
 * cause navigation tiles. Purely decorative.
 */
export function PetalRing({ className }: { className?: string }) {
  const id = `petal-${useId().replace(/:/g, '')}`;
  return (
    <svg
      viewBox={VIEWBOX}
      aria-hidden="true"
      focusable="false"
      className={cn('overflow-visible', className)}
    >
      <defs>
        <linearGradient id={id} x1="-80" y1="-80" x2="80" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--a1)" />
          <stop offset="1" stopColor="var(--a2)" />
        </linearGradient>
      </defs>
      <g data-petals="">
        {PETALS.map(({ index, rotation }) => (
          <path
            key={index}
            d={PETAL_PATH}
            transform={`rotate(${rotation})`}
            data-petal={index}
            fill={`url(#${id})`}
            fillOpacity={0.07}
            stroke={`url(#${id})`}
            strokeWidth={1}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
      <circle r={22} fill="none" stroke={`url(#${id})`} strokeOpacity={0.5} strokeWidth={0.75} />
    </svg>
  );
}

/** Restrained accent glow (two soft pools of light). Fills its positioned parent. */
export function AccentGlow({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 bg-[radial-gradient(60%_55%_at_18%_30%,color-mix(in_srgb,var(--a1)_16%,transparent),transparent_70%),radial-gradient(55%_60%_at_85%_65%,color-mix(in_srgb,var(--a2)_22%,transparent),transparent_72%)]',
        className,
      )}
    />
  );
}
