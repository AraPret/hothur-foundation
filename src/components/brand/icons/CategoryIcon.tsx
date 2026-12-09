import type { ReactNode, SVGProps } from 'react';

import { cn } from '@/lib/utils';

export interface CategoryIconProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Width/height in px. Default 24. */
  size?: number | string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  title?: string;
  /** Classes for the petal accents, e.g. "text-saffron". Defaults to currentColor. */
  petalClassName?: string;
}

/** Small teardrop petal (chakra-flower motif), base at (0,0) pointing up, 3.6 units long. */
const PETAL = 'M0 0 C1.3 -1 1.5 -2.5 0 -3.6 C-1.5 -2.5 -1.3 -1 0 0 Z';

/** A three-petal bloom centred on (x, y), fanned by `spread` degrees. */
export function Bloom({
  x,
  y,
  spread = 40,
  rotate = 0,
  className,
}: {
  x: number;
  y: number;
  spread?: number;
  rotate?: number;
  className?: string;
}) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotate})`}
      fill="currentColor"
      stroke="none"
      className={className}
      data-bloom=""
    >
      {[-spread, 0, spread].map((r) => (
        <path key={r} d={PETAL} transform={`rotate(${r})`} />
      ))}
    </g>
  );
}

/** Shared 24×24 wrapper: 1.5px round strokes in currentColor, like the lucide set. */
export function CategoryIconBase({
  size = 24,
  title,
  className,
  children,
  ...props
}: CategoryIconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('shrink-0', className)}
      {...(title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true })}
      {...props}
    >
      {title && <title>{title}</title>}
      {children}
    </svg>
  );
}
