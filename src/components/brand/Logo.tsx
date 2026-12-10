import Image from 'next/image';

import { cn } from '@/lib/utils';

export interface LogoProps {
  /** full = mark + "HOTHUR FOUNDATION" wordmark · mark = the mark alone. */
  variant?: 'full' | 'mark';
  /** Height of the mark in px. Default 40. */
  size?: number;
  /** Preload the image (use for the header logo above the fold). */
  priority?: boolean;
  className?: string;
  /** Extra classes for the wordmark, e.g. to hide it on narrow screens. */
  wordmarkClassName?: string;
}

/**
 * The Hothur Foundation logo: the trimmed 512px mark (public/brand/hothur-logo.png, produced by
 * scripts/trim-logo.ts) next to the display-font wordmark. The image is the accessible name;
 * the wordmark text is hidden from screen readers so the name isn't read twice.
 */
export function Logo({
  variant = 'full',
  size = 40,
  priority = false,
  className,
  wordmarkClassName,
}: LogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-3', className)}>
      <Image
        src="/brand/hothur-logo.png"
        alt="Hothur Foundation"
        width={size}
        height={size}
        priority={priority}
        className="shrink-0"
        style={{ width: size, height: size }}
      />
      {variant === 'full' && (
        <span
          aria-hidden="true"
          className={cn(
            'font-display leading-[0.95] font-semibold tracking-[0.06em] uppercase',
            wordmarkClassName,
          )}
          style={{ fontSize: Math.max(12, Math.round(size * 0.36)) }}
        >
          Hothur
          <br />
          Foundation
        </span>
      )}
    </span>
  );
}
