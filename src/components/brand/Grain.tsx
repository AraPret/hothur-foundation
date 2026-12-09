import { cn } from '@/lib/utils';

export interface GrainProps {
  className?: string;
}

/**
 * Film-grain overlay. Place inside a positioned parent; it covers the parent and never intercepts
 * clicks.
 */
export function Grain({ className }: GrainProps) {
  return (
    <div
      aria-hidden="true"
      // Inline style beats the `position: relative` that the .grain utility sets on its host.
      style={{ position: 'absolute' }}
      className={cn('grain pointer-events-none inset-0 z-[1] rounded-[inherit]', className)}
    />
  );
}
