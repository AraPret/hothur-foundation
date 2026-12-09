'use client';

import { Slot } from 'radix-ui';
import * as React from 'react';

import { ChakraSpinner } from '@/components/brand/ChakraSpinner';
import { cn } from '@/lib/utils';

import { buttonVariants, type ButtonVariantProps } from './button-variants';

export interface ButtonProps extends React.ComponentProps<'button'>, ButtonVariantProps {
  /** Render the child element (e.g. a Next <Link>) with button styling. */
  asChild?: boolean;
  /** Leading icon. While `loading`, it is replaced by the ChakraSpinner. */
  icon?: React.ReactNode;
  /**
   * Busy state: shows the spinner and sets aria-busy, and ignores clicks while keeping focus.
   * Focus is kept so screen readers announce the change; `disabled` would drop focus.
   */
  loading?: boolean;
  /** Screen-reader text announced while loading. Default "Loading". */
  loadingLabel?: string;
}

function Button({
  className,
  variant = 'primary',
  size = 'md',
  asChild = false,
  icon,
  loading = false,
  loadingLabel = 'Loading',
  disabled,
  onClick,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';
  const inert = loading || (asChild && disabled);

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={asChild ? undefined : disabled}
      aria-disabled={inert || undefined}
      aria-busy={loading || undefined}
      tabIndex={asChild && disabled ? -1 : undefined}
      onClick={
        inert ? (event: React.MouseEvent<HTMLButtonElement>) => event.preventDefault() : onClick
      }
      {...props}
    >
      {loading ? <ChakraSpinner size={16} decorative /> : icon}
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : children}
      {loading && <span className="sr-only">{loadingLabel}</span>}
    </Comp>
  );
}

export { Button, buttonVariants };
export type { ButtonVariantProps };
