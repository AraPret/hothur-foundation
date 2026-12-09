import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Slot } from 'radix-ui';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-semibold tracking-wide whitespace-nowrap transition-[color,box-shadow] aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground [a&]:hover:bg-primary/90',
        /* Brand tints: 10% fill; text is the token mixed 20% toward --fg so 12px labels clear 4.5:1 on the
           tint in both themes (verified on /design-system). */
        saffron:
          'border-saffron/35 bg-saffron/10 text-[color-mix(in_oklab,var(--saffron)_80%,var(--fg))] [a&]:hover:bg-saffron/20',
        green:
          'border-green/35 bg-green/10 text-[color-mix(in_oklab,var(--green)_80%,var(--fg))] [a&]:hover:bg-green/20',
        chakra:
          'border-chakra/35 bg-chakra/10 text-[color-mix(in_oklab,var(--chakra)_80%,var(--fg))] [a&]:hover:bg-chakra/20',
        violet:
          'border-violet/35 bg-violet/10 text-[color-mix(in_oklab,var(--violet)_80%,var(--fg))] [a&]:hover:bg-violet/20',
        secondary: 'bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90',
        destructive:
          'bg-destructive text-white focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90',
        outline: 'border-fg/30 text-fg [a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        ghost: '[a&]:hover:bg-accent [a&]:hover:text-accent-foreground',
        link: 'text-primary underline-offset-4 [a&]:hover:underline',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

function Badge({
  className,
  variant = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
