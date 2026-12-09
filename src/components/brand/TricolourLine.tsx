import { cn } from '@/lib/utils';

export interface TricolourLineProps {
  /** Reveal by scaling in from the left when it mounts. */
  animate?: boolean;
  className?: string;
}

/** 3px saffron, ivory and green hairline. Purely decorative. */
export function TricolourLine({ animate = false, className }: TricolourLineProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'h-[3px] w-full origin-left bg-grad-tricolour',
        animate && 'animate-reveal-x motion-reduce:animate-none',
        className,
      )}
    />
  );
}
