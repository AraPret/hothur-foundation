import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Button styles (master plan §3.8). Kept out of button.tsx (a client component) so server
 * components, e.g. <PaginationLink>, can call buttonVariants() directly.
 */

const PRIMARY =
  'bg-brand-saffron text-brand-navy hover:-translate-y-0.5 hover:bg-saffron-bright hover:shadow-[0_0_0_6px_rgb(255_153_51/0.15),0_10px_30px_-8px_rgb(255_153_51/0.55)] active:translate-y-0';

/** 1.5px outline in --fg: ivory on dark, navy on light. */
const SECONDARY = 'border-[1.5px] border-fg bg-transparent text-fg hover:bg-fg/8';

export const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md font-semibold whitespace-nowrap select-none',
    'transition-[translate,scale,box-shadow,background-color,color,border-color] duration-200 ease-out-expo',
    'active:scale-[0.97] motion-reduce:hover:translate-y-0',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-chakra',
    'disabled:pointer-events-none disabled:opacity-40',
    'aria-disabled:pointer-events-none [&[aria-disabled=true]:not([aria-busy=true])]:opacity-40',
    'aria-busy:cursor-progress',
    'aria-invalid:border-destructive',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        primary: PRIMARY,
        secondary: SECONDARY,
        ghost: 'text-fg hover:bg-accent hover:text-accent-foreground',
        /** Text link; a tricolour underline grows in from the left on hover and focus. */
        link: [
          'h-auto! rounded-none px-0! py-0.5 text-fg active:scale-100',
          'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:scale-x-0 after:bg-grad-tricolour',
          'after:transition-transform after:duration-500 after:ease-out-expo hover:after:scale-x-100 focus-visible:after:scale-x-100',
        ],
        /** Fully rounded, glassy chip used in the header. */
        pill: 'rounded-pill border border-border bg-elevated/70 text-fg backdrop-blur hover:border-saffron hover:text-saffron',
        /** --bg as text gives 6–7:1 on --danger in both themes. */
        destructive: 'bg-destructive text-bg hover:bg-destructive/90',
        /** shadcn aliases, so generated components (dialog, carousel, pagination) keep working. */
        default: PRIMARY,
        outline: SECONDARY,
      },
      size: {
        sm: 'h-9 gap-1.5 px-4 text-small',
        md: 'h-11 px-6 text-body',
        lg: "h-14 gap-3 px-8 text-body-l [&_svg:not([class*='size-'])]:size-5",
        icon: 'size-11',
        'icon-sm': 'size-9',
        'icon-lg': 'size-14',
        /** shadcn alias for md. */
        default: 'h-11 px-6 text-body',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
