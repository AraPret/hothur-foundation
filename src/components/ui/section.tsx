import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { Container } from './container';
import { ThemeScope } from './theme-scope';

export type SectionTheme = 'dark' | 'light' | 'sunken';
export type SectionPadding = 'none' | 'sm' | 'md' | 'lg';

export interface SectionProps extends ComponentProps<'section'> {
  /**
   * dark = Ink-Navy · light = ivory · sunken = the deepest navy band (dark theme on bg-sunken).
   * Sets data-theme, so every token and shadcn component inside re-themes automatically.
   */
  theme?: SectionTheme;
  /** Vertical rhythm. lg = section-y (64 → 96 → 128–160px). */
  padding?: SectionPadding;
  /** Wrap the children in <Container>. Default true. */
  contained?: boolean;
  containerClassName?: string;
  /**
   * Let the browser skip laying out and painting the section until it is near the screen. Not for
   * sections that GSAP pins.
   */
  deferred?: boolean;
}

const PADDING: Record<SectionPadding, string> = {
  none: '',
  sm: 'py-10 md:py-14',
  md: 'py-14 md:py-20 xl:py-24',
  lg: 'section-y',
};

/**
 * Page section with its own theme scope, which lets the homepage alternate dark and ivory bands.
 * Give it `aria-labelledby` (pointing at its heading id) so it becomes a named landmark.
 */
export function Section({
  theme = 'dark',
  padding = 'lg',
  contained = true,
  className,
  containerClassName,
  deferred = false,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      data-theme={theme === 'light' ? 'light' : 'dark'}
      data-section-theme={theme}
      className={cn(
        'relative',
        theme === 'sunken' && 'bg-sunken',
        deferred && 'cv-auto',
        PADDING[padding],
        className,
      )}
      {...props}
    >
      <ThemeScope theme={theme === 'light' ? 'light' : 'dark'}>
        {contained ? <Container className={containerClassName}>{children}</Container> : children}
      </ThemeScope>
    </section>
  );
}
