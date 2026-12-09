import type { ReactNode } from 'react';

import { SplitHeading, type SplitUnit } from '@/components/motion/SplitHeading';
import { cn } from '@/lib/utils';

import { HeadingLines } from './heading-lines';

export interface SectionHeadingProps {
  eyebrow?: string;
  /** One line, or several stacked lines, e.g. ['A TRADITION', 'OF GIVING']. */
  title: string | readonly string[];
  /** A word or phrase inside the title to render in saffron (case-insensitive, every match). */
  highlight?: string;
  description?: ReactNode;
  /** Optional call to action (e.g. a <Button>), placed beside the heading on wide screens. */
  action?: ReactNode;
  /** Heading element. Default h2. */
  as?: 'h1' | 'h2' | 'h3';
  /** Visual size. display = text-display-l, h1/h2 = matching type tokens. Default display. */
  size?: 'display' | 'h1' | 'h2';
  align?: 'left' | 'center';
  /** Heading id. Pass it to the parent <Section aria-labelledby>. */
  id?: string;
  /**
   * Reveal the title with <SplitHeading> (masked rise on scroll). Respects reduced motion; the
   * server HTML is the same heading either way.
   */
  animate?: boolean;
  /** Unit that rises in when `animate` is on. Default 'words'. */
  split?: SplitUnit;
  className?: string;
}

const SIZE = {
  display: 'text-display-l',
  h1: 'text-h1',
  h2: 'text-h2',
} as const;

/** Eyebrow + (stacked) title with an optional saffron highlight + description + action. */
export function SectionHeading({
  eyebrow,
  title,
  highlight,
  description,
  action,
  as: Tag = 'h2',
  size = 'display',
  align = 'left',
  id,
  animate = false,
  split = 'words',
  className,
}: SectionHeadingProps) {
  const centered = align === 'center';

  return (
    <div
      data-animate={animate || undefined}
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        centered && 'items-center text-center md:flex-col md:items-center',
        className,
      )}
    >
      <div className={cn('flex max-w-3xl flex-col gap-4', centered && 'items-center')}>
        {eyebrow && <p className="text-eyebrow">{eyebrow}</p>}
        {animate ? (
          <SplitHeading
            as={Tag}
            id={id}
            text={title}
            highlight={highlight}
            split={split}
            className={SIZE[size]}
          />
        ) : (
          <Tag id={id} className={SIZE[size]}>
            <HeadingLines text={title} highlight={highlight} />
          </Tag>
        )}
        {description && <div className="max-w-2xl text-body-l text-fg-muted">{description}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
