import { cn } from '@/lib/utils';

/**
 * Placeholder block for content that is still loading (master plan §4.6). A faint --fg tint with
 * a slow shimmer, so it reads on both themes; with reduced motion it stays still. Purely visual:
 * put aria-busy on the region that is loading.
 */
function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        'rounded-md bg-fg/8',
        'bg-[linear-gradient(90deg,transparent_0%,color-mix(in_oklab,var(--fg)_8%,transparent)_50%,transparent_100%)] bg-size-[200%_100%] bg-no-repeat',
        'animate-shimmer motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
