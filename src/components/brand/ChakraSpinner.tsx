import { cn } from '@/lib/utils';

import { ChakraFlower } from './ChakraFlower';

export interface ChakraSpinnerProps {
  size?: 16 | 24 | 40;
  className?: string;
  /** Text announced to screen readers. Ignored when `decorative`. */
  label?: string;
  /** Hide from assistive tech, e.g. inside a button that already sets aria-busy. */
  decorative?: boolean;
}

/**
 * Loading indicator: a small chakra flower spinning. With reduced motion it pulses instead of
 * spinning.
 */
export function ChakraSpinner({
  size = 24,
  className,
  label = 'Loading',
  decorative = false,
}: ChakraSpinnerProps) {
  const flower = (
    <ChakraFlower
      size={size}
      decorative
      className={cn(
        'animate-[spin_1.6s_linear_infinite] motion-reduce:animate-pulse',
        !decorative && className,
      )}
    />
  );

  if (decorative) {
    return (
      <span className={cn('inline-flex', className)} aria-hidden="true">
        {flower}
      </span>
    );
  }

  return (
    <span role="status" className="inline-flex">
      {flower}
      <span className="sr-only">{label}</span>
    </span>
  );
}
